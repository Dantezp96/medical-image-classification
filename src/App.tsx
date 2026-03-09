import { useState, useCallback } from "react";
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
import { type Lang, t } from "./i18n";
import "./App.css";

type Mode = "upload" | "demo";

export default function App() {
  const { classify, status, loadProgress } = useClassifier();
  const { stats, update } = useStats();

  const [lang, setLang] = useState<Lang>("es");
  const [mode, setMode] = useState<Mode>("demo");
  const [opacity, setOpacity] = useState(0.5);
  const [isClassifying, setIsClassifying] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [grayCanvas, setGrayCanvas] = useState<HTMLCanvasElement | null>(null);

  const handleImageReady = useCallback(
    async (img: HTMLImageElement) => {
      setIsClassifying(true);
      const start = performance.now();
      const output = await classify(img);
      const elapsed = performance.now() - start;

      if (output) {
        setResult(output.result);
        setGrayCanvas(output.grayscaleCanvas);
        update(output.result, elapsed);
      }
      setIsClassifying(false);
    },
    [classify, update],
  );

  if (status === "loading" || status === "idle") {
    return <LoadingScreen progress={loadProgress} lang={lang} />;
  }

  return (
    <div className="app">
      {/* Header */}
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
        {/* Hero */}
        <section className="hero-section">
          <h2>{t("app.subtitle", lang) as string}</h2>
          <p dangerouslySetInnerHTML={{ __html: t("app.description", lang) as string }} />
        </section>

        {/* Disclaimer */}
        <MedicalDisclaimer lang={lang} />

        {/* Mode tabs + opacity */}
        <div className="controls-row">
          <div className="mode-tabs">
            <button
              className={`mode-btn ${mode === "upload" ? "active" : ""}`}
              onClick={() => setMode("upload")}
            >
              {t("mode.upload", lang) as string}
            </button>
            <button
              className={`mode-btn ${mode === "demo" ? "active" : ""}`}
              onClick={() => setMode("demo")}
            >
              {t("mode.demo", lang) as string}
            </button>
          </div>
          {result && (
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
            {/* Image source */}
            {!result && mode === "upload" && (
              <ImageUpload onImageReady={handleImageReady} lang={lang} />
            )}
            {!result && mode === "demo" && (
              <DemoGallery onImageReady={handleImageReady} lang={lang} />
            )}

            {/* Classifying overlay */}
            {isClassifying && (
              <div className="classifying-overlay">
                <div className="pulse-ring" />
                <p>{t("status.classifying", lang) as string}</p>
              </div>
            )}

            {/* GradCAM + Results */}
            {result && grayCanvas && (
              <div className="result-layout">
                <GradCAMOverlay
                  grayscaleCanvas={grayCanvas}
                  gradcamImageData={result.gradcamImageData}
                  opacity={opacity}
                />
                <ClassificationResults result={result} lang={lang} />
              </div>
            )}

            {/* New analysis button */}
            {result && (
              <button
                className="new-analysis-btn"
                onClick={() => { setResult(null); setGrayCanvas(null); }}
              >
                {lang === "es" ? "Nuevo Analisis" : "New Analysis"}
              </button>
            )}
          </div>

          <div className="detection-sidebar">
            <StatsPanel stats={stats} lang={lang} />
          </div>
        </div>

        {/* Methodology */}
        <div className="methodology-card">
          <h3 className="methodology-title">{t("methodology.title", lang) as string}</h3>
          <ul className="methodology-list">
            {(t("methodology.items", lang) as string[]).map((item, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
            ))}
          </ul>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p dangerouslySetInnerHTML={{ __html: t("footer.text", lang) as string }} />
      </footer>
    </div>
  );
}
