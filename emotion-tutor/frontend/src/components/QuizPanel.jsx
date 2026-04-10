import React, { useState } from 'react'
import { useSession } from '../context/SessionContext'
import api from '../utils/api'

export default function QuizPanel() {
  const { currentQuiz, sessionId, subject, currentEmotion, setCurrentQuiz } = useSession()
  const [selected, setSelected] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const questions = currentQuiz?.questions || []
  const difficulty = currentQuiz?.difficulty || 'medium'

  const handleSelect = (qIdx, option) => {
    if (submitted) return
    setSelected((prev) => ({ ...prev, [qIdx]: option }))
  }

  const handleSubmit = async () => {
    if (Object.keys(selected).length === 0) return
    setLoading(true)
    try {
      const answers = questions.map((_, i) => selected[i] || '')
      const res = await api.post('/submit-quiz', {
        session_id: sessionId,
        answers,
        questions,
      })
      setResult(res.data)
      setSubmitted(true)
    } catch (_) {}
    setLoading(false)
  }

  const handleNext = async () => {
    setLoading(true)
    try {
      const res = await api.post('/get-quiz', {
        emotion: currentEmotion || 'neutral',
        session_id: sessionId,
        subject,
      })
      setCurrentQuiz(res.data)
      setSelected({})
      setSubmitted(false)
      setResult(null)
    } catch (_) {}
    setLoading(false)
  }

  if (!currentQuiz || questions.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 text-gray-400 text-sm text-center">
        Quiz will appear once emotion is detected.
      </div>
    )
  }

  return (
    <div className="bg-gray-800 rounded-xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-semibold text-lg">🧩 Quiz</h2>
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${
          difficulty === 'easy' ? 'bg-green-600 text-white' :
          difficulty === 'hard' ? 'bg-red-600 text-white' : 'bg-yellow-500 text-black'
        }`}>{difficulty.toUpperCase()}</span>
      </div>

      {questions.map((q, qi) => (
        <div key={qi} className="bg-gray-900 rounded-lg p-4 flex flex-col gap-2">
          <p className="text-sm text-gray-200 font-medium">{qi + 1}. {q.question}</p>
          <div className="flex flex-col gap-1">
            {q.options.map((opt, oi) => {
              const isSelected = selected[qi] === opt
              const isCorrect = submitted && opt === q.answer
              const isWrong = submitted && isSelected && opt !== q.answer
              return (
                <button
                  key={oi}
                  onClick={() => handleSelect(qi, opt)}
                  className={`text-left text-xs px-3 py-2 rounded-lg border transition-colors
                    ${isCorrect ? 'border-green-500 bg-green-900 text-green-300' :
                      isWrong ? 'border-red-500 bg-red-900 text-red-300' :
                      isSelected ? 'border-indigo-500 bg-indigo-900 text-indigo-200' :
                      'border-gray-700 hover:border-gray-500 text-gray-300'}`}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {result && (
        <div className="bg-gray-900 rounded-lg p-3 text-sm text-center">
          <div className="text-white font-semibold">{result.score}/{result.total} correct ({result.percentage}%)</div>
          <div className="text-gray-400 text-xs mt-1">{result.feedback}</div>
        </div>
      )}

      <div className="flex gap-2">
        {!submitted ? (
          <button
            onClick={handleSubmit}
            disabled={loading || Object.keys(selected).length === 0}
            className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? 'Submitting...' : 'Submit Answers'}
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={loading}
            className="flex-1 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? 'Loading...' : '➡️ Next Quiz'}
          </button>
        )}
      </div>
    </div>
  )
}
