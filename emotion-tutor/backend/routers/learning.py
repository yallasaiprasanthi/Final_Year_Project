"""
Router: /api/get-adaptive-content, /api/get-quiz, /api/submit-quiz
"""
import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.adaptive_engine import get_learning_strategy, score_quiz
from services.session_memory import update_session

logger = logging.getLogger(__name__)
router = APIRouter()


class ContentRequest(BaseModel):
    emotion: str
    session_id: str
    subject: str
    topic: str | None = None


class QuizRequest(BaseModel):
    emotion: str
    session_id: str
    subject: str
    topic: str | None = None


class SubmitQuizRequest(BaseModel):
    session_id: str
    answers: list
    questions: list


@router.post("/get-adaptive-content")
async def get_adaptive_content(req: ContentRequest):
    try:
        strategy = get_learning_strategy(req.emotion, req.session_id, req.subject, req.topic)
        update_session(req.session_id, {
            "emotion": req.emotion,
            "strategy_applied": strategy["strategy"],
            "content_shown": strategy["difficulty"],
            "confidence": None
        })
        return {
            "status": "success",
            "content": strategy["content"],
            "difficulty": strategy["difficulty"],
            "strategy": strategy["strategy"],
            "feedback": strategy["feedback"],
            "feedback_type": strategy.get("feedback_type", "neutral"),
            "motivational_message": strategy["motivational_message"],
            "explanation_trace": strategy["explanation_trace"],
            "examples": strategy.get("examples", []),
            "window_stats": strategy.get("window_stats", {}),
            "effective_emotion": strategy.get("effective_emotion", req.emotion),
        }
    except Exception as e:
        logger.error(f"Content error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/get-quiz")
async def get_quiz(req: QuizRequest):
    try:
        strategy = get_learning_strategy(req.emotion, req.session_id, req.subject, req.topic)
        return {
            "status": "success",
            "questions": strategy["quiz"],
            "difficulty": strategy["difficulty"]
        }
    except Exception as e:
        logger.error(f"Quiz error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/submit-quiz")
async def submit_quiz(req: SubmitQuizRequest):
    try:
        result = score_quiz(req.answers, req.questions)
        return {"status": "success", **result}
    except Exception as e:
        logger.error(f"Submit quiz error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
