export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const N = 18
const STEPS = 36
const SPLIT = 0.42
const OPEN_MS = 560
const CLOSE_MS = 500

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const smooth = (t) => t * t * (3 - 2 * t)

function genieFrames(W, T) {
  const down = (T.top + T.bottom) / 2 >= (W.top + W.bottom) / 2
  const f = (y) => (down ? y : -y)
  const w = { left: W.left, right: W.right, top: f(down ? W.top : W.bottom), bottom: f(down ? W.bottom : W.top) }
  const t = { left: T.left, right: T.right, top: f(down ? T.top : T.bottom), bottom: f(down ? T.bottom : T.top) }
  const span = t.bottom - w.top
  if (span < 40 || t.top < w.top) return null

  const H = w.bottom - w.top
  const width = W.right - W.left
  const wc = (W.left + W.right) / 2
  const clip = []
  const win = []

  for (let k = 0; k < STEPS; k++) {
    const p = k / (STEPS - 1)
    const a = ease(clamp01(p / SPLIT))
    const b = ease(clamp01((p - SPLIT) / (1 - SPLIT)))
    const bottom = lerp(w.bottom, t.bottom, a)
    const top = lerp(w.top, t.top, b)
    const bend = (y) => smooth(clamp01((y - w.top) / span)) * a
    const xl = (y) => lerp(w.left, t.left, bend(y))
    const xr = (y) => lerp(w.right, t.right, bend(y))

    const pts = []
    for (let i = 0; i <= N; i++) {
      const y = lerp(top, bottom, i / N)
      pts.push(`${xl(y).toFixed(1)}px ${f(y).toFixed(1)}px`)
    }
    for (let i = N; i >= 0; i--) {
      const y = lerp(top, bottom, i / N)
      pts.push(`${xr(y).toFixed(1)}px ${f(y).toFixed(1)}px`)
    }

    const mid = (top + bottom) / 2
    const sx = lerp(1, (xr(mid) - xl(mid)) / width, 0.75)
    const sy = Math.max(0.002, (bottom - top) / H)
    const tx = (xl(mid) + xr(mid)) / 2 - wc
    const ty = (top - w.top) * (down ? 1 : -1)

    clip.push({ clipPath: `polygon(${pts.join(', ')})` })
    win.push({
      transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
      opacity: p > 0.9 ? 1 - (p - 0.9) / 0.1 : 1,
    })
  }
  return { clip, win, origin: down ? '50% 0' : '50% 100%' }
}

function scaleFrames(W, T) {
  const dx = (T.left + T.right) / 2 - (W.left + W.right) / 2
  const dy = (T.top + T.bottom) / 2 - (W.top + W.bottom) / 2
  const s = Math.max(0.08, Math.min((T.right - T.left) / (W.right - W.left), (T.bottom - T.top) / (W.bottom - W.top)))
  return {
    clip: null,
    win: [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0 },
    ],
    origin: '50% 50%',
  }
}

function parts(dialog) {
  return { clipEl: dialog.querySelector('.mac-clip'), win: dialog.querySelector('.mac-window') }
}

function plan(win, target) {
  const W = win.getBoundingClientRect()
  return genieFrames(W, target) || scaleFrames(W, target)
}

export function genieOpen(dialog, targetRect) {
  if (!dialog.open) dialog.showModal()
  if (prefersReduced() || !targetRect) return
  const { clipEl, win } = parts(dialog)
  dialog.classList.remove('is-closing')
  const fr = plan(win, targetRect)
  const timing = { duration: fr.clip ? OPEN_MS : 420, easing: fr.clip ? 'linear' : 'cubic-bezier(0.22, 1, 0.36, 1)' }
  win.style.transformOrigin = fr.origin
  win.animate([...fr.win].reverse(), timing)
  if (fr.clip) clipEl.animate([...fr.clip].reverse(), timing)
}

export async function genieClose(dialog, targetEl) {
  if (!dialog) return true
  if (prefersReduced() || !targetEl) {
    dialog.close()
    return true
  }
  const { clipEl, win } = parts(dialog)
  win.getAnimations().forEach((a) => a.cancel())
  clipEl.getAnimations().forEach((a) => a.cancel())
  const fr = plan(win, targetEl.getBoundingClientRect())
  const timing = { duration: fr.clip ? CLOSE_MS : 300, easing: fr.clip ? 'linear' : 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
  dialog.classList.add('is-closing')
  win.style.transformOrigin = fr.origin
  const anim = win.animate(fr.win, timing)
  if (fr.clip) clipEl.animate(fr.clip, timing)
  try {
    await anim.finished
  } catch {
    return false
  }
  dialog.close()
  return true
}

export function toggleZoom(win) {
  const first = win.getBoundingClientRect()
  win.classList.toggle('is-zoomed')
  const last = win.getBoundingClientRect()
  if (prefersReduced()) return
  win.style.transformOrigin = '0 0'
  win.animate(
    [
      { transform: `translate(${first.left - last.left}px, ${first.top - last.top}px) scale(${first.width / last.width}, ${first.height / last.height})` },
      { transform: 'translate(0, 0) scale(1, 1)' },
    ],
    { duration: 340, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
  )
}
