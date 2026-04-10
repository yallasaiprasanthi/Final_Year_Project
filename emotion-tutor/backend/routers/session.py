"""
Router: /api/start-session, /api/session-history, /api/end-session
"""
import uuid
import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.session_memory import get_session, clear_session, get_emotion_summary, get_window_stats
from services.knowledge_base import get_subjects, KNOWLEDGE_BASE

logger = logging.getLogger(__name__)
router = APIRouter()

# Active sessions metadata
_active_sessions: dict[str, dict] = {}


class StartSessionRequest(BaseModel):
    student_name: str
    subject: str


@router.post("/start-session")
async def start_session(req: StartSessionRequest):
    session_id = str(uuid.uuid4())
    _active_sessions[session_id] = {
        "student_name": req.student_name,
        "subject": req.subject,
        "session_id": session_id
    }
    logger.info(f"Session started: {session_id} for {req.student_name}")
    return {"status": "success", "session_id": session_id}


@router.get("/session-history/{session_id}")
async def session_history(session_id: str):
    history = get_session(session_id)
    summary = get_emotion_summary(session_id)
    return {
        "status": "success",
        "session_id": session_id,
        "history": history,
        "emotion_summary": summary
    }


@router.delete("/end-session/{session_id}")
async def end_session(session_id: str):
    summary = get_emotion_summary(session_id)
    clear_session(session_id)
    _active_sessions.pop(session_id, None)
    return {"status": "success", "message": "Session ended", "summary": summary}


@router.get("/window-status/{session_id}")
async def window_status(session_id: str, window_minutes: int = 3):
    """Returns the majority emotion and stats for the current time window."""
    stats = get_window_stats(session_id, window_minutes=window_minutes)
    return {"status": "success", **stats}


@router.get("/subjects")
async def list_subjects():
    """Returns all available subjects with their topics."""
    result = {}
    for subj_key, subj_data in KNOWLEDGE_BASE.items():
        result[subj_key] = {
            "label": subj_key.replace("_", " ").title(),
            "topics": subj_data.get("topics", []),
        }
    return {"status": "success", "subjects": result}


@router.post("/save-note")
async def save_note(data: dict):
    """Save a student note for a session."""
    session_id = data.get("session_id")
    note = data.get("note", "")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    if session_id not in _active_sessions:
        _active_sessions[session_id] = {}
    notes = _active_sessions[session_id].get("notes", [])
    notes.append({"text": note, "timestamp": __import__("datetime").datetime.utcnow().isoformat()})
    _active_sessions[session_id]["notes"] = notes
    return {"status": "success", "notes": notes}


@router.get("/notes/{session_id}")
async def get_notes(session_id: str):
    notes = _active_sessions.get(session_id, {}).get("notes", [])
    return {"status": "success", "notes": notes}
