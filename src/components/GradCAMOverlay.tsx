import { useRef, useEffect } from "react";
import { MODEL_INPUT_SIZE } from "../utils/preprocess";

interface Props {
  /** The original grayscale X-ray canvas */
  grayscaleCanvas: HTMLCanvasElement;
  /** GradCAM heatmap ImageData (224x224) */
  gradcamImageData: ImageData | null;
  /** Overlay opacity [0..1] */
  opacity: number;
}

export function GradCAMOverlay({ grayscaleCanvas, gradcamImageData, opacity }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const S = MODEL_INPUT_SIZE;
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext("2d")!;

    // Draw grayscale base
    ctx.drawImage(grayscaleCanvas, 0, 0, S, S);

    // Overlay GradCAM heatmap
    if (gradcamImageData) {
      const heatCanvas = document.createElement("canvas");
      heatCanvas.width = S;
      heatCanvas.height = S;
      heatCanvas.getContext("2d")!.putImageData(gradcamImageData, 0, 0);

      ctx.globalAlpha = opacity;
      ctx.drawImage(heatCanvas, 0, 0);
      ctx.globalAlpha = 1;
    }
  }, [grayscaleCanvas, gradcamImageData, opacity]);

  return (
    <div className="gradcam-container">
      <canvas ref={canvasRef} className="gradcam-canvas" />
      <div className="gradcam-legend">
        <div className="gradcam-bar" />
        <div className="gradcam-labels">
          <span>Low</span>
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
