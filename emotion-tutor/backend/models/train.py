"""
Training script for MobileNetV2 emotion classifier on FER-2013 dataset.
Usage: python backend/models/train.py
Expects: dataset/fer2013.csv OR dataset/train/ and dataset/test/ image folders.
"""
import os
import sys
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.utils.class_weight import compute_class_weight
from sklearn.metrics import classification_report, confusion_matrix
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tensorflow.keras.utils import to_categorical

# Add parent dir to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from models.emotion_model import build_model, EMOTION_CLASSES, NUM_CLASSES

DATASET_CSV = os.path.join(os.path.dirname(__file__), "../../dataset/fer2013.csv")
DATASET_TRAIN_DIR = os.path.join(os.path.dirname(__file__), "../../dataset/train")
SAVE_PATH = os.path.join(os.path.dirname(__file__), "saved_model/mobilenetv2_fer.h5")
BATCH_SIZE = 32
EPOCHS_FROZEN = 20
EPOCHS_FINETUNE = 30
IMG_SIZE = 48


def load_from_csv(csv_path: str):
    """Load FER-2013 from CSV format."""
    print(f"Loading dataset from {csv_path}...")
    df = pd.read_csv(csv_path)
    pixels = df["pixels"].apply(lambda x: np.array(x.split(), dtype=np.uint8).reshape(IMG_SIZE, IMG_SIZE))
    X = np.stack(pixels.values)
    y = df["emotion"].values
    return X, y


def load_from_folders(train_dir: str):
    """Load FER-2013 from image folder structure."""
    print(f"Loading dataset from {train_dir}...")
    X, y = [], []
    for label_idx, emotion in enumerate(EMOTION_CLASSES):
        folder = os.path.join(train_dir, emotion)
        if not os.path.exists(folder):
            continue
        for fname in os.listdir(folder):
            if fname.lower().endswith((".png", ".jpg", ".jpeg")):
                img_path = os.path.join(folder, fname)
                img = tf.keras.preprocessing.image.load_img(img_path, color_mode="grayscale", target_size=(IMG_SIZE, IMG_SIZE))
                X.append(tf.keras.preprocessing.image.img_to_array(img).squeeze())
                y.append(label_idx)
    return np.array(X), np.array(y)


def preprocess(X: np.ndarray) -> np.ndarray:
    """Convert grayscale (48,48) → RGB (48,48,3) and normalize."""
    X_rgb = np.stack([X, X, X], axis=-1).astype(np.float32) / 255.0
    return X_rgb


def train():
    # Load dataset
    if os.path.exists(DATASET_CSV):
        X, y = load_from_csv(DATASET_CSV)
    elif os.path.exists(DATASET_TRAIN_DIR):
        X, y = load_from_folders(DATASET_TRAIN_DIR)
    else:
        print("ERROR: No dataset found. See dataset/README.md for instructions.")
        sys.exit(1)

    print(f"Dataset loaded: {X.shape[0]} samples, {NUM_CLASSES} classes")

    # Preprocess
    X = preprocess(X)
    y_cat = to_categorical(y, NUM_CLASSES)

    # Stratified split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_cat, test_size=0.2, stratify=y, random_state=42
    )
    print(f"Train: {X_train.shape[0]}, Test: {X_test.shape[0]}")

    # Class weights for imbalance
    y_int = np.argmax(y_train, axis=1)
    class_weights = compute_class_weight("balanced", classes=np.unique(y_int), y=y_int)
    class_weight_dict = dict(enumerate(class_weights))

    # Data augmentation
    datagen = ImageDataGenerator(
        rotation_range=20,
        horizontal_flip=True,
        zoom_range=0.2,
        width_shift_range=0.1,
        height_shift_range=0.1
    )
    datagen.fit(X_train)

    # Phase 1: Train with frozen base
    print("\n--- Phase 1: Training with frozen base layers ---")
    model = build_model(fine_tune=False)
    callbacks = [
        EarlyStopping(patience=10, restore_best_weights=True, monitor="val_accuracy"),
        ModelCheckpoint(SAVE_PATH, save_best_only=True, monitor="val_accuracy"),
        ReduceLROnPlateau(factor=0.5, patience=5, min_lr=1e-6)
    ]
    history1 = model.fit(
        datagen.flow(X_train, y_train, batch_size=BATCH_SIZE),
        validation_data=(X_test, y_test),
        epochs=EPOCHS_FROZEN,
        class_weight=class_weight_dict,
        callbacks=callbacks
    )

    # Phase 2: Fine-tune last 20 base layers
    print("\n--- Phase 2: Fine-tuning last 20 base layers ---")
    model = build_model(fine_tune=True)
    model.load_weights(SAVE_PATH)
    history2 = model.fit(
        datagen.flow(X_train, y_train, batch_size=BATCH_SIZE),
        validation_data=(X_test, y_test),
        epochs=EPOCHS_FINETUNE,
        class_weight=class_weight_dict,
        callbacks=callbacks
    )

    # Evaluate
    print("\n--- Evaluation ---")
    y_pred = np.argmax(model.predict(X_test), axis=1)
    y_true = np.argmax(y_test, axis=1)
    print(classification_report(y_true, y_pred, target_names=EMOTION_CLASSES))

    # Confusion matrix
    cm = confusion_matrix(y_true, y_pred)
    plt.figure(figsize=(10, 8))
    sns.heatmap(cm, annot=True, fmt="d", xticklabels=EMOTION_CLASSES, yticklabels=EMOTION_CLASSES)
    plt.title("Confusion Matrix")
    plt.savefig(os.path.join(os.path.dirname(SAVE_PATH), "confusion_matrix.png"))
    print(f"Model saved to {SAVE_PATH}")


if __name__ == "__main__":
    train()
