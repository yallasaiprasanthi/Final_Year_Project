"""
FastAPI entry point for Emotion-Aware Virtual Tutor API.
Run with: uvicorn main:app --reload --port 8000
"""
import logging
import sys
import os

# Ensure backend root is on path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import emotion, learning, session
from services.emotion_detector import load_model

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s — %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Emotion-Aware Virtual Tutor API",
    description="Real-time facial emotion detection + adaptive learning content delivery",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(emotion.router, prefix="/api", tags=["Emotion Detection"])
app.include_router(learning.router, prefix="/api", tags=["Adaptive Learning"])
app.include_router(session.router, prefix="/api", tags=["Session Management"])


@app.on_event("startup")
async def startup_event():
    """Pre-load the emotion model on startup."""
    logger.info("Loading emotion detection model...")
    load_model()
    logger.info("API ready.")


@app.get("/")
async def root():
    return {"message": "Emotion-Aware Virtual Tutor API", "status": "running", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
