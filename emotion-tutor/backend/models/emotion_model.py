"""
MobileNetV2-based emotion classification model for FER-2013 (7 classes).
"""
import tensorflow as tf
from tensorflow.keras import layers, Model
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.optimizers import Adam

EMOTION_CLASSES = ["angry", "disgust", "fear", "happy", "neutral", "sad", "surprise"]
NUM_CLASSES = len(EMOTION_CLASSES)
INPUT_SHAPE = (48, 48, 3)


def build_model(fine_tune: bool = False) -> tf.keras.Model:
    """
    Build MobileNetV2 transfer learning model for emotion classification.
    Args:
        fine_tune: If True, unfreeze last 20 base layers for fine-tuning.
    Returns:
        Compiled Keras model.
    """
    base_model = MobileNetV2(
        input_shape=INPUT_SHAPE,
        include_top=False,
        weights="imagenet"
    )

    # Freeze all base layers initially
    base_model.trainable = False

    if fine_tune:
        # Unfreeze last 20 layers for fine-tuning
        for layer in base_model.layers[-20:]:
            layer.trainable = True

    # Custom classification head
    inputs = tf.keras.Input(shape=INPUT_SHAPE)
    x = base_model(inputs, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(256, activation="relu")(x)
    x = layers.Dropout(0.5)(x)
    outputs = layers.Dense(NUM_CLASSES, activation="softmax")(x)

    model = Model(inputs, outputs, name="emotion_mobilenetv2")

    model.compile(
        optimizer=Adam(learning_rate=0.0001),
        loss="categorical_crossentropy",
        metrics=["accuracy"]
    )

    return model


if __name__ == "__main__":
    model = build_model()
    model.summary()
    print(f"Model output classes: {EMOTION_CLASSES}")
