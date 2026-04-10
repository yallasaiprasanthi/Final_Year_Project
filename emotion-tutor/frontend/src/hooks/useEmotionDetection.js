import { useEffect, useRef, useCallback } from 'react'
import { useSession } from '../context/SessionContext'
import api from '../utils/api'

/**
 * Polls backend every 3 seconds with a webcam frame to detect emotion.
 * @param {React.RefObject} webcamRef - ref to react-webcam instance
 */
export function useEmotionDetection(webcamRef) {
  const { sessionId, sessionActive, setIsAnalyzing, updateEmotion, setNetworkError } = useSession()
  const intervalRef = useRef(null)

  const capture = useCallback(async () => {
    if (!webcamRef?.current || !sessionId) return
    const imageSrc = webcamRef.current.getScreenshot()
    if (!imageSrc) return

    setIsAnalyzing(true)
    try {
      const res = await api.post('/detect-emotion', {
        image: imageSrc,
        session_id: sessionId,
      })
      const data = res.data
      if (data.face_detected) {
        updateEmotion(data.emotion, data)
        setNetworkError(null)
      }
    } catch (e) {
      setNetworkError('Network error — retrying...')
    } finally {
      setIsAnalyzing(false)
    }
  }, [webcamRef, sessionId, setIsAnalyzing, updateEmotion, setNetworkError])

  useEffect(() => {
    if (sessionActive && sessionId) {
      intervalRef.current = setInterval(capture, 3000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [sessionActive, sessionId, capture])

  return { captureNow: capture }
}
