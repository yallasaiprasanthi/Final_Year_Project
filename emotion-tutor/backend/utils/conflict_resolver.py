"""
Conflict resolver for adaptive learning strategies.
When multiple emotion signals are present, resolves to a single strategy.
"""
import logging

logger = logging.getLogger(__name__)

# Priority order (lower index = higher priority)
PRIORITY_ORDER = [
    "confused", "frustrated",   # Highest priority — learning is blocked
    "sad", "fear",               # Emotional distress
    "bored", "angry",            # Engagement issues
    "happy", "neutral", "surprise"  # Positive/baseline states
]

# Learning impact scores (higher = more impactful to address)
LEARNING_IMPACT = {
    "confused": 10,
    "frustrated": 9,
    "sad": 8,
    "fear": 8,
    "bored": 7,
    "angry": 7,
    "surprise": 5,
    "happy": 4,
    "neutral": 3,
}


def resolve(strategies: list[dict]) -> dict:
    """
    Resolve multiple competing strategies into one.
    Args:
        strategies: List of strategy dicts, each with an "emotion" key.
    Returns:
        The winning strategy dict.
    """
    if not strategies:
        return {}
    if len(strategies) == 1:
        return strategies[0]

    def sort_key(s):
        emotion = s.get("emotion", "neutral")
        priority = PRIORITY_ORDER.index(emotion) if emotion in PRIORITY_ORDER else 99
        impact = LEARNING_IMPACT.get(emotion, 0)
        return (priority, -impact)  # lower priority index wins, higher impact breaks ties

    sorted_strategies = sorted(strategies, key=sort_key)
    winner = sorted_strategies[0]

    logger.info(
        f"Conflict resolved: {[s.get('emotion') for s in strategies]} → winner: {winner.get('emotion')}"
    )
    return winner
