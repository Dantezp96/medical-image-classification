import type { ScanMode } from "../utils/classes";
import { type Lang, t } from "../i18n";

interface Props {
  onImageReady: (img: HTMLImageElement) => void;
  lang: Lang;
  scanMode: ScanMode;
}

interface DemoCase {
  label: string;
  src: string;
}

const DEMOS: Record<ScanMode, DemoCase[]> = {
  xray: [
    { label: "Normal", src: "/demo/normal.jpg" },
    { label: "Cardiomegaly", src: "/demo/cardiomegaly.png" },
    { label: "Pneumonia", src: "/demo/pneumonia.jpg" },
    { label: "Effusion", src: "/demo/effusion.jpg" },
    { label: "Pneumothorax", src: "/demo/pneumothorax.jpg" },
  ],
  skin: [
    { label: "Melanoma", src: "/demo/skin_melanoma.jpg" },
    { label: "Basal Cell Carcinoma", src: "/demo/skin_bcc.jpg" },
  ],
  brain: [
    { label: "Glioma", src: "/demo/brain_glioma.jpg" },
    { label: "Meningioma", src: "/demo/brain_meningioma.jpg" },
    { label: "No Tumor", src: "/demo/brain_normal.jpg" },
    { label: "Pituitary", src: "/demo/brain_pituitary.jpg" },
  ],
  breast: [
    { label: "Benign", src: "/demo/breast_benign.jpg" },
    { label: "Malignant", src: "/demo/breast_malignant.jpg" },
  ],
};

export function DemoGallery({ onImageReady, lang, scanMode }: Props) {
  const cases = DEMOS[scanMode] ?? [];

  const handleSelect = (src: string) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => onImageReady(img);
    img.src = src;
  };

  return (
    <div className="demo-container">
      <p className="demo-label">{t("demo.select", lang) as string}</p>
      <div className="demo-gallery">
        {cases.map((c, i) => (
          <button
            key={i}
            className="demo-thumb"
            onClick={() => handleSelect(c.src)}
          >
            <img src={c.src} alt={c.label} loading="lazy" />
            <span className="demo-thumb-label">{c.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
