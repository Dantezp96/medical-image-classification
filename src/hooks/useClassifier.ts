import { useState, useRef, useCallback } from "react";
import * as ort from "onnxruntime-web";
import { preprocess } from "../utils/preprocess";
import { postprocess, type ClassificationResult } from "../utils/postprocess";
import type { ScanMode } from "../utils/classes";
import { SCAN_MODES } from "../utils/classes";

export type ModelStatus = "idle" | "loading" | "ready" | "error";

export function useClassifier() {
  const sessionsRef = useRef<Map<ScanMode, ort.InferenceSession>>(new Map());
  const [status, setStatus] = useState<ModelStatus>("idle");
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadingMode, setLoadingMode] = useState<ScanMode | null>(null);

  const loadModel = useCallback(async (mode: ScanMode) => {
    if (sessionsRef.current.has(mode)) {
      setStatus("ready");
      return;
    }

    const config = SCAN_MODES[mode];
    setStatus("loading");
    setLoadingMode(mode);
    setLoadProgress(0);

    try {
      const response = await fetch(config.modelPath);
      const reader = response.body!.getReader();
      const contentLength = +(response.headers.get("Content-Length") ?? 0);
      const chunks: Uint8Array[] = [];
      let received = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        if (contentLength > 0) setLoadProgress(received / contentLength);
      }

      const blob = new Blob(chunks as BlobPart[]);
      const buffer = await blob.arrayBuffer();

      const session = await ort.InferenceSession.create(buffer, {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all",
      });

      sessionsRef.current.set(mode, session);
      setStatus("ready");
      setLoadProgress(1);
    } catch (err) {
      console.error(`Model load failed (${mode}):`, err);
      setStatus("error");
    }
  }, []);

  const classify = useCallback(
    async (
      source: HTMLImageElement | HTMLCanvasElement,
      mode: ScanMode,
    ): Promise<{ result: ClassificationResult; displayCanvas: HTMLCanvasElement } | null> => {
      const session = sessionsRef.current.get(mode);
      if (!session) return null;

      const config = SCAN_MODES[mode];
      const { tensor, displayCanvas } = preprocess(source, config);

      const S = config.inputSize;
      const shape: number[] = config.inputChannels === 1
        ? [1, 1, S, S]
        : [1, 3, S, S];

      const inputTensor = new ort.Tensor("float32", tensor, shape);
      const feeds: Record<string, ort.Tensor> = {};
      feeds[session.inputNames[0]] = inputTensor;

      const results = await session.run(feeds);
      const predictions = results[session.outputNames[0]].data as Float32Array;

      let featureMaps: Float32Array | null = null;
      if (config.hasGradCAM && session.outputNames.includes("feature_maps")) {
        featureMaps = results["feature_maps"].data as Float32Array;
      }

      const result = postprocess(predictions, featureMaps, config);
      return { result, displayCanvas };
    },
    [],
  );

  return { classify, loadModel, status, loadProgress, loadingMode };
}
