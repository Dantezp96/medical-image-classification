"""
Export HugsVision MobileNetV2 (HAM10000 skin cancer) to ONNX + quantize.

Classes (7):
  0: akiec  - Actinic Keratoses
  1: bcc    - Basal Cell Carcinoma
  2: bkl    - Benign Keratosis
  3: df     - Dermatofibroma
  4: mel    - Melanoma
  5: nv     - Melanocytic Nevi
  6: vasc   - Vascular Lesions

Input:  [1, 3, 224, 224] RGB float32 [0..1]
Output: [1, 7] logits
"""

import torch
import torchvision.models.mobilenetv2 as mv2
import os

# Patch: older torchvision saved ConvBNActivation which was renamed to Conv2dNormActivation
if not hasattr(mv2, "ConvBNActivation"):
    mv2.ConvBNActivation = mv2.Conv2dNormActivation
if not hasattr(mv2, "InvertedResidual"):
    pass  # should exist

WEIGHTS = os.path.join(os.path.dirname(__file__), "best_model.pth")
ONNX_FP32 = os.path.join(os.path.dirname(__file__), "skin_cancer_fp32.onnx")
ONNX_INT8 = os.path.join(os.path.dirname(__file__), "..", "public", "models", "skin_cancer.onnx")

# 1. Load full model (saved with torch.save(model, ...))
print("Loading MobileNetV2 skin cancer model...")
model = torch.load(WEIGHTS, map_location="cpu", weights_only=False)
model.eval()
print(f"Model loaded: {type(model).__name__}")

# Quick check
dummy = torch.randn(1, 3, 224, 224)
with torch.no_grad():
    out = model(dummy)
print(f"Output shape: {out.shape}")  # should be [1, 7]

# 2. Export to ONNX
print("Exporting to ONNX...")
torch.onnx.export(
    model,
    dummy,
    ONNX_FP32,
    export_params=True,
    opset_version=13,
    do_constant_folding=True,
    input_names=["input"],
    output_names=["predictions"],
    dynamic_axes={
        "input": {0: "batch"},
        "predictions": {0: "batch"},
    },
    dynamo=False,
)
fp32_size = os.path.getsize(ONNX_FP32) / 1e6
print(f"FP32 ONNX: {fp32_size:.1f} MB")

# 3. Quantize to INT8
print("Quantizing to INT8...")
from onnxruntime.quantization import quantize_dynamic, QuantType

os.makedirs(os.path.dirname(ONNX_INT8), exist_ok=True)
quantize_dynamic(ONNX_FP32, ONNX_INT8, weight_type=QuantType.QUInt8)
int8_size = os.path.getsize(ONNX_INT8) / 1e6
print(f"INT8 ONNX: {int8_size:.1f} MB -> {ONNX_INT8}")
print("Done!")
