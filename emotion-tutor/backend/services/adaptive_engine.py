"""
Adaptive learning engine: maps detected emotion to learning strategy.
Implements IF-THEN rules, session pattern detection, and explainability traces.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.knowledge_base import get_content, get_quizzes, get_motivational_message, get_examples
from services.session_memory import get_emotion_trend, get_window_majority_emotion, get_window_stats
from utils.conflict_resolver import resolve
import logging

logger = logging.getLogger(__name__)

EMOTION_STRATEGY_MAP = {
    "confused":   {"difficulty": "easy",   "action": "simplify",    "feedback": "supportive"},
    "frustrated": {"difficulty": "easy",   "action": "encourage",   "feedback": "motivational"},
    "bored":      {"difficulty": "hard",   "action": "challenge",   "feedback": "engaging"},
    "happy":      {"difficulty": "medium", "action": "progress",    "feedback": "positive"},
    "neutral":    {"difficulty": "medium", "action": "continue",    "feedback": "neutral"},
    "sad":        {"difficulty": "easy",   "action": "comfort",     "feedback": "empathetic"},
    "fear":       {"difficulty": "easy",   "action": "reassure",    "feedback": "calming"},
    "surprise":   {"difficulty": "medium", "action": "engage",      "feedback": "curious"},
    "angry":      {"difficulty": "easy",   "action": "de-escalate", "feedback": "calming"},
    # FER-2013 uses "disgust" instead of "confused" — map it
    "disgust":    {"difficulty": "easy",   "action": "simplify",    "feedback": "supportive"},
}

FEEDBACK_MESSAGES = {
    "supportive":   "It's okay to feel confused — that means you're learning something new! Let's break it down step by step.",
    "motivational": "You're doing better than you think! Every challenge you face makes you stronger. Keep going!",
    "engaging":     "You seem ready for a challenge! Let's push your skills to the next level.",
    "positive":     "You're in a great learning state! Let's keep this momentum going.",
    "neutral":      "Steady progress is great progress. Let's continue building on what you know.",
    "empathetic":   "It's okay to have tough moments. Take a breath — we'll work through this together.",
    "calming":      "You're safe here. Learning takes time, and you're doing just fine. Let's take it slow.",
    "curious":      "Your curiosity is your superpower! Let's explore something interesting together.",
}


def get_learning_strategy(emotion: str, session_id: str, subject: str, topic: str = None) -> dict:
    """
    Determine the best learning strategy.
    Uses 3-minute window majority emotion if available, otherwise falls back to current emotion.
    """
    # Use window majority emotion if available (3-min window)
    window_majority = get_window_majority_emotion(session_id, window_minutes=3)
    window_stats = get_window_stats(session_id, window_minutes=3)
    effective_emotion = window_majority if window_majority else emotion

    effective_emotion = effective_emotion.lower()
    if effective_emotion not in EMOTION_STRATEGY_MAP:
        effective_emotion = "neutral"

    base_strategy = EMOTION_STRATEGY_MAP[effective_emotion].copy()
    base_strategy["emotion"] = effective_emotion

    # Pattern detection on recent trend
    trend = get_emotion_trend(session_id, last_n=3)
    rules_applied = [f"Window majority ({window_stats.get('count',0)} detections): {effective_emotion.upper()} → {base_strategy['action'].upper()}"]
    escalated = False

    if len(trend) >= 3 and all(e == effective_emotion for e in trend):
        if effective_emotion == "confused":
            base_strategy["action"] = "simplify_more"
            rules_applied.append("Pattern: Confused 3+ times → Escalated simplification")
            escalated = True
        elif effective_emotion == "frustrated":
            base_strategy["action"] = "encourage_strongly"
            rules_applied.append("Pattern: Frustrated 3+ times → Strong encouragement")
            escalated = True
        elif effective_emotion == "bored":
            base_strategy["difficulty"] = "hard"
            rules_applied.append("Pattern: Bored 3+ times → Maximum challenge")
            escalated = True

    resolved = resolve([base_strategy])
    difficulty = resolved["difficulty"]

    content = get_content(subject, difficulty, topic)
    quiz = get_quizzes(subject, difficulty)
    examples = get_examples(subject)
    feedback_type = resolved["feedback"]
    feedback_msg = FEEDBACK_MESSAGES.get(feedback_type, FEEDBACK_MESSAGES["neutral"])
    motivational = get_motivational_message(subject)
    explanation_trace = generate_explanation_trace(effective_emotion, resolved, rules_applied, difficulty, escalated, window_stats)

    return {
        "strategy": resolved["action"],
        "difficulty": difficulty,
        "action": resolved["action"],
        "feedback_type": feedback_type,
        "content": content,
        "quiz": quiz[:3],
        "examples": examples,
        "feedback": feedback_msg,
        "motivational_message": motivational,
        "explanation_trace": explanation_trace,
        "rules_applied": rules_applied,
        "window_stats": window_stats,
        "effective_emotion": effective_emotion,
    }


def generate_explanation_trace(emotion: str, strategy: dict, rules_applied: list, difficulty: str, escalated: bool, window_stats: dict = None) -> str:
    lines = [
        f"Detected Emotion (Window Majority): {emotion.capitalize()}",
    ]
    if window_stats and window_stats.get("count", 0) > 0:
        dist = window_stats.get("distribution", {})
        dist_str = ", ".join(f"{k}: {v}" for k, v in dist.items())
        lines.append(f"→ 3-Min Window: {window_stats['count']} detections [{dist_str}]")
    lines += [
        f"→ Rule Applied: {emotion.upper()} → {strategy['action'].upper()}",
        f"→ Difficulty Adjusted: {difficulty.capitalize()} level selected",
        f"→ Content: {difficulty.capitalize()} explanation mode activated",
        f"→ Quiz: {difficulty.capitalize()}-level questions selected",
        f"→ Feedback: {strategy['feedback'].capitalize()} message delivered",
    ]
    if escalated:
        lines.append("→ Escalation: Sustained emotion pattern detected — strategy intensified")
    for rule in rules_applied[1:]:
        lines.append(f"→ Additional Rule: {rule}")
    return "\n".join(lines)


def score_quiz(answers: list, questions: list) -> dict:
    """Score submitted quiz answers."""
    if not questions:
        return {"score": 0, "total": 0, "feedback": "No questions to score."}
    correct = 0
    for i, q in enumerate(questions):
        if i < len(answers) and answers[i] == q.get("answer"):
            correct += 1
    total = len(questions)
    pct = correct / total if total > 0 else 0
    if pct >= 0.8:
        feedback = "Excellent work! You've mastered this level. Ready for a harder challenge?"
    elif pct >= 0.6:
        feedback = "Good job! A bit more practice and you'll nail it completely."
    elif pct >= 0.4:
        feedback = "You're getting there! Review the explanations and try again."
    else:
        feedback = "Don't worry — learning takes time. Let's revisit the basics together."
    return {"score": correct, "total": total, "percentage": round(pct * 100), "feedback": feedback}
