"""
Export TorchXRayVision DenseNet121 to ONNX for browser inference.

Model: densenet121-res224-all (trained on ChestX-ray14, CheXpert, MIMIC-CXR, PadChest)
Input: [1, 1, 224, 224] grayscale, normalized to [-1024, 1024]
Output: [1, 18] pathology probabilities (sigmoid)

We also export the last conv layer feature maps for GradCAM visualization.
"""

import os
import torch
import numpy as np
import torchxrayvision as xrv


INPUT_SIZE = 224


class DenseNetWithFeatures(torch.nn.Module):
    """Wrapper that outputs both predictions and feature maps for GradCAM."""

    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, x):
        # DenseNet features extraction
        features = self.model.features(x)
        # Global average pool + classifier
        out = torch.nn.functional.relu(features)
        # Feature maps for GradCAM (before pooling)
        feature_maps = out  # [1, 1024, 7, 7]

        out = torch.nn.functional.adaptive_avg_pool2d(out, (1, 1))
        out = torch.flatten(out, 1)
        out = self.model.classifier(out)
        predictions = torch.sigmoid(out)  # [1, 18]

        return predictions, feature_maps


def main():
    print("Loading TorchXRayVision DenseNet121...")
    model = xrv.models.DenseNet(weights="densenet121-res224-all")
    model.eval()

    total_params = sum(p.numel() for p in model.parameters()) / 1e6
    print(f"Parameters: {total_params:.1f}M")

    # Print pathology names
    print(f"\nPathologies ({len(model.pathologies)}):")
    for i, name in enumerate(model.pathologies):
        print(f"  {i}: {name}")

    # Wrap for feature map extraction
    wrapped = DenseNetWithFeatures(model)
    wrapped.eval()

    # Test forward pass
    dummy = torch.randn(1, 1, INPUT_SIZE, INPUT_SIZE)
    with torch.no_grad():
        preds, fmaps = wrapped(dummy)
        print(f"\nPredictions shape: {preds.shape}")
        print(f"Feature maps shape: {fmaps.shape}")

    # Export to ONNX
    print("\nExporting to ONNX...")
    onnx_path = "densenet_xray.onnx"

    torch.onnx.export(
        wrapped,
        dummy,
        onnx_path,
        opset_version=17,
        input_names=["input"],
        output_names=["predictions", "feature_maps"],
        dynamic_axes={
            "input": {0: "batch"},
            "predictions": {0: "batch"},
            "feature_maps": {0: "batch"},
        },
        dynamo=False,
    )

    size_mb = os.path.getsize(onnx_path) / (1024 * 1024)
    print(f"  ONNX model: {onnx_path} ({size_mb:.1f} MB)")

    # Quantize
    print("Quantizing to INT8...")
    from onnxruntime.quantization import quantize_dynamic, QuantType

    quant_path = "densenet_xray_int8.onnx"
    quantize_dynamic(onnx_path, quant_path, weight_type=QuantType.QUInt8)
    quant_size = os.path.getsize(quant_path) / (1024 * 1024)
    print(f"  Quantized: {quant_path} ({quant_size:.1f} MB)")

    # Copy to public/models
    models_dir = os.path.join("..", "public", "models")
    os.makedirs(models_dir, exist_ok=True)
    import shutil

    final_path = os.path.join(models_dir, "densenet_xray.onnx")
    shutil.copy2(quant_path, final_path)
    print(f"\nModel ready at: {final_path}")

    # Verify with onnxruntime
    print("\nVerifying with ONNX Runtime...")
    import onnxruntime as ort

    session = ort.InferenceSession(quant_path)
    print("  Inputs:")
    for inp in session.get_inputs():
        print(f"    {inp.name}: {inp.shape}")
    print("  Outputs:")
    for out in session.get_outputs():
        print(f"    {out.name}: {out.shape}")

    result = session.run(None, {"input": dummy.numpy()})
    print(f"\n  Predictions: {result[0].shape} (min={result[0].min():.3f}, max={result[0].max():.3f})")
    print(f"  Feature maps: {result[1].shape}")

    # Show sample predictions
    print("\n  Sample predictions:")
    for i, name in enumerate(model.pathologies):
        print(f"    {name}: {result[0][0][i]:.4f}")

    print("\nDone!")


if __name__ == "__main__":
    main()
