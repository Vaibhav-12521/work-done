import { useCallback, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { genieClose, genieOpen, toggleZoom, watchSnapshots } from '../genie'
import { pauseScroll, resumeScroll } from '../motion'

function Glyph({ d }) {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export default function MacWindow({
  title,
  origin,
  getOriginEl,
  onClosed,
  className = '',
  ariaLabel,
  labelledBy,
  zoomable = true,
  toolbar = null,
  onKeyDown,
  contentRef,
  children,
}) {
  const dialogRef = useRef(null)
  const winRef = useRef(null)
  const clipRef = useRef(null)
  const closing = useRef(false)
  const originRef = useRef(origin)

  useLayoutEffect(() => {
    pauseScroll()
    genieOpen(dialogRef.current, originRef.current)
    const unwatch = watchSnapshots(dialogRef.current)
    return () => {
      unwatch()
      if (!document.querySelector('dialog.mac[open]')) resumeScroll()
    }
  }, [])

  const close = useCallback(async () => {
    if (closing.current) return
    closing.current = true
    if (await genieClose(dialogRef.current, getOriginEl?.())) onClosed()
    else closing.current = false
  }, [getOriginEl, onClosed])

  const zoom = () => {
    if (zoomable) toggleZoom(winRef.current)
  }

  const onBackdrop = (event) => {
    if (event.target === dialogRef.current || event.target === clipRef.current) close()
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      className={`mac ${className}`}
      data-lenis-prevent
      aria-label={labelledBy ? undefined : ariaLabel || title}
      aria-labelledby={labelledBy}
      onCancel={(e) => { if (e.target !== dialogRef.current) return; e.preventDefault(); close() }}
      onClick={onBackdrop}
      onKeyDown={onKeyDown}
    >
      <div className="mac-clip" ref={clipRef}>
        <div className="mac-window" ref={winRef}>
          <div className="mac-titlebar" onDoubleClick={zoom}>
            <div className="mac-lights">
              <button type="button" className="mac-light mac-red" onClick={close} aria-label="Close window"><Glyph d="M1.5 1.5l5 5M6.5 1.5l-5 5" /></button>
              <button type="button" className="mac-light mac-yellow" onClick={close} aria-label="Minimize window"><Glyph d="M1.2 4h5.6" /></button>
              <button type="button" className="mac-light mac-green" onClick={zoom} disabled={!zoomable} aria-label="Zoom window"><Glyph d="M2 6V2.6L5.4 6zM6 2v3.4L2.6 2z" /></button>
            </div>
            <div className="mac-title">{title}</div>
            {toolbar && <div className="mac-toolbar">{toolbar}</div>}
          </div>
          <div className="mac-content" ref={contentRef}>
            {typeof children === 'function' ? children(close) : children}
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
