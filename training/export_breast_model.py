"""
Train MobileNetV2 on PatchCamelyon (PCam) for breast cancer detection + export to ONNX.

PCam: 327K pathology patches (96x96) from Camelyon16 challenge.
Binary: 0 = No Tumor, 1 = Tumor (metastatic tissue)

We use MobileNetV2 pretrained on ImageNet, fine-tune the classifier head.
Input:  [1, 3, 96, 96] RGB float32, ImageNet normalized
Output: [1, 2] logits (no_tumor, tumor)
"""

import torch
import torch.nn as nn
from torchvision import models, transforms, datasets
from torch.utils.data import DataLoader, Subset
import os
import random

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
IMAGE_SIZE = 96
BATCH_SIZE = 128
EPOCHS = 3
ONNX_FP32 = os.path.join(os.path.dirname(__file__), "breast_cancer_fp32.onnx")
ONNX_INT8 = os.path.join(os.path.dirname(__file__), "..", "public", "models", "breast_cancer.onnx")

print(f"Device: {DEVICE}")

# 1. Load PCam dataset (auto-downloads ~7GB)
print("Loading PatchCamelyon dataset...")
train_transform = transforms.Compose([
    transforms.RandomHorizontalFlip(),
    transforms.RandomVerticalFlip(),
    transforms.RandomRotation(15),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

val_transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

# Use a subset for faster training (50K train, 10K val)
train_full = datasets.PCAM(root="./data", split="train", transform=train_transform, download=True)
val_full = datasets.PCAM(root="./data", split="val", transform=val_transform, download=True)

# Subsample for speed
random.seed(42)
train_indices = random.sample(range(len(train_full)), min(50000, len(train_full)))
val_indices = random.sample(range(len(val_full)), min(10000, len(val_full)))
train_dataset = Subset(train_full, train_indices)
val_dataset = Subset(val_full, val_indices)

print(f"Train: {len(train_dataset)}, Val: {len(val_dataset)}")

train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)

# 2. Model: MobileNetV2 with modified classifier
print("Building MobileNetV2...")
model = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.IMAGENET1K_V1)
model.classifier[1] = nn.Linear(model.classifier[1].in_features, 2)
model = model.to(DEVICE)

# Freeze features, train only classifier
for param in model.features.parameters():
    param.requires_grad = False

criterion = nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.classifier.parameters(), lr=1e-3)

# 3. Train
for epoch in range(EPOCHS):
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0

    for i, (images, labels) in enumerate(train_loader):
        images, labels = images.to(DEVICE), labels.to(DEVICE)
        outputs = model(images)
        loss = criterion(outputs, labels)

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

        running_loss += loss.item()
        _, predicted = outputs.max(1)
        total += labels.size(0)
        correct += predicted.eq(labels).sum().item()

        if (i + 1) % 50 == 0:
            print(f"  Epoch {epoch+1}/{EPOCHS}, Batch {i+1}/{len(train_loader)}, "
                  f"Loss: {running_loss/(i+1):.4f}, Acc: {100.*correct/total:.1f}%")

    # Validate
    model.eval()
    val_correct = 0
    val_total = 0
    with torch.no_grad():
        for images, labels in val_loader:
            images, labels = images.to(DEVICE), labels.to(DEVICE)
            outputs = model(images)
            _, predicted = outputs.max(1)
            val_total += labels.size(0)
            val_correct += predicted.eq(labels).sum().item()

    val_acc = 100. * val_correct / val_total
    print(f"Epoch {epoch+1}/{EPOCHS} - Val Acc: {val_acc:.1f}%")

# 4. Unfreeze and fine-tune all layers for 1 more epoch
print("Fine-tuning all layers...")
for param in model.parameters():
    param.requires_grad = True
optimizer = torch.optim.Adam(model.parameters(), lr=1e-5)

model.train()
for i, (images, labels) in enumerate(train_loader):
    images, labels = images.to(DEVICE), labels.to(DEVICE)
    outputs = model(images)
    loss = criterion(outputs, labels)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    if (i + 1) % 50 == 0:
        print(f"  Fine-tune Batch {i+1}/{len(train_loader)}, Loss: {loss.item():.4f}")

# Final validation
model.eval()
val_correct = 0
val_total = 0
with torch.no_grad():
    for images, labels in val_loader:
        images, labels = images.to(DEVICE), labels.to(DEVICE)
        outputs = model(images)
        _, predicted = outputs.max(1)
        val_total += labels.size(0)
        val_correct += predicted.eq(labels).sum().item()
print(f"Final Val Acc: {100.*val_correct/val_total:.1f}%")

# 5. Export to ONNX
print("Exporting to ONNX...")
model = model.cpu()
model.eval()
dummy = torch.randn(1, 3, IMAGE_SIZE, IMAGE_SIZE)
torch.onnx.export(
    model, dummy, ONNX_FP32,
    export_params=True, opset_version=13,
    do_constant_folding=True,
    input_names=["input"], output_names=["predictions"],
    dynamic_axes={"input": {0: "batch"}, "predictions": {0: "batch"}},
    dynamo=False,
)
fp32_size = os.path.getsize(ONNX_FP32) / 1e6
print(f"FP32 ONNX: {fp32_size:.1f} MB")

# 6. Quantize
print("Quantizing to INT8...")
from onnxruntime.quantization import quantize_dynamic, QuantType
os.makedirs(os.path.dirname(ONNX_INT8), exist_ok=True)
quantize_dynamic(ONNX_FP32, ONNX_INT8, weight_type=QuantType.QUInt8)
int8_size = os.path.getsize(ONNX_INT8) / 1e6
print(f"INT8 ONNX: {int8_size:.1f} MB -> {ONNX_INT8}")
print("Done!")
