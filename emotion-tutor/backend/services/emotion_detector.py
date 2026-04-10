"""
Emotion detection service: decodes image bytes, detects face, runs MobileNetV2 inference.
"""
import os
import sys
import numpy as np
import logging

logger = logging.getLogger(__name__)

# Add backend root to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.preprocessing import decode_base64_to_frame, preprocess_frame, get_face_bbox
from models.emotion_model import EMOTION_CLASSES

MODEL_PATH = os.path.join(
    os.path.dirname(__file__), "../models/saved_model/mobilenetv2_fer.h5"
)

_model = None  # Singleton model instance


def load_model():
    """Load the saved model once at startup."""
    global _model
    if _model is not None:
        return _model
    try:
        import tensorflow as tf
        if os.path.exists(MODEL_PATH):
            _model = tf.keras.models.load_model(MODEL_PATH)
            logger.info(f"Emotion model loaded from {MODEL_PATH}")
        else:
            logger.warning(f"Model not found at {MODEL_PATH}. Using random weights for demo.")
            from models.emotion_model import build_model
            _model = build_model()
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        _model = None
    return _model


def detect_emotion(image_data: str) -> dict:
    """
    Detect emotion from a base64-encoded image.
    Args:
        image_data: Base64 string (with or without data URI prefix).
    Returns:
        {
            "emotion": str,
            "confidence": float,
            "all_probabilities": dict,
            "face_detected": bool,
            "bbox": list or None
        }
    """
    model = load_model()

    if model is None:
        return {
            "emotion": "neutral",
            "confidence": 0.0,
            "all_probabilities": {e: 0.0 for e in EMOTION_CLASSES},
            "face_detected": False,
            "bbox": None,
            "error": "Model not loaded"
        }

    # Decode image
    frame = decode_base64_to_frame(image_data)
    if frame is None:
        return {
            "emotion": "neutral",
            "confidence": 0.0,
            "all_probabilities": {e: 0.0 for e in EMOTION_CLASSES},
            "face_detected": False,
            "bbox": None,
            "error": "Failed to decode image"
        }

    # Get face bounding box for overlay
    bbox = get_face_bbox(frame)

    # Preprocess
    processed = preprocess_frame(frame)
    if processed is None:
        return {
            "emotion": "neutral",
            "confidence": 0.0,
            "all_probabilities": {e: 0.0 for e in EMOTION_CLASSES},
            "face_detected": False,
            "bbox": None,
            "error": "No face detected"
        }

    # Run inference
    predictions = model.predict(processed, verbose=0)[0]
    emotion_idx = int(np.argmax(predictions))
    emotion = EMOTION_CLASSES[emotion_idx]
    confidence = float(predictions[emotion_idx])
    all_probs = {EMOTION_CLASSES[i]: round(float(predictions[i]), 4) for i in range(len(EMOTION_CLASSES))}

    return {
        "emotion": emotion,
        "confidence": round(float(confidence), 4),
        "all_probabilities": {k: round(float(v), 4) for k, v in all_probs.items()},
        "face_detected": True,
        "bbox": [int(x) for x in bbox] if bbox is not None else None
    }
