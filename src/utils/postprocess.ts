import type { ScanModeConfig, ClassInfo } from "./classes";
import { MODEL_INPUT_SIZE } from "./preprocess";

export interface ClassificationResult {
  probabilities: number[];
  sortedIndices: number[];
  topPathology: number;
  gradcamImageData: ImageData | null;
  classes: ClassInfo[];
}

export function postprocess(
  predictions: Float32Array,
  featureMaps: Float32Array | null,
  config: ScanModeConfig,
  targetClass?: number,
): ClassificationResult {
  const numClasses = config.classes.length;
  const raw = Array.from(predictions).slice(0, numClasses);

  let probs: number[];
  if (config.id === "xray") {
    probs = raw; // already sigmoid
  } else {
    probs = softmax(raw);
  }

  const sortedIndices = probs
    .map((_, i) => i)
    .sort((a, b) => probs[b] - probs[a]);

  const topPathology = sortedIndices[0];

  let gradcamImageData: ImageData | null = null;
  if (config.hasGradCAM && featureMaps) {
    gradcamImageData = computeGradCAM(featureMaps, targetClass ?? topPathology);
  }

  return { probabilities: probs, sortedIndices, topPathology, gradcamImageData, classes: config.classes };
}

function softmax(logits: number[]): number[] {
  const maxLogit = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - maxLogit));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

function computeGradCAM(featureMaps: Float32Array, _targetClass: number): ImageData {
  const C = 1024, H = 7, W = 7;
  const spatialSize = H * W;

  const weights = new Float32Array(C);
  for (let c = 0; c < C; c++) {
    let sum = 0;
    for (let i = 0; i < spatialSize; i++) sum += featureMaps[c * spatialSize + i];
    weights[c] = sum / spatialSize;
  }

  const heatmap = new Float32Array(spatialSize);
  for (let i = 0; i < spatialSize; i++) {
    let val = 0;
    for (let c = 0; c < C; c++) val += weights[c] * featureMaps[c * spatialSize + i];
    heatmap[i] = Math.max(0, val);
  }

  let maxVal = 0;
  for (let i = 0; i < spatialSize; i++) if (heatmap[i] > maxVal) maxVal = heatmap[i];
  if (maxVal > 0) for (let i = 0; i < spatialSize; i++) heatmap[i] /= maxVal;

  const S = MODEL_INPUT_SIZE;
  const imageData = new ImageData(S, S);
  const pixels = imageData.data;

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const fx = (x / S) * W, fy = (y / S) * H;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const x1 = Math.min(x0 + 1, W - 1), y1 = Math.min(y0 + 1, H - 1);
      const dx = fx - x0, dy = fy - y0;
      const val =
        heatmap[y0 * W + x0] * (1 - dx) * (1 - dy) +
        heatmap[y0 * W + x1] * dx * (1 - dy) +
        heatmap[y1 * W + x0] * (1 - dx) * dy +
        heatmap[y1 * W + x1] * dx * dy;
      const [r, g, b] = jetColormap(val);
      const idx = (y * S + x) * 4;
      pixels[idx] = r;
      pixels[idx + 1] = g;
      pixels[idx + 2] = b;
      pixels[idx + 3] = Math.round(val * 200);
    }
  }
  return imageData;
}

function jetColormap(t: number): [number, number, number] {
  if (t < 0.25) return [0, Math.round(255 * (t / 0.25)), 255];
  if (t < 0.5) return [0, 255, Math.round(255 * (1 - (t - 0.25) / 0.25))];
  if (t < 0.75) return [Math.round(255 * ((t - 0.5) / 0.25)), 255, 0];
  return [255, Math.round(255 * (1 - (t - 0.75) / 0.25)), 0];
}
