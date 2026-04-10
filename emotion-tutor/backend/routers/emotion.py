"""
Router: POST /api/detect-emotion
"""
import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.emotion_detector import detect_emotion
from services.session_memory import update_session

logger = logging.getLogger(__name__)
router = APIRouter()


class EmotionRequest(BaseModel):
    image: str          # base64-encoded image
    session_id: str


class EmotionResponse(BaseModel):
    status: str
    emotion: str
    confidence: float
    all_probabilities: dict
    face_detected: bool
    bbox: list[int] | None = None
    error: str | None = None


@router.post("/detect-emotion", response_model=EmotionResponse)
async def detect_emotion_endpoint(req: EmotionRequest):
    """Detect emotion from a base64-encoded webcam frame."""
    try:
        result = detect_emotion(req.image)

        # Log to session memory
        if result.get("face_detected"):
            update_session(req.session_id, {
                "emotion": result["emotion"],
                "confidence": result["confidence"],
                "strategy_applied": None,
                "content_shown": None
            })

        return EmotionResponse(
            status="success",
            emotion=result.get("emotion", "neutral"),
            confidence=result.get("confidence", 0.0),
            all_probabilities=result.get("all_probabilities", {}),
            face_detected=result.get("face_detected", False),
            bbox=result.get("bbox"),
            error=result.get("error")
        )
    except Exception as e:
        logger.error(f"Emotion detection error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
