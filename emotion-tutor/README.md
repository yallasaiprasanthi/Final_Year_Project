# 🧠 Emotion-Aware Virtual Tutor

A production-ready web application that detects a student's real-time facial emotion via webcam and dynamically adapts learning content, quizzes, and feedback based on that emotion.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  WebcamCapture│  │AdaptiveContent│  │  SessionHistory  │  │
│  │  (react-webcam)│  │  + QuizPanel │  │  (Recharts)      │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────┘  │
│         │  base64 frame   │ emotion/content                  │
└─────────┼─────────────────┼──────────────────────────────────┘
          │ POST /api/       │ POST /api/
          ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    FASTAPI BACKEND                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │emotion router│  │learning router│  │ session router   │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────┘  │
│         │                  │                                  │
│  ┌──────▼───────┐  ┌──────▼───────┐  ┌──────────────────┐  │
│  │EmotionDetector│  │AdaptiveEngine│  │  SessionMemory   │  │
│  │(OpenCV+MobileNet)│ │(IF-THEN rules)│  │  (in-memory)     │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────┘  │
│         │                  │                                  │
│  ┌──────▼───────┐  ┌──────▼───────┐                         │
│  │MobileNetV2   │  │KnowledgeBase │                         │
│  │(FER-2013)    │  │(3 subjects)  │                         │
│  └──────────────┘  └──────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer          | Technology                              |
|----------------|-----------------------------------------|
| Frontend       | React 18 (Vite), TailwindCSS, react-webcam |
| Backend API    | Python 3.10+, FastAPI, Uvicorn          |
| ML Model       | MobileNetV2 (TensorFlow/Keras)          |
| Dataset        | FER-2013 (7 emotion classes)            |
| Face Detection | OpenCV Haar Cascade                     |
| State          | React Context API                       |
| Charts         | Recharts                                |

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd emotion-tutor
```

### 2. Backend

```bash
cd backend
pip install -r requirements.txt
```

### 3. Train the model (optional — app works without it)

See `dataset/README.md` to download FER-2013, then:

```bash
python backend/models/train.py
```

### 4. Run the backend

```bash
cd backend
uvicorn main:app --reload --port 8000
```

### 5. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

## API Endpoints

| Method | Endpoint                        | Description                        |
|--------|---------------------------------|------------------------------------|
| POST   | /api/detect-emotion             | Detect emotion from base64 image   |
| POST   | /api/get-adaptive-content       | Get content adapted to emotion     |
| POST   | /api/get-quiz                   | Get quiz adapted to emotion        |
| POST   | /api/submit-quiz                | Score submitted quiz answers       |
| POST   | /api/start-session              | Start a new learning session       |
| GET    | /api/session-history/{id}       | Get session emotion history        |
| DELETE | /api/end-session/{id}           | End and clear session              |

Interactive docs: http://localhost:8000/docs

## Emotion → Strategy Mapping

| Emotion    | Difficulty | Action       | Feedback     |
|------------|------------|--------------|--------------|
| confused   | easy       | simplify     | supportive   |
| frustrated | easy       | encourage    | motivational |
| bored      | hard       | challenge    | engaging     |
| happy      | medium     | progress     | positive     |
| neutral    | medium     | continue     | neutral      |
| sad        | easy       | comfort      | empathetic   |
| fear       | easy       | reassure     | calming      |
| surprise   | medium     | engage       | curious      |
| angry      | easy       | de-escalate  | calming      |

## Docker

```bash
docker-compose up --build
```

Backend: http://localhost:8000 | Frontend: http://localhost:3000

## Screenshots

_Add screenshots here after running the app._

## Dataset Attribution

FER-2013: Goodfellow et al., "Challenges in Representation Learning: A report on three machine learning contests", 2013.
Available at: https://www.kaggle.com/datasets/msambare/fer2013

## Future Improvements

- WebSocket streaming for sub-second emotion updates
- Multi-face classroom mode
- Student progress persistence (PostgreSQL)
- LLM-generated dynamic content per topic
- Mobile app (React Native)
- Teacher dashboard with class-wide analytics
