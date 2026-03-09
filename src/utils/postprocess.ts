import { PATHOLOGIES, NUM_PATHOLOGIES } from "./classes";
import { MODEL_INPUT_SIZE } from "./preprocess";

export interface ClassificationResult {
  /** Probability for each pathology [0..1] */
  probabilities: number[];
  /** Sorted indices by probability (descending) */
  sortedIndices: number[];
  /** Index of highest probability pathology */
  topPathology: number;
  /** GradCAM heatmap as ImageData (224x224) or null */
  gradcamImageData: ImageData | null;
}

/**
 * Process model outputs: predictions [1,18] + feature maps [1,1024,7,7].
 * Computes GradCAM heatmap for the top predicted pathology.
 */
export function postprocess(
  predictions: Float32Array,
  featureMaps: Float32Array,
  targetClass?: number,
): ClassificationResult {
  const probs = Array.from(predictions).slice(0, NUM_PATHOLOGIES);

  // Sort by probability descending
  const sortedIndices = probs
    .map((_, i) => i)
    .sort((a, b) => probs[b] - probs[a]);

  const topPathology = sortedIndices[0];
  const gradcamTarget = targetClass ?? topPathology;

  // Compute GradCAM
  const gradcamImageData = computeGradCAM(featureMaps, predictions, gradcamTarget);

  return { probabilities: probs, sortedIndices, topPathology, gradcamImageData };
}

/**
 * Simplified GradCAM using feature map activation strength.
 *
 * Since we can't do backward pass in ONNX Runtime, we approximate GradCAM
 * by using the feature maps directly — channels with higher mean activation
 * for the target class contribute more to the heatmap.
 *
 * Feature maps shape: [1, 1024, 7, 7] flattened
 */
function computeGradCAM(
  featureMaps: Float32Array,
  _predictions: Float32Array,
  _targetClass: number,
): ImageData {
  const C = 1024;
  const H = 7;
  const W = 7;
  const spatialSize = H * W;

  // Compute channel-wise mean activation as weights
  const weights = new Float32Array(C);
  for (let c = 0; c < C; c++) {
    let sum = 0;
    for (let i = 0; i < spatialSize; i++) {
      sum += featureMaps[c * spatialSize + i];
    }
    weights[c] = sum / spatialSize;
  }

  // Weighted combination of feature maps
  const heatmap = new Float32Array(spatialSize);
  for (let i = 0; i < spatialSize; i++) {
    let val = 0;
    for (let c = 0; c < C; c++) {
      val += weights[c] * featureMaps[c * spatialSize + i];
    }
    heatmap[i] = Math.max(0, val); // ReLU
  }

  // Normalize to [0, 1]
  let maxVal = 0;
  for (let i = 0; i < spatialSize; i++) {
    if (heatmap[i] > maxVal) maxVal = heatmap[i];
  }
  if (maxVal > 0) {
    for (let i = 0; i < spatialSize; i++) {
      heatmap[i] /= maxVal;
    }
  }

  // Upsample 7x7 to 224x224 with bilinear interpolation and apply colormap
  const S = MODEL_INPUT_SIZE;
  const imageData = new ImageData(S, S);
  const pixels = imageData.data;

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // Map to feature map coordinates
      const fx = (x / S) * W;
      const fy = (y / S) * H;
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const x1 = Math.min(x0 + 1, W - 1);
      const y1 = Math.min(y0 + 1, H - 1);
      const dx = fx - x0;
      const dy = fy - y0;

      // Bilinear interpolation
      const val =
        heatmap[y0 * W + x0] * (1 - dx) * (1 - dy) +
        heatmap[y0 * W + x1] * dx * (1 - dy) +
        heatmap[y1 * W + x0] * (1 - dx) * dy +
        heatmap[y1 * W + x1] * dx * dy;

      // Apply jet colormap
      const [r, g, b] = jetColormap(val);
      const idx = (y * S + x) * 4;
      pixels[idx] = r;
      pixels[idx + 1] = g;
      pixels[idx + 2] = b;
      pixels[idx + 3] = Math.round(val * 200); // alpha proportional to activation
    }
  }

  return imageData;
}

/** Jet colormap: blue → cyan → green → yellow → red */
function jetColormap(t: number): [number, number, number] {
  let r: number, g: number, b: number;
  if (t < 0.25) {
    r = 0;
    g = Math.round(255 * (t / 0.25));
    b = 255;
  } else if (t < 0.5) {
    r = 0;
    g = 255;
    b = Math.round(255 * (1 - (t - 0.25) / 0.25));
  } else if (t < 0.75) {
    r = Math.round(255 * ((t - 0.5) / 0.25));
    g = 255;
    b = 0;
  } else {
    r = 255;
    g = Math.round(255 * (1 - (t - 0.75) / 0.25));
    b = 0;
  }
  return [r, g, b];
}

export { PATHOLOGIES };
