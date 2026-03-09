export type Lang = "es" | "en";

const translations: Record<string, Record<Lang, string | readonly string[]>> = {
  "app.subtitle": { es: "Clasificacion de Imagenes Medicas con IA", en: "AI-Powered Medical Image Classification" },
  "app.description": {
    es: "DenseNet121 entrenado en 4 datasets de rayos X reales, ejecutandose <strong>100% en tu navegador</strong> via ONNX Runtime Web. Sin servidor, sin enviar datos — privacidad total.",
    en: "DenseNet121 trained on 4 real chest X-ray datasets, running <strong>100% in your browser</strong> via ONNX Runtime Web. No server, no data sent — total privacy.",
  },

  "disclaimer": {
    es: "Este es un proyecto de demostracion tecnica. No debe usarse para diagnostico medico real. Consulte siempre a un profesional de salud.",
    en: "This is a technical demo project. It should not be used for real medical diagnosis. Always consult a healthcare professional.",
  },

  "mode.upload": { es: "Subir Imagen", en: "Upload" },
  "mode.demo": { es: "Demo", en: "Demo" },

  "controls.classify": { es: "Clasificar", en: "Classify" },
  "controls.opacity": { es: "Opacidad GradCAM", en: "GradCAM Opacity" },

  "stats.inference": { es: "Inferencia", en: "Inference" },
  "stats.top": { es: "Hallazgo Principal", en: "Top Finding" },
  "stats.total": { es: "Clasificaciones", en: "Classifications" },
  "stats.findings": { es: "Hallazgos Detectados", en: "Detected Findings" },

  "path.Atelectasis": { es: "Atelectasia", en: "Atelectasis" },
  "path.Consolidation": { es: "Consolidacion", en: "Consolidation" },
  "path.Infiltration": { es: "Infiltracion", en: "Infiltration" },
  "path.Pneumothorax": { es: "Neumotorax", en: "Pneumothorax" },
  "path.Edema": { es: "Edema", en: "Edema" },
  "path.Emphysema": { es: "Enfisema", en: "Emphysema" },
  "path.Fibrosis": { es: "Fibrosis", en: "Fibrosis" },
  "path.Effusion": { es: "Derrame Pleural", en: "Pleural Effusion" },
  "path.Pneumonia": { es: "Neumonia", en: "Pneumonia" },
  "path.Pleural Thickening": { es: "Engrosamiento Pleural", en: "Pleural Thickening" },
  "path.Cardiomegaly": { es: "Cardiomegalia", en: "Cardiomegaly" },
  "path.Nodule": { es: "Nodulo", en: "Nodule" },
  "path.Mass": { es: "Masa", en: "Mass" },
  "path.Hernia": { es: "Hernia", en: "Hernia" },
  "path.Lung Lesion": { es: "Lesion Pulmonar", en: "Lung Lesion" },
  "path.Fracture": { es: "Fractura", en: "Fracture" },
  "path.Lung Opacity": { es: "Opacidad Pulmonar", en: "Lung Opacity" },
  "path.Enlarged Cardiomediastinum": { es: "Cardiomediastino Agrandado", en: "Enlarged Cardiomediastinum" },

  "upload.title": { es: "Arrastra una imagen de rayos X aqui", en: "Drag a chest X-ray image here" },
  "upload.hint": { es: "o haz clic para seleccionar", en: "or click to select" },
  "upload.formats": { es: "JPG, PNG — imagenes de rayos X de torax", en: "JPG, PNG — chest X-ray images" },

  "demo.select": { es: "Selecciona un caso de ejemplo", en: "Select a sample case" },

  "loading.title": { es: "Cargando modelo...", en: "Loading model..." },
  "loading.subtitle": { es: "Clasificacion de Imagenes Medicas", en: "Medical Image Classification" },

  "status.classifying": { es: "Analizando...", en: "Analyzing..." },

  "methodology.title": { es: "Metodologia", en: "Methodology" },
  "methodology.items": {
    es: [
      "<strong>Modelo:</strong> DenseNet121 pre-entrenado de TorchXRayVision, entrenado en ChestX-ray14, CheXpert, MIMIC-CXR y PadChest — mas de 400K imagenes de rayos X reales.",
      "<strong>Patologias:</strong> 18 condiciones pulmonares — Neumonia, Derrame Pleural, Cardiomegalia, Atelectasia, Neumotorax, y mas.",
      "<strong>GradCAM:</strong> Mapa de calor que muestra donde el modelo enfoca su atencion para cada diagnostico, mejorando la interpretabilidad clinica.",
      "<strong>Inferencia:</strong> ONNX Runtime Web (WebAssembly) — todo el procesamiento ocurre en el navegador del usuario.",
      "<strong>Privacidad:</strong> Ninguna imagen se envia a servidores externos. Las imagenes medicas nunca salen de tu dispositivo.",
    ],
    en: [
      "<strong>Model:</strong> DenseNet121 pre-trained from TorchXRayVision, trained on ChestX-ray14, CheXpert, MIMIC-CXR and PadChest — over 400K real X-ray images.",
      "<strong>Pathologies:</strong> 18 pulmonary conditions — Pneumonia, Pleural Effusion, Cardiomegaly, Atelectasis, Pneumothorax, and more.",
      "<strong>GradCAM:</strong> Heatmap showing where the model focuses its attention for each diagnosis, improving clinical interpretability.",
      "<strong>Inference:</strong> ONNX Runtime Web (WebAssembly) — all processing happens in the user's browser.",
      "<strong>Privacy:</strong> No images are sent to external servers. Medical images never leave your device.",
    ],
  },

  "footer.text": {
    es: 'Construido por <strong>Omar Daniel Zorro</strong> — Data & ML Engineer',
    en: 'Built by <strong>Omar Daniel Zorro</strong> — Data & ML Engineer',
  },
};

export function t(key: string, lang: Lang): string | readonly string[] {
  const entry = translations[key];
  if (!entry) return key;
  return entry[lang];
}
