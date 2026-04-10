import React from 'react'
import { useSession } from '../context/SessionContext'

const FEEDBACK_STYLES = {
  supportive:   { bg: 'bg-orange-900/40', border: 'border-orange-500', icon: '🤝', label: 'Supportive' },
  motivational: { bg: 'bg-yellow-900/40', border: 'border-yellow-500', icon: '🚀', label: 'Motivational' },
  engaging:     { bg: 'bg-blue-900/40',   border: 'border-blue-500',   icon: '⚡', label: 'Engaging' },
  positive:     { bg: 'bg-green-900/40',  border: 'border-green-500',  icon: '✨', label: 'Positive' },
  neutral:      { bg: 'bg-gray-800',      border: 'border-gray-600',   icon: '📘', label: 'Neutral' },
  empathetic:   { bg: 'bg-indigo-900/40', border: 'border-indigo-500', icon: '💙', label: 'Empathetic' },
  calming:      { bg: 'bg-purple-900/40', border: 'border-purple-500', icon: '🌿', label: 'Calming' },
  curious:      { bg: 'bg-teal-900/40',   border: 'border-teal-500',   icon: '🔭', label: 'Curious' },
}

export default function FeedbackPanel() {
  const { currentContent } = useSession()

  if (!currentContent) {
    return (
      <div className="bg-gray-800 rounded-xl p-4 text-gray-400 text-sm text-center">
        Feedback will appear based on your emotion.
      </div>
    )
  }

  const feedbackType = currentContent.feedback_type || 'neutral'
  const feedbackMsg = currentContent.feedback || ''
  const motivational = currentContent.motivational_message || ''
  const style = FEEDBACK_STYLES[feedbackType] || FEEDBACK_STYLES.neutral

  return (
    <div className={`rounded-xl p-4 border ${style.bg} ${style.border} flex flex-col gap-3 animate-slide-in`}>
      <div className="flex items-center gap-2">
        <span className="text-xl">{style.icon}</span>
        <span className="text-sm font-semibold text-white">{style.label} Feedback</span>
      </div>
      <p className="text-sm text-gray-200 leading-relaxed">{feedbackMsg}</p>
      {motivational && (
        <p className="text-xs text-gray-400 italic border-t border-gray-700 pt-2">{motivational}</p>
      )}
    </div>
  )
}
