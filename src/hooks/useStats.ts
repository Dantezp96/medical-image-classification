import { useState, useCallback } from "react";
import type { ClassificationResult } from "../utils/postprocess";

export interface ClassifyStats {
  inferenceTime: number;
  topClassName: string;
  totalClassifications: number;
}

const INITIAL: ClassifyStats = {
  inferenceTime: 0,
  topClassName: "",
  totalClassifications: 0,
};

export function useStats() {
  const [stats, setStats] = useState<ClassifyStats>(INITIAL);

  const update = useCallback(
    (result: ClassificationResult, timeMs: number) => {
      setStats((prev) => ({
        inferenceTime: Math.round(timeMs),
        topClassName: result.classes[result.topPathology]?.name ?? "",
        totalClassifications: prev.totalClassifications + 1,
      }));
    },
    [],
  );

  return { stats, update };
}
