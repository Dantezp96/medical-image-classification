"""
Export Swin Tiny brain tumor classifier to ONNX + quantize.

Source: Devarshi/Brain_Tumor_Classification (HuggingFace)
Architecture: Swin Transformer Tiny (microsoft/swin-tiny-patch4-window7-224)

Classes (4):
  0: glioma_tumor
  1: meningioma_tumor
  2: no_tumor
  3: pituitary_tumor

Input:  [1, 3, 224, 224] RGB float32, ImageNet normalized
Output: [1, 4] logits
"""

import torch
import os

ONNX_FP32 = os.path.join(os.path.dirname(__file__), "brain_tumor_fp32.onnx")
ONNX_INT8 = os.path.join(os.path.dirname(__file__), "..", "public", "models", "brain_tumor.onnx")

# 1. Load from HuggingFace
print("Loading Swin Tiny brain tumor model from HuggingFace...")
from transformers import AutoModelForImageClassification

model = AutoModelForImageClassification.from_pretrained("Devarshi/Brain_Tumor_Classification")
model.eval()
print(f"Model loaded. Labels: {model.config.id2label}")

# 2. Test
dummy = torch.randn(1, 3, 224, 224)
with torch.no_grad():
    out = model(dummy)
print(f"Logits shape: {out.logits.shape}")  # [1, 4]

# 3. Export to ONNX — wrap to return just logits tensor
class SwinWrapper(torch.nn.Module):
    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, x):
        return self.model(x).logits

wrapper = SwinWrapper(model)
wrapper.eval()

print("Exporting to ONNX...")
torch.onnx.export(
    wrapper,
    dummy,
    ONNX_FP32,
    export_params=True,
    opset_version=17,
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

# 4. Quantize
print("Quantizing to INT8...")
from onnxruntime.quantization import quantize_dynamic, QuantType

os.makedirs(os.path.dirname(ONNX_INT8), exist_ok=True)
quantize_dynamic(ONNX_FP32, ONNX_INT8, weight_type=QuantType.QUInt8)
int8_size = os.path.getsize(ONNX_INT8) / 1e6
print(f"INT8 ONNX: {int8_size:.1f} MB -> {ONNX_INT8}")
print("Done!")
