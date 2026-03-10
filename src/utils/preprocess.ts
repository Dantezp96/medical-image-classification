import type { ScanModeConfig } from "./classes";

export const MODEL_INPUT_SIZE = 224;

export interface PreprocessResult {
  tensor: Float32Array;
  grayscaleCanvas: HTMLCanvasElement;
  displayCanvas: HTMLCanvasElement;
}

const IMAGENET_MEAN = [0.485, 0.456, 0.406];
const IMAGENET_STD = [0.229, 0.224, 0.225];

export function preprocess(
  source: HTMLImageElement | HTMLCanvasElement,
  config: ScanModeConfig,
): PreprocessResult {
  const S = config.inputSize;

  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(source, 0, 0, S, S);
  const imageData = ctx.getImageData(0, 0, S, S);
  const { data } = imageData;

  let tensor: Float32Array;

  if (config.inputChannels === 1) {
    tensor = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) {
      const idx = i * 4;
      const gray = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      if (config.normalization === "xray") {
        tensor[i] = (gray / 255) * 2048 - 1024;
      } else {
        tensor[i] = gray / 255;
      }
      data[idx] = gray;
      data[idx + 1] = gray;
      data[idx + 2] = gray;
    }
    ctx.putImageData(imageData, 0, 0);
  } else {
    tensor = new Float32Array(3 * S * S);
    const chSize = S * S;
    for (let i = 0; i < chSize; i++) {
      const idx = i * 4;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      if (config.normalization === "imagenet") {
        tensor[i] = (r - IMAGENET_MEAN[0]) / IMAGENET_STD[0];
        tensor[chSize + i] = (g - IMAGENET_MEAN[1]) / IMAGENET_STD[1];
        tensor[2 * chSize + i] = (b - IMAGENET_MEAN[2]) / IMAGENET_STD[2];
      } else {
        tensor[i] = r;
        tensor[chSize + i] = g;
        tensor[2 * chSize + i] = b;
      }
    }
  }

  return { tensor, grayscaleCanvas: canvas, displayCanvas: canvas };
}
