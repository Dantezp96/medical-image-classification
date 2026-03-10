export type Lang = "es" | "en";

const translations: Record<string, Record<Lang, string | readonly string[]>> = {
  "app.subtitle": { es: "Diagnostico Medico con IA Multi-Modal", en: "Multi-Modal AI Medical Diagnosis" },
  "app.description": {
    es: "4 modelos de deep learning para rayos X, cancer de piel, tumores cerebrales y cancer de mama — ejecutandose <strong>100% en tu navegador</strong> via ONNX Runtime Web. Sin servidor, sin enviar datos — privacidad total.",
    en: "4 deep learning models for X-rays, skin cancer, brain tumors and breast cancer — running <strong>100% in your browser</strong> via ONNX Runtime Web. No server, no data sent — total privacy.",
  },

  "disclaimer": {
    es: "Este es un proyecto de demostracion tecnica. No debe usarse para diagnostico medico real. Consulte siempre a un profesional de salud.",
    en: "This is a technical demo project. It should not be used for real medical diagnosis. Always consult a healthcare professional.",
  },

  // Scan modes
  "scanMode.xray": { es: "Rayos X", en: "Chest X-Ray" },
  "scanMode.skin": { es: "Cancer de Piel", en: "Skin Cancer" },
  "scanMode.brain": { es: "Tumor Cerebral", en: "Brain Tumor" },
  "scanMode.breast": { es: "Cancer de Mama", en: "Breast Cancer" },

  "mode.upload": { es: "Subir Imagen", en: "Upload" },
  "mode.demo": { es: "Demo", en: "Demo" },

  "controls.opacity": { es: "Opacidad GradCAM", en: "GradCAM Opacity" },

  "stats.inference": { es: "Inferencia", en: "Inference" },
  "stats.top": { es: "Hallazgo Principal", en: "Top Finding" },
  "stats.total": { es: "Clasificaciones", en: "Classifications" },
  "stats.findings": { es: "Hallazgos Detectados", en: "Detected Findings" },

  // X-ray pathologies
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

  // Skin cancer classes
  "path.Actinic Keratoses": { es: "Queratosis Actinica", en: "Actinic Keratoses" },
  "path.Basal Cell Carcinoma": { es: "Carcinoma Basocelular", en: "Basal Cell Carcinoma" },
  "path.Benign Keratosis": { es: "Queratosis Benigna", en: "Benign Keratosis" },
  "path.Dermatofibroma": { es: "Dermatofibroma", en: "Dermatofibroma" },
  "path.Melanoma": { es: "Melanoma", en: "Melanoma" },
  "path.Melanocytic Nevi": { es: "Nevo Melanocitico", en: "Melanocytic Nevi" },
  "path.Vascular Lesions": { es: "Lesiones Vasculares", en: "Vascular Lesions" },

  // Brain tumor classes
  "path.Glioma": { es: "Glioma", en: "Glioma" },
  "path.Meningioma": { es: "Meningioma", en: "Meningioma" },
  "path.No Tumor": { es: "Sin Tumor", en: "No Tumor" },
  "path.Pituitary": { es: "Pituitario", en: "Pituitary" },

  // Breast cancer classes
  "path.Tumor": { es: "Tumor", en: "Tumor" },

  "upload.title": { es: "Arrastra una imagen medica aqui", en: "Drag a medical image here" },
  "upload.hint": { es: "o haz clic para seleccionar", en: "or click to select" },
  "upload.formats": { es: "JPG, PNG — imagenes medicas", en: "JPG, PNG — medical images" },

  "demo.select": { es: "Selecciona un caso de ejemplo", en: "Select a sample case" },

  "loading.title": { es: "Cargando modelo...", en: "Loading model..." },
  "loading.subtitle": { es: "Diagnostico Medico con IA", en: "AI Medical Diagnosis" },

  "status.classifying": { es: "Analizando...", en: "Analyzing..." },

  "methodology.title": { es: "Metodologia", en: "Methodology" },
  "methodology.items": {
    es: [
      "<strong>Rayos X:</strong> DenseNet121 (TorchXRayVision) entrenado en 400K+ imagenes de rayos X — 18 condiciones pulmonares con GradCAM.",
      "<strong>Cancer de Piel:</strong> MobileNetV2 entrenado en HAM10000 — 7 tipos de lesiones incluyendo Melanoma y Carcinoma Basocelular.",
      "<strong>Tumor Cerebral:</strong> Swin Transformer entrenado en MRI cerebrales — Glioma, Meningioma, Pituitario o Sin Tumor.",
      "<strong>Cancer de Mama:</strong> MobileNetV2 entrenado en PatchCamelyon — deteccion de tejido metastasico en histopatologia.",
      "<strong>Privacidad:</strong> ONNX Runtime Web (WASM) — todo el procesamiento ocurre en tu navegador. Ninguna imagen se envia a servidores.",
    ],
    en: [
      "<strong>Chest X-Ray:</strong> DenseNet121 (TorchXRayVision) trained on 400K+ X-ray images — 18 pulmonary conditions with GradCAM.",
      "<strong>Skin Cancer:</strong> MobileNetV2 trained on HAM10000 — 7 lesion types including Melanoma and Basal Cell Carcinoma.",
      "<strong>Brain Tumor:</strong> Swin Transformer trained on brain MRIs — Glioma, Meningioma, Pituitary or No Tumor.",
      "<strong>Breast Cancer:</strong> MobileNetV2 trained on PatchCamelyon — metastatic tissue detection in histopathology.",
      "<strong>Privacy:</strong> ONNX Runtime Web (WASM) — all processing happens in your browser. No images are sent to servers.",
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
