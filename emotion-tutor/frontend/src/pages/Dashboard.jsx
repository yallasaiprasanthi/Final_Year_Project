import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext'
import { useAdaptiveLearning } from '../hooks/useAdaptiveLearning'
import WebcamCapture from '../components/WebcamCapture'
import EmotionDisplay from '../components/EmotionDisplay'
import AdaptiveContent from '../components/AdaptiveContent'
import QuizPanel from '../components/QuizPanel'
import FeedbackPanel from '../components/FeedbackPanel'
import SessionHistory from '../components/SessionHistory'
import ExplainabilityTrace from '../components/ExplainabilityTrace'

const SUBJECTS = [
  { value: 'python_programming', label: 'Python Programming' },
  { value: 'data_structures', label: 'Data Structures' },
  { value: 'mathematics', label: 'Mathematics' },
]

function useTimer(active) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [active])
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export default function Dashboard() {
  const { sessionActive, studentName, subject, setSubject, endSession, networkError } = useSession()
  const navigate = useNavigate()
  const timer = useTimer(sessionActive)

  // Fetch adaptive content whenever emotion changes
  useAdaptiveLearning()

  useEffect(() => {
    if (!sessionActive) navigate('/')
  }, [sessionActive, navigate])

  const handleEnd = async () => {
    await endSession()
    navigate('/analytics')
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Top bar */}
      <header className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xl">🧠</span>
          <span className="font-semibold text-white">Emotion Tutor</span>
          <span className="text-gray-400 text-sm">— {studentName}</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Subject selector */}
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            {SUBJECTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          {/* Timer */}
          <span className="text-gray-400 text-sm font-mono">⏱ {timer}</span>

          {/* End session */}
          <button
            onClick={handleEnd}
            className="px-3 py-1 bg-red-700 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            End Session
          </button>
        </div>
      </header>

      {/* Network error banner */}
      {networkError && (
        <div className="bg-red-900/60 border-b border-red-700 px-4 py-2 text-red-300 text-xs text-center">
          ⚠️ {networkError}
        </div>
      )}

      {/* Main 3-column layout */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 max-w-7xl mx-auto">

        {/* LEFT — Webcam + Emotion */}
        <div className="flex flex-col gap-4">
          <WebcamCapture />
          <EmotionDisplay />
          <ExplainabilityTrace />
        </div>

        {/* CENTER — Content + Quiz */}
        <div className="flex flex-col gap-4">
          <AdaptiveContent />
          <QuizPanel />
        </div>

        {/* RIGHT — Feedback + History */}
        <div className="flex flex-col gap-4">
          <FeedbackPanel />
          <SessionHistory />
        </div>

      </main>
    </div>
  )
}
