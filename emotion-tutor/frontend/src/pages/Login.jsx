import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext'

const SUBJECTS = [
  { value: 'python_programming', label: 'Python Programming' },
  { value: 'data_structures', label: 'Data Structures' },
  { value: 'mathematics', label: 'Mathematics' },
]

export default function Login() {
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('python_programming')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { startSession } = useSession()
  const navigate = useNavigate()

  const handleStart = async (e) => {
    e.preventDefault()
    if (!name.trim()) { setError('Please enter your name.'); return }
    setLoading(true)
    setError('')
    try {
      await startSession(name.trim(), subject)
      navigate('/dashboard')
    } catch {
      setError('Could not connect to backend. Make sure it is running on port 8000.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🧠</div>
          <h1 className="text-2xl font-bold text-white">Emotion-Aware Tutor</h1>
          <p className="text-gray-400 text-sm mt-1">Adaptive learning powered by facial emotion detection</p>
        </div>

        <form onSubmit={handleStart} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
            >
              {SUBJECTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
          >
            {loading ? 'Starting...' : '🚀 Start Learning'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-500 mt-6">
          Allow webcam access when prompted for emotion detection.
        </p>
      </div>
    </div>
  )
}
