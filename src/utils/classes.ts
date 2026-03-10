export interface ClassInfo {
  id: number;
  name: string;
  color: string;
}

export type ScanMode = "xray" | "skin" | "brain" | "breast";

export interface ScanModeConfig {
  id: ScanMode;
  label: string;
  icon: string;
  modelPath: string;
  inputSize: number;
  inputChannels: 1 | 3;
  normalization: "imagenet" | "xray" | "simple";
  hasGradCAM: boolean;
  classes: ClassInfo[];
}

const XRAY_CLASSES: ClassInfo[] = [
  { id: 0,  name: "Atelectasis",               color: "#EF4444" },
  { id: 1,  name: "Consolidation",             color: "#F97316" },
  { id: 2,  name: "Infiltration",              color: "#F59E0B" },
  { id: 3,  name: "Pneumothorax",              color: "#EAB308" },
  { id: 4,  name: "Edema",                     color: "#84CC16" },
  { id: 5,  name: "Emphysema",                 color: "#22C55E" },
  { id: 6,  name: "Fibrosis",                  color: "#10B981" },
  { id: 7,  name: "Effusion",                  color: "#14B8A6" },
  { id: 8,  name: "Pneumonia",                 color: "#06B6D4" },
  { id: 9,  name: "Pleural Thickening",        color: "#0EA5E9" },
  { id: 10, name: "Cardiomegaly",              color: "#3B82F6" },
  { id: 11, name: "Nodule",                    color: "#6366F1" },
  { id: 12, name: "Mass",                      color: "#8B5CF6" },
  { id: 13, name: "Hernia",                    color: "#A855F7" },
  { id: 14, name: "Lung Lesion",               color: "#D946EF" },
  { id: 15, name: "Fracture",                  color: "#EC4899" },
  { id: 16, name: "Lung Opacity",              color: "#F43F5E" },
  { id: 17, name: "Enlarged Cardiomediastinum", color: "#FB7185" },
];

const SKIN_CLASSES: ClassInfo[] = [
  { id: 0, name: "Actinic Keratoses",    color: "#EF4444" },
  { id: 1, name: "Basal Cell Carcinoma", color: "#F97316" },
  { id: 2, name: "Benign Keratosis",     color: "#22C55E" },
  { id: 3, name: "Dermatofibroma",       color: "#06B6D4" },
  { id: 4, name: "Melanoma",             color: "#8B5CF6" },
  { id: 5, name: "Melanocytic Nevi",     color: "#10B981" },
  { id: 6, name: "Vascular Lesions",     color: "#EC4899" },
];

const BRAIN_CLASSES: ClassInfo[] = [
  { id: 0, name: "Glioma",      color: "#EF4444" },
  { id: 1, name: "Meningioma",  color: "#F97316" },
  { id: 2, name: "No Tumor",    color: "#22C55E" },
  { id: 3, name: "Pituitary",   color: "#8B5CF6" },
];

const BREAST_CLASSES: ClassInfo[] = [
  { id: 0, name: "No Tumor",  color: "#22C55E" },
  { id: 1, name: "Tumor",     color: "#EF4444" },
];

export const SCAN_MODES: Record<ScanMode, ScanModeConfig> = {
  xray: {
    id: "xray", label: "Chest X-Ray", icon: "\u{1FA7A}",
    modelPath: "/models/densenet_xray.onnx",
    inputSize: 224, inputChannels: 1, normalization: "xray",
    hasGradCAM: true, classes: XRAY_CLASSES,
  },
  skin: {
    id: "skin", label: "Skin Cancer", icon: "\u{1F52C}",
    modelPath: "/models/skin_cancer.onnx",
    inputSize: 224, inputChannels: 3, normalization: "simple",
    hasGradCAM: false, classes: SKIN_CLASSES,
  },
  brain: {
    id: "brain", label: "Brain Tumor", icon: "\u{1F9E0}",
    modelPath: "/models/brain_tumor.onnx",
    inputSize: 224, inputChannels: 3, normalization: "imagenet",
    hasGradCAM: false, classes: BRAIN_CLASSES,
  },
  breast: {
    id: "breast", label: "Breast Cancer", icon: "\u{1FA7B}",
    modelPath: "/models/breast_cancer.onnx",
    inputSize: 96, inputChannels: 3, normalization: "imagenet",
    hasGradCAM: false, classes: BREAST_CLASSES,
  },
};

export const SCAN_MODE_LIST: ScanMode[] = ["xray", "skin", "brain"];

// Legacy exports
export type Pathology = ClassInfo;
export const PATHOLOGIES = XRAY_CLASSES;
export const NUM_PATHOLOGIES = XRAY_CLASSES.length;
