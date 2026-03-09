export interface Pathology {
  id: number;
  name: string;
  color: string;
}

/**
 * TorchXRayVision DenseNet121 pathology classes.
 * Order matches model output indices.
 */
export const PATHOLOGIES: Pathology[] = [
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

export const NUM_PATHOLOGIES = PATHOLOGIES.length;
