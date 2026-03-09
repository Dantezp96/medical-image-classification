import { type Lang, t } from "../i18n";

interface Props {
  onImageReady: (img: HTMLImageElement) => void;
  lang: Lang;
}

const DEMO_CASES = [
  {
    label: "Normal",
    // NIH ChestX-ray14 sample images (public domain, hosted on Wikipedia/Open Access)
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Chest_X-ray_-_Normal.jpg/600px-Chest_X-ray_-_Normal.jpg",
  },
  {
    label: "Cardiomegaly",
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Cardiomegaly_pa.jpg/504px-Cardiomegaly_pa.jpg",
  },
  {
    label: "Pneumonia",
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Chest_radiograph_in_influenza_and_Haemophilus_influenzae_-_annotated.jpg/600px-Chest_radiograph_in_influenza_and_Haemophilus_influenzae_-_annotated.jpg",
  },
  {
    label: "Effusion",
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Massive_Effusion2.jpg/441px-Massive_Effusion2.jpg",
  },
  {
    label: "Pneumothorax",
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Pneumothorax_CXR.jpg/520px-Pneumothorax_CXR.jpg",
  },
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
