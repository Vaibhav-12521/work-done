import { domToCanvas } from 'modern-screenshot'

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const N = 18
const STEPS = 36
const SPLIT = 0.42
const OPEN_MS = 560
const CLOSE_MS = 520

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const smooth = (t) => t * t * (3 - 2 * t)

function geometry(W, T) {
  const down = (T.top + T.bottom) / 2 >= (W.top + W.bottom) / 2
  const f = (y) => (down ? y : -y)
  const w = { left: W.left, right: W.right, top: f(down ? W.top : W.bottom), bottom: f(down ? W.bottom : W.top) }
  const t = { left: T.left, right: T.right, top: f(down ? T.top : T.bottom), bottom: f(down ? T.bottom : T.top) }
  const span = t.bottom - w.top
  if (span < 40 || t.top < w.top) return null
  return { down, f, w, t, span }
}

function shapeAt(g, p) {
  const a = ease(clamp01(p / SPLIT))
  const b = ease(clamp01((p - SPLIT) / (1 - SPLIT)))
  const bend = (y) => smooth(clamp01((y - g.w.top) / g.span)) * a
  return {
    a,
    b,
    xl: (y) => lerp(g.w.left, g.t.left, bend(y)),
    xr: (y) => lerp(g.w.right, g.t.right, bend(y)),
    bottom: lerp(g.w.bottom, g.t.bottom, a),
    top: lerp(g.w.top, g.t.top, b),
  }
}

function clipFrames(W, T) {
  const g = geometry(W, T)
  if (!g) return null
  const H = g.w.bottom - g.w.top
  const width = W.right - W.left
  const wc = (W.left + W.right) / 2
  const clip = []
  const win = []
  for (let k = 0; k < STEPS; k++) {
    const p = k / (STEPS - 1)
    const s = shapeAt(g, p)
    const pts = []
    for (let i = 0; i <= N; i++) {
      const y = lerp(s.top, s.bottom, i / N)
      pts.push(`${s.xl(y).toFixed(1)}px ${g.f(y).toFixed(1)}px`)
    }
    for (let i = N; i >= 0; i--) {
      const y = lerp(s.top, s.bottom, i / N)
      pts.push(`${s.xr(y).toFixed(1)}px ${g.f(y).toFixed(1)}px`)
    }
    const mid = (s.top + s.bottom) / 2
    const sx = lerp(1, (s.xr(mid) - s.xl(mid)) / width, 0.75)
    const sy = Math.max(0.002, (s.bottom - s.top) / H)
    const tx = (s.xl(mid) + s.xr(mid)) / 2 - wc
    const ty = (s.top - g.w.top) * (g.down ? 1 : -1)
    clip.push({ clipPath: `polygon(${pts.join(', ')})` })
    win.push({
      transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
      opacity: p > 0.9 ? 1 - (p - 0.9) / 0.1 : 1,
    })
  }
  return { clip, win, origin: g.down ? '50% 0' : '50% 100%' }
}

function scaleFrames(W, T) {
  const dx = (T.left + T.right) / 2 - (W.left + W.right) / 2
  const dy = (T.top + T.bottom) / 2 - (W.top + W.bottom) / 2
  const s = Math.max(0.08, Math.min((T.right - T.left) / (W.right - W.left), (T.bottom - T.top) / (W.bottom - W.top)))
  return {
    clip: null,
    win: [
      { transform: 'translate(0, 0) scale(1)', opacity: 1, filter: 'blur(0px)' },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0, filter: 'blur(2px)' },
    ],
    origin: '50% 50%',
  }
}

function drawGenie(ctx, img, g, p) {
  const s = shapeAt(g, p)
  const stretched = s.bottom - g.w.top
  const slide = s.b * (g.t.bottom - g.w.top)
  const iw = img.width
  const ih = img.height
  const fade = p > 0.88 ? 1 - (p - 0.88) / 0.12 : 1
  ctx.globalAlpha = fade
  const slices = Math.max(60, Math.min(900, Math.ceil(stretched / 1.25)))
  for (let i = 0; i < slices; i++) {
    const u0 = i / slices
    const u1 = (i + 1) / slices
    const y0 = g.w.top + u0 * stretched + slide
    let y1 = g.w.top + u1 * stretched + slide
    if (y0 >= g.t.bottom) break
    let part = 1
    if (y1 > g.t.bottom) {
      part = (g.t.bottom - y0) / (y1 - y0)
      y1 = g.t.bottom
    }
    const yc = (y0 + y1) / 2
    const xl = s.xl(yc)
    const xr = s.xr(yc)
    const h = y1 - y0 + 0.6
    if (g.down) {
      const sy = u0 * ih
      ctx.drawImage(img, 0, sy, iw, (u1 - u0) * ih * part, xl, y0, xr - xl, h)
    } else {
      const sh = (u1 - u0) * ih * part
      const sy = (1 - u0) * ih - sh
      ctx.drawImage(img, 0, sy, iw, sh, xl, -y0 - h, xr - xl, h)
    }
  }
  ctx.globalAlpha = 1
}

function runCanvas(dialog, img, g, { reverse, duration }) {
  return new Promise((resolve) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const canvas = document.createElement('canvas')
    canvas.className = 'genie-canvas'
    canvas.width = Math.round(window.innerWidth * dpr)
    canvas.height = Math.round(window.innerHeight * dpr)
    dialog.appendChild(canvas)
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    const t0 = performance.now()
    const tick = (now) => {
      const raw = clamp01((now - t0) / duration)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawGenie(ctx, img, g, reverse ? 1 - raw : raw)
      if (raw < 1) requestAnimationFrame(tick)
      else resolve(canvas)
    }
    requestAnimationFrame(tick)
  })
}

const shots = new WeakMap()
const byKey = new Map()
const KEEP = 4

const keyOf = (dialog) => `${dialog.className.replace(/\s*is-closing/, '')}|${dialog.querySelector('.mac-title')?.textContent || ''}`

function remember(key, img) {
  byKey.delete(key)
  byKey.set(key, img)
  while (byKey.size > KEEP) byKey.delete(byKey.keys().next().value)
}

function capture(win) {
  const content = win.querySelector('.mac-content')
  const scrollTop = content ? content.scrollTop : 0
  return domToCanvas(win, {
    scale: Math.min(2, window.devicePixelRatio || 1),
    backgroundColor: null,
    filter: (node) => !(node.classList && node.classList.contains('genie-canvas')),
    style: { opacity: '1', transform: 'none', visibility: 'visible' },
    onCloneNode: (clone) => {
      const c = clone.querySelector?.('.mac-content')
      if (c && scrollTop) {
        c.style.overflow = 'hidden'
        const inner = c.firstElementChild
        if (inner) inner.style.transform = `translateY(${-scrollTop}px)`
      }
    },
  }).catch(() => null)
}

export function watchSnapshots(dialog) {
  if (prefersReduced()) return () => {}
  const { win } = parts(dialog)
  const state = { img: null, version: 0, timer: 0, busy: false, dead: false }
  shots.set(dialog, state)

  const shoot = async () => {
    if (state.dead || !dialog.open || dialog.classList.contains('is-closing')) return
    if (state.busy) {
      schedule(300)
      return
    }
    state.busy = true
    const v = state.version
    const W = win.getBoundingClientRect()
    const img = await capture(win)
    state.busy = false
    if (state.dead || !img || v !== state.version) return
    state.img = img
    state.w = W.width
    state.h = W.height
    remember(keyOf(dialog), { img, w: W.width, h: W.height })
  }
  const schedule = (ms) => {
    clearTimeout(state.timer)
    state.timer = setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(shoot, { timeout: 800 })
      else shoot()
    }, ms)
  }
  const stale = () => {
    state.version++
    state.img = null
    schedule(380)
  }

  const content = win.querySelector('.mac-content')
  const mo = new MutationObserver(stale)
  mo.observe(win, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src', 'class', 'value'] })
  const ro = new ResizeObserver(stale)
  ro.observe(win)
  content?.addEventListener('scroll', stale, { passive: true })
  win.addEventListener('input', stale)
  win.addEventListener('load', stale, true)
  schedule(OPEN_MS + 120)

  return () => {
    state.dead = true
    clearTimeout(state.timer)
    mo.disconnect()
    ro.disconnect()
    content?.removeEventListener('scroll', stale)
    win.removeEventListener('input', stale)
    win.removeEventListener('load', stale, true)
    shots.delete(dialog)
  }
}

function parts(dialog) {
  return { clipEl: dialog.querySelector('.mac-clip'), win: dialog.querySelector('.mac-window') }
}

function playCss(win, clipEl, fr, closing) {
  const timing = closing
    ? { duration: fr.clip ? CLOSE_MS : 300, easing: fr.clip ? 'linear' : 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }
    : { duration: fr.clip ? OPEN_MS : 420, easing: fr.clip ? 'linear' : 'cubic-bezier(0.22, 1, 0.36, 1)' }
  win.style.transformOrigin = fr.origin
  const winFrames = closing ? fr.win : [...fr.win].reverse()
  const anim = win.animate(winFrames, timing)
  if (fr.clip) clipEl.animate(closing ? fr.clip : [...fr.clip].reverse(), timing)
  return anim
}

export async function genieOpen(dialog, targetRect) {
  if (!dialog.open) dialog.showModal()
  if (prefersReduced() || !targetRect) return
  const { clipEl, win } = parts(dialog)
  dialog.classList.remove('is-closing')
  const W = win.getBoundingClientRect()
  const g = geometry(W, targetRect)
  if (!g) {
    playCss(win, clipEl, scaleFrames(W, targetRect), false)
    return
  }
  const cached = byKey.get(keyOf(dialog))
  if (!cached || Math.abs(cached.w - W.width) > 1 || Math.abs(cached.h - W.height) > 1) {
    playCss(win, clipEl, clipFrames(W, targetRect), false)
    return
  }
  win.style.opacity = '0'
  const canvas = await runCanvas(dialog, cached.img, g, { reverse: true, duration: OPEN_MS })
  win.style.opacity = ''
  canvas.remove()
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
  dialog.querySelectorAll('.genie-canvas').forEach((c) => c.remove())
  win.style.opacity = ''
  const W = win.getBoundingClientRect()
  const T = targetEl.getBoundingClientRect()
  const g = geometry(W, T)
  const shot = shots.get(dialog)
  dialog.classList.add('is-closing')

  if (g && shot?.img && Math.abs(shot.w - W.width) <= 1 && Math.abs(shot.h - W.height) <= 1) {
    win.style.opacity = '0'
    await runCanvas(dialog, shot.img, g, { reverse: false, duration: CLOSE_MS })
    dialog.close()
    win.style.opacity = ''
    return true
  }

  const anim = playCss(win, clipEl, g ? clipFrames(W, T) : scaleFrames(W, T), true)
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
    { duration: 380, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' },
  )
}
