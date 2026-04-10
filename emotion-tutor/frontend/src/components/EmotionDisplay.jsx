import React from 'react'
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useSession } from '../context/SessionContext'

const EMOTION_CONFIG = {
  happy:     { emoji: '😊', color: 'bg-green-500',  text: 'text-green-400',  hex: '#22c55e' },
  confused:  { emoji: '😕', color: 'bg-orange-500', text: 'text-orange-400', hex: '#f97316' },
  bored:     { emoji: '😴', color: 'bg-blue-500',   text: 'text-blue-400',   hex: '#3b82f6' },
  frustrated:{ emoji: '😤', color: 'bg-red-500',    text: 'text-red-400',    hex: '#ef4444' },
  neutral:   { emoji: '😐', color: 'bg-gray-500',   text: 'text-gray-400',   hex: '#6b7280' },
  fear:      { emoji: '😨', color: 'bg-purple-500', text: 'text-purple-400', hex: '#a855f7' },
  sad:       { emoji: '😢', color: 'bg-indigo-500', text: 'text-indigo-400', hex: '#6366f1' },
  surprise:  { emoji: '😲', color: 'bg-yellow-500', text: 'text-yellow-400', hex: '#eab308' },
  angry:     { emoji: '😠', color: 'bg-red-700',    text: 'text-red-600',    hex: '#b91c1c' },
  disgust:   { emoji: '🤢', color: 'bg-lime-600',   text: 'text-lime-400',   hex: '#65a30d' },
}

const DEFAULT = { emoji: '❓', color: 'bg-gray-600', text: 'text-gray-400', hex: '#4b5563' }

export default function EmotionDisplay() {
  const { currentEmotion, emotionData, emotionHistory } = useSession()

  const cfg = EMOTION_CONFIG[currentEmotion] || DEFAULT
  const confidence = emotionData?.confidence ?? 0
  const allProbs = emotionData?.all_probabilities ?? {}

  const chartData = Object.entries(allProbs).map(([emotion, prob]) => ({
    emotion: emotion.slice(0, 3),
    value: Math.round(prob * 100),
    hex: (EMOTION_CONFIG[emotion] || DEFAULT).hex,
  }))

  const last5 = emotionHistory.slice(-5)

  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-4">
      {/* Emotion badge */}
      <div className="flex items-center gap-3">
        <span className={`px-3 py-1 rounded-full text-white text-sm font-semibold ${cfg.color}`}>
          {cfg.emoji} {currentEmotion ? currentEmotion.charAt(0).toUpperCase() + currentEmotion.slice(1) : 'Waiting...'}
        </span>
        <span className="text-gray-400 text-sm">{Math.round(confidence * 100)}% confidence</span>
      </div>

      {/* Confidence bar */}
      <div>
        <div className="text-xs text-gray-400 mb-1">Confidence</div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${cfg.color}`}
            style={{ width: `${Math.round(confidence * 100)}%` }}
          />
        </div>
      </div>

      {/* All probabilities bar chart */}
      {chartData.length > 0 && (
        <div>
          <div className="text-xs text-gray-400 mb-1">All Emotions</div>
          <ResponsiveContainer width="100%" height={80}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="emotion" tick={{ fontSize: 10, fill: '#9ca3af' }} />
              <Tooltip
                formatter={(v) => [`${v}%`]}
                contentStyle={{ background: '#1f2937', border: 'none', borderRadius: 8, fontSize: 12 }}
              />
              <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.hex} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Mini timeline */}
      {last5.length > 0 && (
        <div>
          <div className="text-xs text-gray-400 mb-1">Recent</div>
          <div className="flex gap-1">
            {last5.map((e, i) => {
              const c = EMOTION_CONFIG[e.emotion] || DEFAULT
              return (
                <span key={i} title={e.emotion} className={`text-lg`}>{c.emoji}</span>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
