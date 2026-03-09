import { PATHOLOGIES } from "../utils/classes";
import type { ClassifyStats } from "../hooks/useStats";
import { type Lang, t } from "../i18n";

interface Props {
  stats: ClassifyStats;
  lang: Lang;
}

export function StatsPanel({ stats, lang }: Props) {
  const topName =
    stats.topPathology >= 0
      ? (t(`path.${PATHOLOGIES[stats.topPathology].name}`, lang) as string)
      : "\u2014";

  return (
    <div className="stats-panel">
      <div className="stats-card">
        <span className="stats-label">{t("stats.inference", lang) as string}</span>
        <span className="stats-value">
          {stats.inferenceTime || "\u2014"}
          {stats.inferenceTime > 0 && <span className="stats-unit">ms</span>}
        </span>
      </div>
      <div className="stats-card">
        <span className="stats-label">{t("stats.top", lang) as string}</span>
        <span className="stats-value stats-value-sm">{topName}</span>
      </div>
      <div className="stats-card">
        <span className="stats-label">{t("stats.total", lang) as string}</span>
        <span className="stats-value">{stats.totalClassifications}</span>
      </div>
    </div>
  );
}
