export const MODEL_INPUT_SIZE = 224;

export interface PreprocessResult {
  tensor: Float32Array;
  grayscaleCanvas: HTMLCanvasElement;
}

/**
 * Preprocess an image for the DenseNet121 X-ray model:
 * 1. Convert to grayscale
 * 2. Resize to 224x224
 * 3. Normalize to [-1024, 1024] range (TorchXRayVision convention)
 * 4. Output as Float32Array [1, 1, 224, 224]
 */
export function preprocess(
  source: HTMLImageElement | HTMLCanvasElement,
): PreprocessResult {
  const S = MODEL_INPUT_SIZE;

  // Draw to canvas and convert to grayscale
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;

  ctx.drawImage(source, 0, 0, S, S);
  const imageData = ctx.getImageData(0, 0, S, S);
  const { data } = imageData;

  const tensor = new Float32Array(S * S);

  for (let i = 0; i < S * S; i++) {
    const idx = i * 4;
    // Convert to grayscale using luminance formula
    const gray = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    // Normalize to [-1024, 1024] (TorchXRayVision: pixel_value / 255 * 2048 - 1024)
    tensor[i] = (gray / 255) * 2048 - 1024;

    // Also update the canvas to show grayscale
    data[idx] = gray;
    data[idx + 1] = gray;
    data[idx + 2] = gray;
  }

  ctx.putImageData(imageData, 0, 0);

  return { tensor, grayscaleCanvas: canvas };
}
