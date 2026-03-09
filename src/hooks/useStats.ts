import { useState, useCallback } from "react";
import type { ClassificationResult } from "../utils/postprocess";

export interface ClassifyStats {
  inferenceTime: number;
  topPathology: number;
  totalClassifications: number;
}

const INITIAL: ClassifyStats = {
  inferenceTime: 0,
  topPathology: -1,
  totalClassifications: 0,
};

export function useStats() {
  const [stats, setStats] = useState<ClassifyStats>(INITIAL);

  const update = useCallback(
    (result: ClassificationResult, timeMs: number) => {
      setStats((prev) => ({
        inferenceTime: Math.round(timeMs),
        topPathology: result.topPathology,
        totalClassifications: prev.totalClassifications + 1,
      }));
    },
    [],
  );

  return { stats, update };
}
