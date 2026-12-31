import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger, SplitText } from './motion'

function magnetic(el, strength) {
  const move = (e) => {
    const r = el.getBoundingClientRect()
    const x = (e.clientX - (r.left + r.width / 2)) * strength
    const y = (e.clientY - (r.top + r.height / 2)) * strength
    gsap.to(el, { '--mx': `${x}px`, '--my': `${y}px`, duration: 0.45, ease: 'power3.out', overwrite: 'auto' })
  }
  const leave = () => gsap.to(el, { '--mx': '0px', '--my': '0px', duration: 1, ease: 'elastic.out(1, 0.38)', overwrite: 'auto' })
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerleave', leave)
  return () => {
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerleave', leave)
  }
}

function tilt(card) {
  const max = card.classList.contains('card-featured') ? 3.5 : 6
  let raf = 0
  const move = (e) => {
    const r = card.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      card.style.setProperty('--ry', `${(px * max).toFixed(2)}deg`)
      card.style.setProperty('--rx', `${(-py * max).toFixed(2)}deg`)
      card.style.setProperty('--ix', `${(-px * 14).toFixed(1)}px`)
      card.style.setProperty('--iy', `${(-py * 10).toFixed(1)}px`)
      card.style.setProperty('--gx', `${((px + 0.5) * 100).toFixed(1)}%`)
      card.style.setProperty('--gy', `${((py + 0.5) * 100).toFixed(1)}%`)
    })
  }
  const leave = () => {
    cancelAnimationFrame(raf)
    ;['--rx', '--ry', '--ix', '--iy'].forEach((v) => card.style.removeProperty(v))
  }
  card.addEventListener('pointermove', move)
  card.addEventListener('pointerleave', leave)
  return () => {
    card.removeEventListener('pointermove', move)
    card.removeEventListener('pointerleave', leave)
  }
}

export default function useSiteMotion(scope) {
  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const root = scope.current
      const q = gsap.utils.selector(root)

      gsap.from(q('.nav > *'), {
        y: -18,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: root, start: 'top 55%' },
      })

      q('.section h2').forEach((h) => {
        const byLine = h.closest('.contact')
        SplitText.create(h, {
          type: byLine ? 'lines' : 'lines,words',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(byLine ? self.lines : self.words, {
              yPercent: 115,
              duration: 1.25,
              ease: 'expo.out',
              stagger: byLine ? 0.12 : 0.045,
              scrollTrigger: { trigger: h, start: 'top 86%' },
            }),
        })
      })

      q('.kicker').forEach((k) => {
        gsap.from(k, { opacity: 0, x: -18, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: k, start: 'top 90%' } })
      })

      q('.section-sub, .about-copy p, .contact-row, .contact-links, .foot').forEach((el) => {
        gsap.from(el, { opacity: 0, y: 30, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
      })

      const cards = q('.card')
      gsap.set(cards, { opacity: 0 })
      ScrollTrigger.batch(cards, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { opacity: 0, y: 90, rotateX: 10, transformPerspective: 1100, transformOrigin: '50% 0%' },
            { opacity: 1, y: 0, rotateX: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, clearProps: 'transform,transformPerspective,transformOrigin' },
          )
          gsap.fromTo(
            batch.map((c) => c.querySelector('.cover')),
            { clipPath: 'inset(14% 8% 14% 8% round 14px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.4, ease: 'expo.out', stagger: 0.1, clearProps: 'clipPath' },
          )
          gsap.fromTo(
            batch.map((c) => c.querySelector('.cover img, .cover .art svg')),
            { scale: 1.28 },
            { scale: 1, duration: 1.8, ease: 'expo.out', stagger: 0.1, clearProps: 'scale,transform' },
          )
        },
      })

      q('.stats > div').forEach((cell, i) => {
        const dt = cell.querySelector('dt')
        const end = Number(dt.textContent)
        const tl = gsap.timeline({ scrollTrigger: { trigger: q('.stats')[0], start: 'top 85%' } })
        tl.from(cell, { opacity: 0, y: 26, duration: 1, ease: 'expo.out' }, i * 0.1)
        if (Number.isFinite(end) && end > 0) {
          const counter = { v: 0 }
          tl.to(counter, { v: end, duration: 1.4, ease: 'power3.out', snap: { v: 1 }, onUpdate: () => { dt.textContent = String(counter.v) } }, i * 0.1)
        }
      })

      gsap.from(q('.timeline li'), {
        opacity: 0,
        x: -24,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.14,
        scrollTrigger: { trigger: q('.timeline')[0], start: 'top 85%' },
      })

      q('.skill-row').forEach((row) => {
        gsap.from(row.querySelectorAll('li'), {
          opacity: 0,
          scale: 0.6,
          y: 8,
          duration: 0.7,
          ease: 'back.out(2.2)',
          stagger: 0.03,
          scrollTrigger: { trigger: row, start: 'top 92%' },
        })
      })

      const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      const cleanups = []
      if (fine) {
        q('.pill, .contact-links a, .btn-ink, .btn-line').forEach((el) => cleanups.push(magnetic(el, el.classList.contains('pill-lg') ? 0.3 : 0.22)))
        cards.forEach((c) => cleanups.push(tilt(c)))
      }

      document.fonts?.ready.then(() => ScrollTrigger.refresh())

      return () => cleanups.forEach((fn) => fn())
    })
  }, { scope })
}
