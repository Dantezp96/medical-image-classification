import { useState, useRef, useCallback } from "react";
import { type Lang, t } from "../i18n";

interface Props {
  onImageReady: (img: HTMLImageElement) => void;
  lang: Lang;
}

export function ImageUpload({ onImageReady, lang }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadImage = useCallback(
    (file: File) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        onImageReady(img);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    },
    [onImageReady],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith("image/")) loadImage(file);
    },
    [loadImage],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) loadImage(file);
    },
    [loadImage],
  );

  return (
    <div
      className={`upload-zone ${dragOver ? "drag-over" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <div className="upload-content">
        <span className="upload-icon">&#x1FA7A;</span>
        <p className="upload-title">{t("upload.title", lang) as string}</p>
        <p className="upload-hint">{t("upload.hint", lang) as string}</p>
        <p className="upload-formats">{t("upload.formats", lang) as string}</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        hidden
      />
    </div>
  );
}
