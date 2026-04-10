import React from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { useSession } from '../context/SessionContext'

const EMOTION_NUMERIC = {
  happy: 7, surprise: 6, neutral: 5, bored: 4,
  confused: 3, frustrated: 2, angry: 2, sad: 1, fear: 1, disgust: 1
}

export default function SessionHistory() {
  const { emotionHistory } = useSession()

  const chartData = emotionHistory.map((e, i) => ({
    t: i + 1,
    value: EMOTION_NUMERIC[e.emotion] ?? 5,
    emotion: e.emotion,
    confidence: Math.round((e.confidence || 0) * 100),
  }))

  const counts = emotionHistory.reduce((acc, e) => {
    acc[e.emotion] = (acc[e.emotion] || 0) + 1
    return acc
  }, {})
  const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—'

  if (emotionHistory.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-4 text-gray-400 text-sm text-center">
        Emotion history will appear here during your session.
      </div>
    )
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-3">
      <h3 className="text-white font-semibold text-sm">📈 Session History</h3>

      <ResponsiveContainer width="100%" height={120}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="emotionGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#9ca3af' }} />
          <YAxis domain={[0, 8]} hide />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <div className="bg-gray-900 border border-gray-700 rounded p-2 text-xs text-gray-300">
                  <div className="font-semibold capitalize">{d.emotion}</div>
                  <div>{d.confidence}% confidence</div>
                </div>
              )
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#6366f1"
            fill="url(#emotionGrad)"
            strokeWidth={2}
            dot={{ r: 3, fill: '#6366f1' }}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="bg-gray-900 rounded-lg p-2">
          <div className="text-gray-400">Dominant</div>
          <div className="text-white font-semibold capitalize">{dominant}</div>
        </div>
        <div className="bg-gray-900 rounded-lg p-2">
          <div className="text-gray-400">Detections</div>
          <div className="text-white font-semibold">{emotionHistory.length}</div>
        </div>
        <div className="bg-gray-900 rounded-lg p-2">
          <div className="text-gray-400">Emotions</div>
          <div className="text-white font-semibold">{Object.keys(counts).length}</div>
        </div>
      </div>
    </div>
  )
}
