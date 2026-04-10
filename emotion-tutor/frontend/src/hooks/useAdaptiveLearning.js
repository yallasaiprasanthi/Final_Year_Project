import { useEffect } from 'react'
import { useSession } from '../context/SessionContext'
import api from '../utils/api'

/**
 * Fetches adaptive content and quiz whenever the detected emotion changes.
 */
export function useAdaptiveLearning() {
  const {
    currentEmotion, sessionId, subject,
    setCurrentContent, setCurrentQuiz, sessionActive
  } = useSession()

  useEffect(() => {
    if (!currentEmotion || !sessionId || !sessionActive) return

    const fetchContent = async () => {
      try {
        const [contentRes, quizRes] = await Promise.all([
          api.post('/get-adaptive-content', { emotion: currentEmotion, session_id: sessionId, subject }),
          api.post('/get-quiz', { emotion: currentEmotion, session_id: sessionId, subject }),
        ])
        setCurrentContent(contentRes.data)
        setCurrentQuiz(quizRes.data)
      } catch (e) {
        console.error('Failed to fetch adaptive content:', e)
      }
    }

    fetchContent()
  }, [currentEmotion, sessionId, subject, sessionActive, setCurrentContent, setCurrentQuiz])
}
