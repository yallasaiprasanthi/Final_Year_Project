import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { useSession } from '../context/SessionContext'

const COLORS = ['#6366f1', '#22c55e', '#f97316', '#ef4444', '#3b82f6', '#a855f7', '#eab308']

export default function Analytics() {
  const { emotionHistory } = useSession()
  const navigate = useNavigate()

  const counts = emotionHistory.reduce((acc, e) => {
    acc[e.emotion] = (acc[e.emotion] || 0) + 1
    return acc
  }, {})

  const barData = Object.entries(counts).map(([emotion, count]) => ({ emotion, count }))
  const pieData = barData

  const dominant = barData.sort((a, b) => b.count - a.count)[0]?.emotion || '—'
  const avgConf = emotionHistory.length
    ? Math.round(emotionHistory.reduce((s, e) => s + (e.confidence || 0), 0) / emotionHistory.length * 100)
    : 0

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">📊 Session Analytics</h1>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium"
          >
            New Session
          </button>
        </div>

        {emotionHistory.length === 0 ? (
          <div className="text-gray-400 text-center py-20">No session data available.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Total Detections', value: emotionHistory.length },
                { label: 'Dominant Emotion', value: dominant },
                { label: 'Avg Confidence', value: `${avgConf}%` },
                { label: 'Unique Emotions', value: Object.keys(counts).length },
              ].map((s) => (
                <div key={s.label} className="bg-gray-800 rounded-xl p-4 text-center">
                  <div className="text-gray-400 text-xs mb-1">{s.label}</div>
                  <div className="text-white font-bold text-lg capitalize">{s.value}</div>
                </div>
              ))}
            </div>

            {/* Bar chart */}
            <div className="bg-gray-800 rounded-xl p-4">
              <h3 className="text-sm text-gray-300 mb-3">Emotion Frequency</h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={barData}>
                  <XAxis dataKey="emotion" tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie chart */}
            <div className="bg-gray-800 rounded-xl p-4 md:col-span-2">
              <h3 className="text-sm text-gray-300 mb-3">Emotion Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} dataKey="count" nameKey="emotion" cx="50%" cy="50%" outerRadius={80} label>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
