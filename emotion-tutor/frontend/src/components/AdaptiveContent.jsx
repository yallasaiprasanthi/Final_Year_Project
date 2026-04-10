import React, { useState } from 'react'
import { useSession } from '../context/SessionContext'
import api from '../utils/api'

const DIFFICULTY_COLORS = {
  easy: 'bg-green-600 text-white',
  medium: 'bg-yellow-500 text-black',
  hard: 'bg-red-600 text-white',
}

export default function AdaptiveContent() {
  const { currentContent, sessionId, subject, currentEmotion } = useSession()
  const [showTrace, setShowTrace] = useState(false)
  const [examples, setExamples] = useState([])
  const [loadingExamples, setLoadingExamples] = useState(false)

  const fetchExamples = async () => {
    setLoadingExamples(true)
    try {
      const res = await api.post('/get-adaptive-content', {
        emotion: currentEmotion || 'neutral',
        session_id: sessionId,
        subject,
      })
      setExamples(res.data.examples || [])
    } catch (_) {}
    setLoadingExamples(false)
  }

  if (!currentContent) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 text-gray-400 text-sm text-center">
        Start a session and let the tutor detect your emotion to load content.
      </div>
    )
  }

  const { content, difficulty, strategy, explanation_trace } = currentContent

  return (
    <div className="bg-gray-800 rounded-xl p-5 flex flex-col gap-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-white font-semibold text-lg">📚 Lesson Content</h2>
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${DIFFICULTY_COLORS[difficulty] || 'bg-gray-600 text-white'}`}>
          {difficulty?.toUpperCase()}
        </span>
      </div>

      {strategy && (
        <div className="text-xs text-indigo-400">Strategy: {strategy.replace(/_/g, ' ')}</div>
      )}

      {/* Content */}
      <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">{content}</p>

      {/* Examples */}
      {examples.length > 0 && (
        <div className="bg-gray-900 rounded-lg p-3 text-xs text-gray-300 space-y-1">
          {examples.map((ex, i) => <div key={i}>• {ex}</div>)}
        </div>
      )}

      <button
        onClick={fetchExamples}
        disabled={loadingExamples}
        className="text-sm text-indigo-400 hover:text-indigo-300 underline self-start"
      >
        {loadingExamples ? 'Loading...' : '🔍 Show More Examples'}
      </button>

      {/* Explainability accordion */}
      <div className="border border-gray-700 rounded-lg overflow-hidden">
        <button
          onClick={() => setShowTrace(!showTrace)}
          className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 flex justify-between items-center"
        >
          <span>💡 Why did the content change?</span>
          <span>{showTrace ? '▲' : '▼'}</span>
        </button>
        {showTrace && explanation_trace && (
          <div className="px-4 py-3 bg-gray-900 text-xs text-gray-400 whitespace-pre-line leading-relaxed">
            {explanation_trace}
          </div>
        )}
      </div>
    </div>
  )
}
