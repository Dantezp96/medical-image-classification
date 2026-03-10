import { type Lang, t } from "../i18n";
import type { ScanMode } from "../utils/classes";
import { SCAN_MODES } from "../utils/classes";

interface Props {
  progress: number;
  lang: Lang;
  mode: ScanMode;
}

export function LoadingScreen({ progress, lang, mode }: Props) {
  const pct = Math.min(Math.round(progress * 100), 100);
  const config = SCAN_MODES[mode];

  return (
    <div className="loading-screen">
      <div className="loading-logo">
        <span className="loading-icon">&#x1FA7A;</span>
        <h1 className="loading-title">MedScan<span style={{ color: "#06B6D4" }}>AI</span></h1>
        <p className="loading-subtitle">{t("loading.subtitle", lang) as string}</p>
      </div>
      <div className="loading-progress">
        <div className="loading-progress-bar" style={{ width: `${pct}%` }} />
      </div>
      <p className="loading-text">
        {t("loading.title", lang) as string} {config.icon} {t(`scanMode.${mode}`, lang) as string} — {pct}%
      </p>
    </div>
  );
}
