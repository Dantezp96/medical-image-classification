import { type Lang, t } from "../i18n";

interface Props {
  onImageReady: (img: HTMLImageElement) => void;
  lang: Lang;
}

const DEMO_CASES = [
  { label: "Normal", src: "/demo/normal.jpg" },
  { label: "Cardiomegaly", src: "/demo/cardiomegaly.png" },
  { label: "Pneumonia", src: "/demo/pneumonia.jpg" },
  { label: "Effusion", src: "/demo/effusion.jpg" },
  { label: "Pneumothorax", src: "/demo/pneumothorax.jpg" },
];

export function DemoGallery({ onImageReady, lang }: Props) {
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
        {DEMO_CASES.map((c, i) => (
          <button
            key={i}
            className="demo-thumb"
            onClick={() => handleSelect(c.src)}
          >
            <img src={c.src} alt={c.label} loading="lazy" crossOrigin="anonymous" />
            <span className="demo-thumb-label">{c.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
