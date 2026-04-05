import { useEffect, useRef } from 'react'
import { useDashboard } from '../state/dashboardContext.js'

export function ToastHost() {
  const { state, dispatch } = useDashboard()
  const timersRef = useRef(new Map())

  useEffect(() => {
    for (const toast of state.toasts) {
      if (timersRef.current.has(toast.id)) continue
      const timeoutId = window.setTimeout(() => {
        dispatch({ type: 'toast/dismiss', id: toast.id })
        timersRef.current.delete(toast.id)
      }, 3500)
      timersRef.current.set(toast.id, timeoutId)
    }

    for (const [id, timeoutId] of timersRef.current.entries()) {
      if (state.toasts.some((t) => t.id === id)) continue
      window.clearTimeout(timeoutId)
      timersRef.current.delete(id)
    }
  }, [state.toasts, dispatch])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timeoutId of timers.values()) {
        window.clearTimeout(timeoutId)
      }
      timers.clear()
    }
  }, [])

  if (!state.toasts.length) return null

  return (
    <div className="toastHost" role="region" aria-label="Notifications">
      {state.toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast${capitalize(t.tone)}`}
          role="status"
          aria-live="polite"
        >
          <div className="toastIcon" aria-hidden="true">
            {iconForTone(t.tone)}
          </div>
          <div className="toastBody">
            <div className="toastTitle">{t.title}</div>
            {t.message ? <div className="toastMsg">{t.message}</div> : null}
          </div>
          <button
            type="button"
            className="toastClose"
            aria-label="Dismiss notification"
            onClick={() => dispatch({ type: 'toast/dismiss', id: t.id })}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}

function capitalize(value) {
  if (!value) return ''
  return `${value[0].toUpperCase()}${value.slice(1)}`
}

function iconForTone(tone) {
  if (tone === 'success') return <IconCheck />
  if (tone === 'danger') return <IconX />
  return <IconInfo />
}

function IconCheck() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
      <path
        d="M16.6 5.6 8.7 13.5 3.6 8.4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconX() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
      <path
        d="M5.6 5.6 14.4 14.4M14.4 5.6 5.6 14.4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconInfo() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
      <path
        d="M10 9v6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M10 6.2h.01"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  )
}
