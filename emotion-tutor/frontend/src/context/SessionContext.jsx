import React, { createContext, useContext, useState, useCallback } from 'react'
import api from '../utils/api'

const SessionContext = createContext(null)

export function SessionProvider({ children }) {
  const [sessionId, setSessionId] = useState(null)
  const [studentName, setStudentName] = useState('')
  const [subject, setSubject] = useState('python_programming')
  const [currentEmotion, setCurrentEmotion] = useState(null)
  const [emotionData, setEmotionData] = useState(null) // full detection result
  const [emotionHistory, setEmotionHistory] = useState([])
  const [currentContent, setCurrentContent] = useState(null)
  const [currentQuiz, setCurrentQuiz] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [sessionActive, setSessionActive] = useState(false)
  const [networkError, setNetworkError] = useState(null)

  const startSession = useCallback(async (name, subj) => {
    try {
      const res = await api.post('/start-session', { student_name: name, subject: subj })
      setSessionId(res.data.session_id)
      setStudentName(name)
      setSubject(subj)
      setSessionActive(true)
      setEmotionHistory([])
      setNetworkError(null)
      return res.data.session_id
    } catch (e) {
      setNetworkError('Failed to start session. Is the backend running?')
      throw e
    }
  }, [])

  const endSession = useCallback(async () => {
    if (!sessionId) return
    try {
      await api.delete(`/end-session/${sessionId}`)
    } catch (_) {}
    setSessionActive(false)
    setSessionId(null)
    setCurrentEmotion(null)
    setCurrentContent(null)
    setCurrentQuiz(null)
  }, [sessionId])

  const updateEmotion = useCallback((emotion, data) => {
    setCurrentEmotion(emotion)
    setEmotionData(data)
    setEmotionHistory((prev) => [
      ...prev,
      { emotion, confidence: data?.confidence, timestamp: new Date().toISOString() }
    ])
  }, [])

  return (
    <SessionContext.Provider value={{
      sessionId, studentName, subject, setSubject,
      currentEmotion, emotionData, emotionHistory,
      currentContent, setCurrentContent,
      currentQuiz, setCurrentQuiz,
      isAnalyzing, setIsAnalyzing,
      sessionActive,
      networkError, setNetworkError,
      startSession, endSession, updateEmotion,
    }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used within SessionProvider')
  return ctx
}
