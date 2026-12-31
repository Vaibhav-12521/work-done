import { useCallback, useRef, useState } from 'react'
import MacWindow from './MacWindow'

export default function MorphPill({ label, icon, className = '', dialogLabel, windowTitle, children }) {
  const [origin, setOrigin] = useState(null)
  const pillRef = useRef(null)

  const onOpen = () => setOrigin(pillRef.current.getBoundingClientRect())
  const getOriginEl = useCallback(() => pillRef.current, [])
  const onClosed = useCallback(() => setOrigin(null), [])

  return (
    <>
      <button
        ref={pillRef}
        type="button"
        className={`pill ${origin ? 'is-launched' : ''} ${className}`}
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-expanded={Boolean(origin)}
      >
        <span className="pill-icon" aria-hidden="true">{icon}</span>
        <span>{label}</span>
      </button>
      {origin && (
        <MacWindow
          title={windowTitle || label}
          ariaLabel={dialogLabel || label}
          origin={origin}
          getOriginEl={getOriginEl}
          onClosed={onClosed}
          className="win-collab"
          zoomable={false}
        >
          {children}
        </MacWindow>
      )}
    </>
  )
}
