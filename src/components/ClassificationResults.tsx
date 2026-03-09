import { PATHOLOGIES } from "../utils/classes";
import type { ClassificationResult } from "../utils/postprocess";
import { type Lang, t } from "../i18n";

interface Props {
  result: ClassificationResult;
  lang: Lang;
}

export function ClassificationResults({ result, lang }: Props) {
  const { probabilities, sortedIndices, topPathology } = result;

  // Show all pathologies sorted by probability
  const THRESHOLD = 0.15; // highlight above this

  return (
    <div className="results-panel">
      <h3 className="results-title">{t("stats.findings", lang) as string}</h3>
      <div className="results-list">
        {sortedIndices.map((idx) => {
          const path = PATHOLOGIES[idx];
          const prob = probabilities[idx];
          const isTop = idx === topPathology;
          const isSignificant = prob >= THRESHOLD;

          return (
            <div
              key={idx}
              className={`result-row ${isTop ? "result-top" : ""} ${isSignificant ? "result-significant" : "result-dim"}`}
            >
              <span className="result-dot" style={{ background: path.color }} />
              <span className="result-name">
                {t(`path.${path.name}`, lang) as string}
              </span>
              <div className="result-bar-track">
                <div
                  className="result-bar-fill"
                  style={{
                    width: `${prob * 100}%`,
                    background: isSignificant
                      ? `linear-gradient(90deg, ${path.color}, ${path.color}88)`
                      : "#334155",
                  }}
                />
              </div>
              <span className="result-pct">{(prob * 100).toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
