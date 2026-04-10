"""
Image preprocessing utilities for emotion detection pipeline.
"""
import base64
import cv2
import numpy as np
from io import BytesIO
from PIL import Image


IMG_SIZE = 48


def preprocess_frame(frame: np.ndarray) -> np.ndarray:
    """
    Full preprocessing pipeline: face detection → crop → grayscale → resize → normalize → expand dims.
    Args:
        frame: BGR numpy array from OpenCV.
    Returns:
        Preprocessed array of shape (1, 48, 48, 3) ready for model inference.
        Returns None if no face detected.
    """
    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))

    if len(faces) == 0:
        return None

    # Use largest face
    x, y, w, h = max(faces, key=lambda f: f[2] * f[3])
    face_roi = gray[y:y+h, x:x+w]
    face_resized = cv2.resize(face_roi, (IMG_SIZE, IMG_SIZE))

    # Normalize and convert grayscale → 3-channel RGB
    face_norm = face_resized.astype(np.float32) / 255.0
    face_rgb = np.stack([face_norm, face_norm, face_norm], axis=-1)
    return np.expand_dims(face_rgb, axis=0)  # (1, 48, 48, 3)


def get_face_bbox(frame: np.ndarray):
    """
    Returns bounding box of the largest detected face, or None.
    Returns: (x, y, w, h) or None
    """
    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
    if len(faces) == 0:
        return None
    return tuple(max(faces, key=lambda f: f[2] * f[3]))


def encode_image_to_base64(frame: np.ndarray) -> str:
    """Encode a BGR numpy frame to base64 string."""
    _, buffer = cv2.imencode(".jpg", frame)
    return base64.b64encode(buffer).decode("utf-8")


def decode_base64_to_frame(b64_str: str) -> np.ndarray:
    """Decode a base64 string to a BGR numpy array."""
    # Strip data URI prefix if present
    if "," in b64_str:
        b64_str = b64_str.split(",", 1)[1]
    img_bytes = base64.b64decode(b64_str)
    img_array = np.frombuffer(img_bytes, dtype=np.uint8)
    frame = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
    return frame
