import React, { useState } from 'react'
import { useSession } from '../context/SessionContext'

export default function ExplainabilityTrace() {
  const { emotionHistory, currentContent } = useSession()
  const [expanded, setExpanded] = useState({})

  const toggle = (i) => setExpanded((prev) => ({ ...prev, [i]: !prev[i] }))

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(emotionHistory, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'session_trace.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportText = () => {
    const lines = emotionHistory.map(
      (e, i) =>
        `[${i + 1}] ${e.timestamp || ''} | Emotion: ${e.emotion} (${Math.round((e.confidence || 0) * 100)}%) | Strategy: ${e.strategy_applied || '—'} | Content: ${e.content_shown || '—'}`
    )
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'session_trace.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold text-sm">🔬 Explainability Trace</h3>
        <div className="flex gap-2">
          <button onClick={exportJSON} className="text-xs text-indigo-400 hover:text-indigo-300 underline">
            Export JSON
          </button>
          <button onClick={exportText} className="text-xs text-indigo-400 hover:text-indigo-300 underline">
            Export TXT
          </button>
        </div>
      </div>

      {/* Current trace */}
      {currentContent?.explanation_trace && (
        <div className="bg-indigo-900/30 border border-indigo-700 rounded-lg p-3 text-xs text-indigo-200 whitespace-pre-line leading-relaxed">
          {currentContent.explanation_trace}
        </div>
      )}

      {/* History log */}
      <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
        {emotionHistory.length === 0 && (
          <p className="text-gray-500 text-xs text-center">No history yet.</p>
        )}
        {[...emotionHistory].reverse().map((e, i) => {
          const idx = emotionHistory.length - 1 - i
          return (
            <div key={idx} className="border border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => toggle(idx)}
                className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-gray-700 flex justify-between"
              >
                <span>
                  #{idx + 1} — <span className="capitalize font-semibold">{e.emotion}</span>{' '}
                  ({Math.round((e.confidence || 0) * 100)}%)
                </span>
                <span>{expanded[idx] ? '▲' : '▼'}</span>
              </button>
              {expanded[idx] && (
                <div className="px-3 py-2 bg-gray-900 text-xs text-gray-400 space-y-0.5">
                  <div>Time: {e.timestamp || '—'}</div>
                  <div>Strategy: {e.strategy_applied || '—'}</div>
                  <div>Content Level: {e.content_shown || '—'}</div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
