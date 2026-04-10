"""
In-memory session store with 3-minute window majority emotion detection.
"""
from datetime import datetime, timedelta
from collections import Counter
from typing import Optional
import logging

logger = logging.getLogger(__name__)

_sessions: dict[str, list] = {}
_window_minutes = 3  # configurable window size


def get_session(session_id: str) -> list:
    return _sessions.get(session_id, [])


def update_session(session_id: str, entry: dict):
    if session_id not in _sessions:
        _sessions[session_id] = []
    entry.setdefault("timestamp", datetime.utcnow().isoformat())
    _sessions[session_id].append(entry)


def get_emotion_trend(session_id: str, last_n: int = 5) -> list:
    history = _sessions.get(session_id, [])
    return [e["emotion"] for e in history[-last_n:] if e.get("emotion")]


def get_window_majority_emotion(session_id: str, window_minutes: int = None) -> Optional[str]:
    """
    Returns the majority emotion detected in the last N minutes window.
    This drives content adaptation every 3 minutes.
    """
    window_minutes = window_minutes or _window_minutes
    history = _sessions.get(session_id, [])
    if not history:
        return None

    cutoff = datetime.utcnow() - timedelta(minutes=window_minutes)
    window_entries = []
    for e in history:
        try:
            ts = datetime.fromisoformat(e.get("timestamp", ""))
            if ts >= cutoff and e.get("emotion"):
                window_entries.append(e["emotion"])
        except Exception:
            continue

    if not window_entries:
        return None

    counts = Counter(window_entries)
    return counts.most_common(1)[0][0]


def get_window_stats(session_id: str, window_minutes: int = None) -> dict:
    """Returns stats for the current window."""
    window_minutes = window_minutes or _window_minutes
    history = _sessions.get(session_id, [])
    cutoff = datetime.utcnow() - timedelta(minutes=window_minutes)
    window_entries = []
    for e in history:
        try:
            ts = datetime.fromisoformat(e.get("timestamp", ""))
            if ts >= cutoff and e.get("emotion"):
                window_entries.append(e["emotion"])
        except Exception:
            continue

    if not window_entries:
        return {"window_minutes": window_minutes, "count": 0, "majority": None, "distribution": {}}

    counts = Counter(window_entries)
    majority = counts.most_common(1)[0][0]
    return {
        "window_minutes": window_minutes,
        "count": len(window_entries),
        "majority": majority,
        "distribution": dict(counts),
    }


def clear_session(session_id: str):
    _sessions.pop(session_id, None)


def get_emotion_summary(session_id: str) -> dict:
    history = _sessions.get(session_id, [])
    if not history:
        return {}
    counts = Counter(e["emotion"] for e in history if e.get("emotion"))
    dominant = counts.most_common(1)[0][0] if counts else "—"
    return {
        "dominant_emotion": dominant,
        "emotion_counts": dict(counts),
        "total_detections": len(history),
        "strategy_changes": _count_strategy_changes(history),
    }


def _count_strategy_changes(history: list) -> int:
    if len(history) < 2:
        return 0
    changes = 0
    for i in range(1, len(history)):
        if history[i].get("strategy_applied") != history[i - 1].get("strategy_applied"):
            changes += 1
    return changes
