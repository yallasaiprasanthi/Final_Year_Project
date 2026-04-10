import React, { useRef, useCallback, useState } from 'react'
import Webcam from 'react-webcam'
import { useEmotionDetection } from '../hooks/useEmotionDetection'
import { useSession } from '../context/SessionContext'

const VIDEO_CONSTRAINTS = { width: 320, height: 240, facingMode: 'user' }

export default function WebcamCapture() {
  const webcamRef = useRef(null)
  const { isAnalyzing, emotionData, sessionActive } = useSession()
  const { captureNow } = useEmotionDetection(webcamRef)
  const [webcamError, setWebcamError] = useState(false)

  const bbox = emotionData?.bbox

  const statusText = !sessionActive
    ? 'Session not started'
    : isAnalyzing
    ? '🔍 Analyzing...'
    : emotionData?.face_detected
    ? '✅ Emotion Detected'
    : emotionData?.error === 'No face detected'
    ? '⚠️ No Face Found'
    : '📷 Waiting...'

  const statusColor = isAnalyzing
    ? 'text-yellow-400'
    : emotionData?.face_detected
    ? 'text-green-400'
    : 'text-red-400'

  if (webcamError) {
    return (
      <div className="flex flex-col items-center gap-3 p-4 bg-gray-800 rounded-xl">
        <div className="w-full h-48 bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 text-sm">
          📷 Webcam unavailable
        </div>
        <p className="text-xs text-gray-400">No webcam access. Emotion detection disabled.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative rounded-xl overflow-hidden border-2 border-gray-700">
        <Webcam
          ref={webcamRef}
          audio={false}
          screenshotFormat="image/jpeg"
          videoConstraints={VIDEO_CONSTRAINTS}
          className="rounded-xl"
          onUserMediaError={() => setWebcamError(true)}
        />
        {/* Face bounding box overlay */}
        {bbox && (
          <div
            className="absolute border-2 border-green-400 rounded"
            style={{
              left: `${(bbox[0] / 320) * 100}%`,
              top: `${(bbox[1] / 240) * 100}%`,
              width: `${(bbox[2] / 320) * 100}%`,
              height: `${(bbox[3] / 240) * 100}%`,
            }}
          />
        )}
      </div>

      <div className={`text-sm font-medium ${statusColor}`}>{statusText}</div>

      <button
        onClick={captureNow}
        disabled={!sessionActive || isAnalyzing}
        className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg text-sm font-medium transition-colors"
      >
        {isAnalyzing ? 'Analyzing...' : '📸 Capture Now'}
      </button>
    </div>
  )
}
