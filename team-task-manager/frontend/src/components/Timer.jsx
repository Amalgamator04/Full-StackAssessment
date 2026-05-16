import { useState, useEffect } from 'react'

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function Timer({ taskId, estimatedMinutes, onStart }) {
  const storageKey = `timer_${taskId}`
  const [remaining, setRemaining] = useState(null)
  const [running, setRunning] = useState(false)
  const [overdue, setOverdue] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      const { endTime } = JSON.parse(saved)
      const left = Math.floor((endTime - Date.now()) / 1000)
      if (left > 0) {
        setRemaining(left)
        setRunning(true)
      } else {
        setRemaining(0)
        setOverdue(true)
        setRunning(false)
        localStorage.removeItem(storageKey)
      }
    }
  }, [storageKey])

  useEffect(() => {
    if (!running || remaining === null) return

    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false)
          setOverdue(true)
          localStorage.removeItem(storageKey)
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [running, storageKey, remaining])

  const handleStart = () => {
    const totalSeconds = estimatedMinutes * 60
    const endTime = Date.now() + totalSeconds * 1000
    localStorage.setItem(storageKey, JSON.stringify({ endTime, totalSeconds }))
    setRemaining(totalSeconds)
    setRunning(true)
    setOverdue(false)
    onStart?.()
  }

  const handleStop = () => {
    localStorage.removeItem(storageKey)
    setRunning(false)
    setRemaining(null)
    setOverdue(false)
  }

  if (overdue) {
    return (
      <div className="timer timer-overdue">
        <div className="timer-content">
          <span className="timer-label">Overdue</span>
          <span className="timer-value">00:00:00</span>
        </div>
        <button type="button" className="btn btn-sm btn-outline" onClick={handleStop}>
          Reset
        </button>
      </div>
    )
  }

  if (running && remaining !== null) {
    return (
      <div className="timer timer-running">
        <div className="timer-content">
          <span className="timer-label">Time remaining</span>
          <span className="timer-value">{formatTime(remaining)}</span>
        </div>
        <button type="button" className="btn btn-sm btn-outline" onClick={handleStop}>
          Stop
        </button>
      </div>
    )
  }

  return (
    <div className="timer">
      <div className="timer-content">
        <span className="timer-label">Ready to start</span>
        <span className="timer-value" style={{ fontSize: '1rem', fontWeight: 500 }}>
          {formatTime(estimatedMinutes * 60)} est.
        </span>
      </div>
      <button type="button" className="btn btn-sm btn-primary" onClick={handleStart}>
        Start Task
      </button>
    </div>
  )
}
