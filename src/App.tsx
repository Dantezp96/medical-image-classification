import { useState, useCallback, useEffect } from "react";
import { useClassifier } from "./hooks/useClassifier";
import { useStats } from "./hooks/useStats";
import { LoadingScreen } from "./components/LoadingScreen";
import { MedicalDisclaimer } from "./components/MedicalDisclaimer";
import { ImageUpload } from "./components/ImageUpload";
import { DemoGallery } from "./components/DemoGallery";
import { ClassificationResults } from "./components/ClassificationResults";
import { GradCAMOverlay } from "./components/GradCAMOverlay";
import { StatsPanel } from "./components/StatsPanel";
import type { ClassificationResult } from "./utils/postprocess";
import { type ScanMode, SCAN_MODES, SCAN_MODE_LIST } from "./utils/classes";
import { type Lang, t } from "./i18n";
import "./App.css";

type InputMode = "upload" | "demo";

export default function App() {
  const { classify, loadModel, status, loadProgress, loadingMode } = useClassifier();
  const { stats, update } = useStats();

  const [lang, setLang] = useState<Lang>("es");
  const [scanMode, setScanMode] = useState<ScanMode>("xray");
  const [inputMode, setInputMode] = useState<InputMode>("demo");
  const [opacity, setOpacity] = useState(0.5);
  const [isClassifying, setIsClassifying] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [displayCanvas, setDisplayCanvas] = useState<HTMLCanvasElement | null>(null);

  // Load model when scan mode changes
  useEffect(() => {
    loadModel(scanMode);
  }, [scanMode, loadModel]);

  const handleScanModeChange = useCallback((mode: ScanMode) => {
    setScanMode(mode);
    setResult(null);
    setDisplayCanvas(null);
  }, []);

  const handleImageReady = useCallback(
    async (img: HTMLImageElement) => {
      setIsClassifying(true);
      const start = performance.now();
      const output = await classify(img, scanMode);
      const elapsed = performance.now() - start;

      if (output) {
        setResult(output.result);
        setDisplayCanvas(output.displayCanvas);
        update(output.result, elapsed);
      }
      setIsClassifying(false);
    },
    [classify, scanMode, update],
  );

  const config = SCAN_MODES[scanMode];

  if (status === "loading" || status === "idle") {
    return <LoadingScreen progress={loadProgress} lang={lang} mode={loadingMode ?? scanMode} />;
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <h1 className="logo">
            <span className="logo-icon">&#x1FA7A;</span>
            MedScan<span style={{ color: "#06B6D4" }}>AI</span>
          </h1>
          <nav className="header-nav">
            <a
              className="nav-link"
              href="https://github.com/Dantezp96/medical-image-classification"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <button
              className="lang-toggle"
              onClick={() => setLang((l) => (l === "es" ? "en" : "es"))}
            >
              {lang === "es" ? "EN" : "ES"}
            </button>
          </nav>
        </div>
      </header>

      <main className="container">
        <section className="hero-section">
          <h2>{t("app.subtitle", lang) as string}</h2>
          <p dangerouslySetInnerHTML={{ __html: t("app.description", lang) as string }} />
        </section>

        <MedicalDisclaimer lang={lang} />

        {/* Scan Mode Tabs */}
        <div className="scan-mode-tabs">
          {SCAN_MODE_LIST.map((mode) => {
            const cfg = SCAN_MODES[mode];
            return (
              <button
                key={mode}
                className={`scan-mode-btn ${scanMode === mode ? "active" : ""}`}
                onClick={() => handleScanModeChange(mode)}
              >
                <span className="scan-mode-icon">{cfg.icon}</span>
                <span className="scan-mode-label">
                  {t(`scanMode.${mode}`, lang) as string}
                </span>
              </button>
            );
          })}
        </div>

        {/* Input mode + opacity */}
        <div className="controls-row">
          <div className="mode-tabs">
            <button
              className={`mode-btn ${inputMode === "upload" ? "active" : ""}`}
              onClick={() => setInputMode("upload")}
            >
              {t("mode.upload", lang) as string}
            </button>
            <button
              className={`mode-btn ${inputMode === "demo" ? "active" : ""}`}
              onClick={() => setInputMode("demo")}
            >
              {t("mode.demo", lang) as string}
            </button>
          </div>
          {result && config.hasGradCAM && (
            <div className="opacity-control">
              <span>{t("controls.opacity", lang) as string}: {Math.round(opacity * 100)}%</span>
              <input
                type="range"
                min="0"
                max="100"
                value={opacity * 100}
                onChange={(e) => setOpacity(+e.target.value / 100)}
              />
            </div>
          )}
        </div>

        {/* Main Layout */}
        <div className="detection-layout">
          <div className="detection-main">
            {!result && inputMode === "upload" && (
              <ImageUpload onImageReady={handleImageReady} lang={lang} />
            )}
            {!result && inputMode === "demo" && (
              <DemoGallery onImageReady={handleImageReady} lang={lang} scanMode={scanMode} />
            )}

            {isClassifying && (
              <div className="classifying-overlay">
                <div className="pulse-ring" />
                <p>{t("status.classifying", lang) as string}</p>
              </div>
            )}

            {result && displayCanvas && (
              <div className="result-layout">
                {config.hasGradCAM ? (
                  <GradCAMOverlay
                    grayscaleCanvas={displayCanvas}
                    gradcamImageData={result.gradcamImageData}
                    opacity={opacity}
                  />
                ) : (
                  <div className="display-image-container">
                    <canvas
                      ref={(el) => {
                        if (el && displayCanvas) {
                          el.width = displayCanvas.width;
                          el.height = displayCanvas.height;
                          el.getContext("2d")!.drawImage(displayCanvas, 0, 0);
                        }
                      }}
                      className="display-canvas"
                    />
                  </div>
                )}
                <ClassificationResults result={result} lang={lang} />
              </div>
            )}

            {result && (
              <button
                className="new-analysis-btn"
                onClick={() => { setResult(null); setDisplayCanvas(null); }}
              >
                {lang === "es" ? "Nuevo Analisis" : "New Analysis"}
              </button>
            )}
          </div>

          <div className="detection-sidebar">
            <StatsPanel stats={stats} lang={lang} />
          </div>
        </div>

        <div className="methodology-card">
          <h3 className="methodology-title">{t("methodology.title", lang) as string}</h3>
          <ul className="methodology-list">
            {(t("methodology.items", lang) as string[]).map((item, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
            ))}
          </ul>
        </div>
      </main>

      <footer className="footer">
        <p dangerouslySetInnerHTML={{ __html: t("footer.text", lang) as string }} />
      </footer>
    </div>
  );
}
