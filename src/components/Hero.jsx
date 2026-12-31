import { useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import Blueprint from './Blueprint'
import { gsap, SplitText, scrollToEl } from '../motion'

const CHANNELS = [
  { c: '#ffb547', k: 0.3 },
  { c: '#ff3fa4', k: 0.65 },
  { c: '#8a5bff', k: 1 },
  { c: '#2f6bff', k: 1.35 },
  { c: '#21e3ff', k: 1.7 },
]

const FLARES = [
  { k: -0.55, s: 46, o: 0.5 },
  { k: 0.45, s: 22, o: 0.7 },
  { k: 1.25, s: 70, o: 0.35 },
  { k: 1.7, s: 30, o: 0.5 },
  { k: 2.3, s: 120, o: 0.22 },
]

const CAUSTICS = [
  { d: 0.55, p: -90, c: '#21e3ff' },
  { d: 0.8, p: 60, c: '#8a5bff' },
  { d: 1.05, p: -30, c: '#ff3fa4' },
  { d: 1.3, p: 110, c: '#ffb547' },
  { d: 0.95, p: -160, c: '#2f6bff' },
]

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function Lines({ layer }) {
  return (
    <>
      <span className="pl">Power that You</span>
      <span className="pl">can <em>unlock</em> By</span>
      <span className="pl">collab with <span className={layer ? 'us' : 'us us-glow'}>‘US’</span></span>
    </>
  )
}

export default function Hero({ targetId }) {
  const caveRef = useRef(null)
  const h1Ref = useRef(null)
  const headRef = useRef(null)
  const flareRefs = useRef([])
  const causticRefs = useRef([])

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cave = caveRef.current
      const lines = gsap.utils.toArray(cave.querySelectorAll('.pl'))
      const lineIndex = (el) => Array.prototype.indexOf.call(el.parentNode.children, el)
      const eyebrow = SplitText.create(cave.querySelector('.cave-eyebrow'), { type: 'words,chars' })

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      tl.fromTo('.cave-flash', { opacity: 0, scale: 0.15 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, 0.15)
        .to('.cave-flash', { opacity: 0, scale: 1.8, duration: 1.4, ease: 'power3.out' }, 0.65)
        .from(lines, {
          yPercent: 60,
          scale: 0.96,
          opacity: 0,
          duration: 1.6,
          force3D: true,
          delay: (i, el) => lineIndex(el) * 0.14,
        }, 0.45)
        .from(eyebrow.chars, { opacity: 0, duration: 0.05, stagger: { each: 0.018, from: 'random' }, ease: 'none' }, 0.9)
        .from('.scroll-cue', { opacity: 0, y: 14, duration: 1 }, 1.6)

      let go = 0
      const begin = () => { go = requestAnimationFrame(() => { go = requestAnimationFrame(() => tl.play()) }) }
      const ready = document.fonts ? document.fonts.ready : Promise.resolve()
      const cap = setTimeout(begin, 900)
      ready.then(() => { clearTimeout(cap); begin() })

      gsap.timeline({
        scrollTrigger: { trigger: cave, start: 'top top', end: 'bottom top', scrub: 0.6 },
      })
        .to('.cave-center', { scale: 0.9, yPercent: -14, opacity: 0.15, ease: 'none', force3D: true }, 0)
        .fromTo('.cave-mouth', { opacity: 0, scaleY: 0.25 }, { opacity: 1, scaleY: 1, ease: 'power1.in' }, 0)
        .to('.scroll-cue', { opacity: 0, ease: 'none', duration: 0.3 }, 0)

      return () => {
        clearTimeout(cap)
        cancelAnimationFrame(go)
        eyebrow.revert()
      }
    })
  }, { scope: caveRef })

  useEffect(() => {
    const cave = caveRef.current
    const h1 = h1Ref.current
    const head = headRef.current
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const autopilot = !fine && !reduce

    const st = {
      tx: 0, ty: 0, cx: 0, cy: 0,
      on: 0, engaged: 0, engagedTarget: reduce || !fine ? 0.85 : 0,
      raf: 0, last: performance.now(), start: performance.now(),
      zoneTimer: 0, armed: true, scrollAnim: 0, listening: false, sig: '',
    }
    let hb = { x: 0, y: 0, w: 1, h: 1 }
    let ch = 1

    const measure = () => {
      const c = cave.getBoundingClientRect()
      const h = h1.getBoundingClientRect()
      hb = { x: h.left - c.left, y: h.top - c.top, w: h.width, h: h.height }
      ch = c.height
      cave.style.setProperty('--scx', `${hb.x + hb.w / 2}px`)
      cave.style.setProperty('--scy', `${hb.y + hb.h / 2}px`)
    }
    measure()
    st.tx = st.cx = hb.x + hb.w * (reduce ? 0.32 : 0.5)
    st.ty = st.cy = hb.y + hb.h * (reduce ? 0.35 : 1.25)

    const ro = new ResizeObserver(measure)
    ro.observe(cave)
    ro.observe(h1)

    const stopScroll = () => {
      if (!st.scrollAnim) return
      cancelAnimationFrame(st.scrollAnim)
      st.scrollAnim = 0
      window.removeEventListener('wheel', stopScroll)
      window.removeEventListener('touchstart', stopScroll)
      window.removeEventListener('keydown', stopScroll)
    }

    const descend = () => {
      const target = document.getElementById(targetId)
      if (!target || st.scrollAnim) return
      st.armed = false
      const from = window.scrollY
      const to = target.getBoundingClientRect().top + window.scrollY
      if (reduce) {
        window.scrollTo(0, to)
        return
      }
      if (scrollToEl(target, { duration: 1.4 })) return
      const dur = 1250
      const t0 = performance.now()
      const step = (now) => {
        const p = clamp((now - t0) / dur, 0, 1)
        window.scrollTo(0, from + (to - from) * easeInOut(p))
        if (p < 1) st.scrollAnim = requestAnimationFrame(step)
        else stopScroll()
      }
      window.addEventListener('wheel', stopScroll, { passive: true })
      window.addEventListener('touchstart', stopScroll, { passive: true })
      window.addEventListener('keydown', stopScroll)
      st.scrollAnim = requestAnimationFrame(step)
    }
    cave.descend = descend

    const onMove = (e) => {
      const c = cave.getBoundingClientRect()
      const x = e.clientX - c.left
      const y = e.clientY - c.top
      st.tx = x
      st.ty = y
      st.engagedTarget = 1
      head.style.transform = `translate3d(${x}px, ${y}px, 0)`
      const inside = y >= 0 && y <= c.height
      const inZone = inside && y > c.height * 0.86 && window.scrollY < c.height * 0.08
      if (y < c.height * 0.72) st.armed = true
      cave.dataset.zone = inZone && st.armed ? '1' : '0'
      if (inZone && st.armed) {
        if (!st.zoneTimer) st.zoneTimer = window.setTimeout(() => { st.zoneTimer = 0; descend() }, 220)
      } else if (st.zoneTimer) {
        clearTimeout(st.zoneTimer)
        st.zoneTimer = 0
      }
    }
    const onLeave = (e) => {
      if (!e.relatedTarget) st.engagedTarget = 0
    }

    const write = () => {
      const sf = 1 - smooth(0.04, 0.7, window.scrollY / ch)
      const on = st.engaged * sf
      const hcx = hb.x + hb.w / 2
      const hcy = hb.y + hb.h / 2
      const dx = hcx - st.cx
      const dy = hcy - st.cy
      const len = Math.hypot(dx, dy) || 1
      const ux = dx / len
      const uy = dy / len
      const ddx = Math.max(hb.x - st.cx, 0, st.cx - (hb.x + hb.w))
      const ddy = Math.max(hb.y - st.cy, 0, st.cy - (hb.y + hb.h))
      const prox = 1 - smooth(0, 460, Math.hypot(ddx, ddy))
      const pi = prox * on
      const spread = 6 * clamp(hb.w / 700, 0.3, 1)
      const sig = `${st.cx.toFixed(1)}|${st.cy.toFixed(1)}|${on.toFixed(3)}`
      if (sig === st.sig) return
      st.sig = sig

      const cs = cave.style
      cs.setProperty('--tx', `${st.cx}px`)
      cs.setProperty('--ty', `${st.cy}px`)
      cs.setProperty('--ton', on.toFixed(3))
      cs.setProperty('--pi', pi.toFixed(3))
      cs.setProperty('--sa', `${Math.atan2(dy, dx)}rad`)
      cs.setProperty('--bscale', (len / 1000).toFixed(4))
      cave.dataset.cursor = sf < 0.55 || !fine ? 'default' : 'torch'

      const hs = h1.style
      hs.setProperty('--hx', `${st.cx - hb.x}px`)
      hs.setProperty('--hy', `${st.cy - hb.y}px`)
      hs.setProperty('--px', `${(ux * spread * pi).toFixed(2)}px`)
      hs.setProperty('--py', `${(uy * spread * pi).toFixed(2)}px`)

      FLARES.forEach((f, i) => {
        const el = flareRefs.current[i]
        if (!el) return
        el.style.transform = `translate3d(${hcx + dx * f.k - f.s / 2}px, ${hcy + dy * f.k - f.s / 2}px, 0)`
        el.style.opacity = (pi * f.o).toFixed(3)
      })
      CAUSTICS.forEach((c, i) => {
        const el = causticRefs.current[i]
        if (!el) return
        const dist = Math.max(len, 260) * c.d
        el.style.transform = `translate3d(${hcx + ux * dist - uy * c.p - 140}px, ${hcy + uy * dist + ux * c.p - 140}px, 0)`
        el.style.opacity = (pi * 0.5).toFixed(3)
      })
    }

    const frame = (now) => {
      const dt = Math.min(64, now - st.last)
      st.last = now
      if (autopilot) {
        const t = (now - st.start) / 1000
        st.tx = hb.x + hb.w * (0.5 + Math.sin(t * 0.32) * 0.46)
        st.ty = hb.y + hb.h * (0.5 + Math.sin(t * 0.57 + 1.2) * 0.6)
      }
      const k = 1 - Math.exp(-dt / 75)
      st.cx += (st.tx - st.cx) * k
      st.cy += (st.ty - st.cy) * k
      st.engaged += (st.engagedTarget - st.engaged) * (1 - Math.exp(-dt / 320))
      write()
      st.raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (st.listening) return
      st.listening = true
      cave.dataset.torch = 'on'
      if (fine) {
        window.addEventListener('pointermove', onMove, { passive: true })
        document.addEventListener('mouseout', onLeave)
      }
      st.last = performance.now()
      if (reduce) {
        st.engaged = st.engagedTarget
        st.sig = ''
        write()
        window.addEventListener('scroll', write, { passive: true })
      } else {
        st.raf = requestAnimationFrame(frame)
      }
    }
    const stop = () => {
      if (!st.listening) return
      st.listening = false
      cave.dataset.torch = 'off'
      cancelAnimationFrame(st.raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseout', onLeave)
      window.removeEventListener('scroll', write)
      if (st.zoneTimer) clearTimeout(st.zoneTimer)
      st.zoneTimer = 0
    }

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0, rootMargin: '-2px 0px 0px 0px' })
    io.observe(cave)

    return () => {
      io.disconnect()
      ro.disconnect()
      stop()
      stopScroll()
    }
  }, [targetId])

  return (
    <section className="cave" ref={caveRef} data-torch="on" data-cursor="torch" aria-label="Introduction">
      <div className="cave-bp"><Blueprint /></div>
      <div className="cave-ambient" aria-hidden="true" />
      <div className="beam" aria-hidden="true" />
      <div className="spectrum" aria-hidden="true" />
      {CAUSTICS.map((c, i) => (
        <span key={i} className="caustic" style={{ '--c': c.c }} ref={(el) => { causticRefs.current[i] = el }} aria-hidden="true" />
      ))}
      <div className="glow" aria-hidden="true" />
      <div className="glow-core" aria-hidden="true" />

      <div className="cave-center">
        <p className="cave-eyebrow">Vaibhav Singh <i /> Full stack developer <i /> Lucknow, India</p>
        <h1 className="prism" ref={h1Ref}>
          <span className="prism-layer prism-base"><Lines /></span>
          <span className="prism-layer prism-shimmer" aria-hidden="true"><Lines layer /></span>
          <span className="prism-layer prism-edge" aria-hidden="true"><Lines layer /></span>
          <span className="prism-layer prism-lit" aria-hidden="true"><Lines layer /></span>
          {CHANNELS.map((c) => (
            <span key={c.c} className="prism-layer prism-ch" style={{ '--c': c.c, '--k': c.k }} aria-hidden="true"><Lines layer /></span>
          ))}
        </h1>
      </div>

      <div className="streak" aria-hidden="true" />
      {FLARES.map((f, i) => (
        <span key={i} className={`flare flare-${i}`} style={{ width: f.s, height: f.s }} ref={(el) => { flareRefs.current[i] = el }} aria-hidden="true" />
      ))}
      <div className="cave-flash" aria-hidden="true" />
      <div className="cave-mouth" aria-hidden="true" />
      <div className="cave-grain" aria-hidden="true" />

      <button type="button" className="scroll-cue" onClick={() => caveRef.current?.descend?.()}>
        <span>Scroll down</span>
        <i aria-hidden="true" />
      </button>
      <span className="torch-head" ref={headRef} aria-hidden="true" />
    </section>
  )
}
