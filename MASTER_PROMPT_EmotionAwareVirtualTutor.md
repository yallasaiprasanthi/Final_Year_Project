# 🧠 MASTER PROMPT — Emotion-Aware Virtual Tutor (Full Implementation from Scratch)

> **Use this prompt verbatim inside Kiro, Copilot Workspace, or Windsurf to scaffold and implement the entire system from scratch.**

---

## SYSTEM OVERVIEW

You are a senior full-stack AI/ML engineer. Build a complete, production-ready **Emotion-Aware Virtual Tutor** web application from scratch. This system detects a student's real-time facial emotion via webcam, maps it to an emotional state, and dynamically adapts learning content, quizzes, and feedback based on that emotion. Every module must be fully functional, connected, and tested.

---

## TECH STACK (DO NOT DEVIATE)

| Layer | Technology |
|---|---|
| Frontend | React (Vite), TailwindCSS, react-webcam |
| Backend API | Python 3.10+, FastAPI, Uvicorn |
| ML Model | MobileNetV2 (TensorFlow/Keras), Transfer Learning |
| Dataset | FER-2013 (grayscale 48×48, 7 emotion classes) |
| Face Detection | OpenCV (Haar Cascade) |
| State Management | React Context API |
| Communication | REST (Axios) + optional WebSocket for real-time stream |
| Package Manager | pip (backend), npm (frontend) |

---

## PROJECT STRUCTURE

Generate this exact folder and file structure:

```
emotion-tutor/
├── backend/
│   ├── main.py                        # FastAPI app entry point
│   ├── requirements.txt
│   ├── models/
│   │   ├── emotion_model.py           # MobileNetV2 model definition
│   │   ├── train.py                   # Training script on FER-2013
│   │   └── saved_model/               # Saved .h5 or SavedModel weights
│   ├── services/
│   │   ├── emotion_detector.py        # Webcam frame → emotion label
│   │   ├── adaptive_engine.py         # Emotion → learning strategy
│   │   ├── knowledge_base.py          # Learning content + quiz bank
│   │   └── session_memory.py          # Per-session emotional history
│   ├── routers/
│   │   ├── emotion.py                 # POST /detect-emotion
│   │   ├── learning.py                # GET /get-content, GET /get-quiz
│   │   └── session.py                 # POST /start-session, GET /session-history
│   └── utils/
│       ├── preprocessing.py           # Image preprocessing pipeline
│       └── conflict_resolver.py       # Multi-strategy conflict resolution
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── components/
│   │   │   ├── WebcamCapture.jsx      # Live webcam + snapshot button
│   │   │   ├── EmotionDisplay.jsx     # Current emotion badge + confidence
│   │   │   ├── AdaptiveContent.jsx    # Renders AI-adjusted lesson content
│   │   │   ├── QuizPanel.jsx          # Adaptive quiz based on emotion
│   │   │   ├── FeedbackPanel.jsx      # Motivational/corrective feedback
│   │   │   ├── SessionHistory.jsx     # Emotion timeline chart
│   │   │   └── ExplainabilityTrace.jsx # Shows WHY strategy was chosen
│   │   ├── context/
│   │   │   └── SessionContext.jsx     # Global session state
│   │   ├── hooks/
│   │   │   ├── useEmotionDetection.js # Polls backend every N seconds
│   │   │   └── useAdaptiveLearning.js # Fetches content on emotion change
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx          # Main learning view
│   │   │   ├── Login.jsx              # Simple student login
│   │   │   └── Analytics.jsx          # Session analytics page
│   │   └── utils/
│   │       └── api.js                 # Axios base client
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── dataset/
│   └── README.md                      # Instructions to download FER-2013
│
├── docker-compose.yml                 # Optional containerization
└── README.md                          # Full setup and run instructions
```

---

## MODULE 1 — ML MODEL (backend/models/)

### `emotion_model.py`
- Load **MobileNetV2** pretrained on ImageNet (`include_top=False`, `input_shape=(48,48,3)`)
- Add custom classification head:
  - GlobalAveragePooling2D
  - Dense(256, activation='relu')
  - Dropout(0.5)
  - Dense(7, activation='softmax')  ← 7 FER-2013 classes
- Compile with: `optimizer=Adam(lr=0.0001)`, `loss=categorical_crossentropy`, `metrics=[accuracy]`
- Freeze base layers initially, then unfreeze last 20 layers for fine-tuning
- Expose function: `build_model() → tf.keras.Model`

### `train.py`
- Load FER-2013 dataset from `dataset/fer2013.csv` or image folders
- Preprocessing: resize to 48×48, convert grayscale → RGB (duplicate channel), normalize to [0,1]
- Data augmentation: `ImageDataGenerator` with `rotation_range=20`, `horizontal_flip=True`, `zoom_range=0.2`, `width_shift_range=0.1`, `height_shift_range=0.1`
- Use `class_weight` to handle FER-2013 class imbalance
- Split: 80% train, 20% test (stratified)
- Callbacks: `EarlyStopping(patience=10)`, `ModelCheckpoint`, `ReduceLROnPlateau`
- Save model to `models/saved_model/mobilenetv2_fer.h5`
- Log: training accuracy, validation accuracy, confusion matrix, per-class precision/recall

**Target Accuracy: 72–75% on FER-2013 test set**

---

## MODULE 2 — EMOTION DETECTION SERVICE (backend/services/)

### `emotion_detector.py`
- Load saved model once at startup
- `detect_emotion(image_bytes: bytes) → dict`:
  1. Decode base64/bytes → numpy array
  2. Use OpenCV Haar Cascade (`haarcascade_frontalface_default.xml`) to detect face ROI
  3. Crop, convert to grayscale, resize to 48×48, normalize
  4. Convert grayscale → 3-channel RGB by duplicating
  5. Run MobileNetV2 inference
  6. Return: `{ "emotion": str, "confidence": float, "all_probabilities": dict }`
- Inference must complete in **< 50ms per frame**
- Handle: no face detected, multiple faces (use largest), low-light frames

### `preprocessing.py`
- `preprocess_frame(frame) → np.ndarray`:
  - Face detection → crop → grayscale → 48×48 → normalize → expand dims
- `encode_image_to_base64(frame) → str`
- `decode_base64_to_frame(b64_str) → np.ndarray`

---

## MODULE 3 — ADAPTIVE LEARNING ENGINE (backend/services/)

### `knowledge_base.py`
Build a structured knowledge base dictionary with **at minimum 3 subjects** (e.g., Data Structures, Mathematics, Python Programming), each containing:
```python
{
  "subject": {
    "topics": ["Topic A", "Topic B", ...],
    "content": {
      "easy": "Simplified explanation with analogy...",
      "medium": "Standard explanation with examples...",
      "hard": "Advanced explanation with edge cases..."
    },
    "quizzes": {
      "easy": [{"question": "...", "options": [...], "answer": "..."}],
      "medium": [...],
      "hard": [...]
    },
    "examples": ["Example 1...", "Example 2..."],
    "motivational_messages": ["You're doing great!", "Take a deep breath..."]
  }
}
```

### `adaptive_engine.py`
Implement **IF-THEN rule-based strategy mapping**:

```python
EMOTION_STRATEGY_MAP = {
    "confused":   {"difficulty": "easy",   "action": "simplify",    "feedback": "supportive"},
    "frustrated": {"difficulty": "easy",   "action": "encourage",   "feedback": "motivational"},
    "bored":      {"difficulty": "hard",   "action": "challenge",   "feedback": "engaging"},
    "happy":      {"difficulty": "medium", "action": "progress",    "feedback": "positive"},
    "neutral":    {"difficulty": "medium", "action": "continue",    "feedback": "neutral"},
    "sad":        {"difficulty": "easy",   "action": "comfort",     "feedback": "empathetic"},
    "fear":       {"difficulty": "easy",   "action": "reassure",    "feedback": "calming"},
    "surprise":   {"difficulty": "medium", "action": "engage",      "feedback": "curious"},
    "angry":      {"difficulty": "easy",   "action": "de-escalate", "feedback": "calming"}
}
```

- `get_learning_strategy(emotion: str, session_history: list) → dict`:
  - Check session memory for sustained emotion patterns (e.g., confused for 3+ consecutive detections → escalate simplification)
  - Apply conflict resolution: if multiple strategies triggered, select by `Priority > LearningImpact`
  - Return: `{ "strategy": str, "difficulty": str, "action": str, "content": dict, "quiz": list, "feedback": str, "explanation_trace": str }`

- `generate_explanation_trace(emotion, strategy, rules_applied) → str`:
  - Human-readable explanation: "Student appeared confused → Simplified explanation mode activated → Easy-level quiz selected → Encouraging feedback provided"

### `session_memory.py`
- In-memory store per `session_id` (use Python dict with UUID keys)
- Store: `[{ "timestamp", "emotion", "confidence", "strategy_applied", "content_shown" }]`
- `get_session(session_id) → list`
- `update_session(session_id, entry: dict)`
- `get_emotion_trend(session_id, last_n=5) → list` ← for pattern detection
- `clear_session(session_id)`

### `conflict_resolver.py`
- `resolve(strategies: list[dict]) → dict`:
  - Priority order: confused/frustrated > sad/fear > bored/angry > happy/neutral/surprise
  - Tie-break by learning impact score
  - Log resolution decision

---

## MODULE 4 — FASTAPI BACKEND (backend/routers/ + main.py)

### `main.py`
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# Import all routers
app = FastAPI(title="Emotion-Aware Virtual Tutor API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], ...)
```

### `routers/emotion.py`
```
POST /api/detect-emotion
  Body: { "image": "<base64_string>", "session_id": "uuid" }
  Response: { "emotion": str, "confidence": float, "all_probabilities": dict }
```

### `routers/learning.py`
```
POST /api/get-adaptive-content
  Body: { "emotion": str, "session_id": "uuid", "subject": str }
  Response: { "content": str, "difficulty": str, "strategy": str, "explanation_trace": str }

POST /api/get-quiz
  Body: { "emotion": str, "session_id": "uuid", "subject": str }
  Response: { "questions": list, "difficulty": str }

POST /api/submit-quiz
  Body: { "session_id": "uuid", "answers": list, "questions": list }
  Response: { "score": int, "total": int, "feedback": str }
```

### `routers/session.py`
```
POST /api/start-session
  Body: { "student_name": str, "subject": str }
  Response: { "session_id": "uuid" }

GET /api/session-history/{session_id}
  Response: { "history": list, "emotion_summary": dict }

DELETE /api/end-session/{session_id}
```

---

## MODULE 5 — REACT FRONTEND (frontend/src/)

### `components/WebcamCapture.jsx`
- Use `react-webcam` library
- Capture frame every **3 seconds** automatically
- Convert frame to base64 and call `POST /api/detect-emotion`
- Show live webcam feed with face detection overlay (draw bounding box using canvas)
- Show status: "Analyzing...", "Emotion Detected", "No Face Found"
- Add manual "Capture Now" button

### `components/EmotionDisplay.jsx`
- Show current detected emotion as colored badge:
  - 😊 Happy → Green | 😕 Confused → Orange | 😴 Bored → Blue | 😤 Frustrated → Red | 😐 Neutral → Gray | 😨 Fear → Purple | 😢 Sad → Indigo
- Show confidence percentage as progress bar
- Show a small bar chart of all 7 emotion probabilities
- Show last 5 emotions as a mini timeline

### `components/AdaptiveContent.jsx`
- Fetch and render lesson content based on current emotion + selected subject
- Show difficulty badge: Easy / Medium / Hard
- Show animated transition when content changes due to emotion shift
- Include "Show More Examples" button
- Render explanation trace in a collapsible accordion: "Why did the content change?"

### `components/QuizPanel.jsx`
- Show 3–5 multiple choice questions adapted to emotion/difficulty
- Track selected answers
- Submit and show instant feedback per question
- Show score summary with motivational message
- "Next Quiz" button to regenerate based on latest emotion

### `components/FeedbackPanel.jsx`
- Display contextual feedback message based on emotion + quiz performance
- Types: Motivational, Calming, Challenging, Encouraging, Positive
- Animate feedback entry with smooth slide-in

### `components/SessionHistory.jsx`
- Line/area chart (use Recharts) showing emotion over time during session
- X-axis: timestamp, Y-axis: emotion category
- Color-coded points per emotion
- Summary stats: dominant emotion, total duration, strategy changes count

### `components/ExplainabilityTrace.jsx`
- Full log of: timestamp → detected emotion → strategy applied → content shown → quiz difficulty
- Exportable as JSON or plain text
- Expandable per entry

### `pages/Dashboard.jsx`
- Layout: Left panel (webcam + emotion) | Center (content + quiz) | Right (feedback + history)
- Subject selector dropdown (Data Structures / Math / Python)
- Session timer
- "End Session" button

---

## MODULE 6 — REACT STATE & HOOKS

### `context/SessionContext.jsx`
```javascript
// Provides globally:
{
  sessionId, studentName, subject,
  currentEmotion, emotionHistory,
  currentContent, currentQuiz,
  isAnalyzing, sessionActive
}
```

### `hooks/useEmotionDetection.js`
- `setInterval` every 3000ms to capture webcam frame + call `/api/detect-emotion`
- Update `currentEmotion` in context on response
- Stop interval when `sessionActive === false`

### `hooks/useAdaptiveLearning.js`
- `useEffect` triggered when `currentEmotion` changes
- Call `/api/get-adaptive-content` and `/api/get-quiz`
- Update content and quiz in context

---

## MODULE 7 — REQUIREMENTS FILES

### `backend/requirements.txt`
```
fastapi==0.111.0
uvicorn==0.30.1
tensorflow==2.16.1
opencv-python==4.9.0.80
numpy==1.26.4
Pillow==10.3.0
python-multipart==0.0.9
pydantic==2.7.1
scikit-learn==1.4.2
matplotlib==3.9.0
seaborn==0.13.2
```

### `frontend/package.json` dependencies
```json
{
  "react": "^18.x",
  "react-dom": "^18.x",
  "react-webcam": "^7.x",
  "axios": "^1.x",
  "recharts": "^2.x",
  "tailwindcss": "^3.x",
  "@headlessui/react": "^2.x",
  "react-router-dom": "^6.x",
  "uuid": "^9.x"
}
```

---

## MODULE 8 — COMPLETE API CONTRACT

Every API endpoint must:
1. Validate input with Pydantic models
2. Return consistent JSON with `status`, `data`, and `error` fields
3. Handle exceptions with proper HTTP status codes (400, 422, 500)
4. Include request/response logging

---

## MODULE 9 — IMPLEMENTATION REQUIREMENTS

### Performance
- Emotion detection inference: **< 50ms per frame**
- API response time: **< 200ms** for content/quiz endpoints
- Frontend re-render on emotion change: **< 100ms**

### Accuracy Targets
- Overall emotion recognition accuracy: **72–75%** on FER-2013 test set
- Macro precision across 7 classes: **~70%**

### Error Handling
- No webcam access → show placeholder + manual upload fallback
- Model not loaded → clear error message in UI
- Network failure → retry logic (3 attempts) with user notification
- Session timeout → auto-save and restore from local state

### Explainability (Required)
Every adaptive decision MUST produce an explanation trace in the format:
```
"Detected Emotion: Confused (87% confidence) 
 → Rule Applied: CONFUSED → SIMPLIFY 
 → Difficulty Adjusted: Hard → Easy 
 → Content: Simplified explanation with analogy 
 → Quiz: 3 easy questions selected 
 → Feedback: Encouraging message delivered"
```

---

## MODULE 10 — DATASET SETUP INSTRUCTIONS

Generate a `dataset/README.md` with:
1. Download FER-2013 from: https://www.kaggle.com/datasets/msambare/fer2013
2. Place `fer2013.csv` in `dataset/` folder OR extract image folders as `dataset/train/` and `dataset/test/` with subfolders per emotion class
3. Run `python backend/models/train.py` to train and save the model

---

## MODULE 11 — README.md

Generate a complete `README.md` with:
- Project description + architecture diagram (ASCII)
- Setup steps (clone → install → train model → run backend → run frontend)
- API documentation (all endpoints)
- Emotion-strategy mapping table
- Screenshots section placeholder
- Dataset attribution
- Tech stack table
- Future improvements section

---

## MODULE 12 — DOCKER (OPTIONAL BUT INCLUDE)

### `docker-compose.yml`
```yaml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    volumes: ["./backend/models/saved_model:/app/models/saved_model"]
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    depends_on: [backend]
```

---

## EXECUTION ORDER

Implement modules in this exact order:

1. **Project scaffold** — Create all folders and empty files
2. **Dataset setup** — README + preprocessing utility
3. **ML model** — `emotion_model.py` + `train.py` (include dummy inference test)
4. **Emotion detector** — `emotion_detector.py` + `preprocessing.py`
5. **Knowledge base** — Populate with real content for 3 subjects
6. **Adaptive engine** — Full IF-THEN logic + session memory + conflict resolver
7. **FastAPI backend** — All routers + main.py + CORS
8. **React frontend** — Context → hooks → components → pages
9. **Integration test** — End-to-end: webcam → emotion → adaptive content → quiz
10. **README + Docker**

---

## VERIFICATION CHECKLIST

After implementation, verify all of these work:

- [ ] Backend starts with `uvicorn main:app --reload` on port 8000
- [ ] Frontend starts with `npm run dev` on port 3000
- [ ] Webcam captures frame and sends to backend
- [ ] Backend returns valid emotion + confidence
- [ ] Frontend updates emotion display in real-time
- [ ] Content changes when emotion changes
- [ ] Quiz difficulty adjusts per emotion
- [ ] Feedback message is emotion-appropriate
- [ ] Session history chart renders emotion over time
- [ ] Explanation trace shows WHY content changed
- [ ] No face → graceful fallback message
- [ ] Session start/end works correctly
- [ ] All 7 emotions tested with sample images

---

## CONSTRAINTS

- Do NOT use any paid APIs or external AI services
- The ML model must run **locally** on CPU (no GPU required)
- All emotion intelligence must be self-contained (no GPT/Claude calls in the tutor logic)
- Code must be clean, commented, and production-ready
- All components must be mobile-responsive

---

**BEGIN IMPLEMENTATION. Start with the project scaffold, then proceed module by module in the order listed above. Do not skip any module. Ask for clarification only if a fundamental ambiguity exists.**
