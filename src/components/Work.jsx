import { forwardRef, useCallback, useEffect, useRef, useState } from 'react'
import { PROJECTS } from '../data'
import Art from './Art'
import MacWindow from './MacWindow'

function Cover({ project, eager }) {
  if (project.cover.type === 'image') {
    return (
      <div className="cover">
        <img src={project.cover.src} alt={project.cover.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      </div>
    )
  }
  return <div className="cover"><Art kind={project.cover.art} accent={project.accent} title={project.title} /></div>
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17L17 7M8 7h9v9" />
    </svg>
  )
}

function Chevron({ dir }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  )
}

const Card = forwardRef(function Card({ project, index, onOpen }, ref) {
  return (
    <article
      ref={ref}
      className={`card ${project.featured ? 'card-featured' : ''} ${project.wide ? 'card-wide' : ''}`}
      style={{ '--accent': project.accent }}
    >
      <button type="button" className="card-hit" onClick={() => onOpen(index)} aria-label={`Open ${project.title} case study`} aria-haspopup="dialog" />
      <Cover project={project} eager={project.featured} />
      <div className="card-body">
        <p className="card-meta"><span>{project.category}</span><span>{project.year}</span></p>
        <h3>{project.title}</h3>
        <p className="card-line">{project.line}</p>
        <ul className="tags">
          {project.tags.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
      <span className="card-open" aria-hidden="true"><Arrow /></span>
    </article>
  )
})

function Lightbox({ images, index, origin, getThumb, onIndex, onClose }) {
  const image = images[index]
  const getOriginEl = useCallback(() => getThumb(index), [getThumb, index])
  const step = (n) => onIndex((index + n + images.length) % images.length)

  const onKey = (event) => {
    if (event.key === 'ArrowRight') { event.stopPropagation(); step(1) }
    if (event.key === 'ArrowLeft') { event.stopPropagation(); step(-1) }
  }

  return (
    <MacWindow
      title={image.alt}
      origin={origin}
      getOriginEl={getOriginEl}
      onClosed={onClose}
      className="win-photo"
      onKeyDown={onKey}
      toolbar={
        <>
          <span className="mac-count">{index + 1} / {images.length}</span>
          <button type="button" className="icon-btn icon-btn-sm" onClick={() => step(-1)} aria-label="Previous image"><Chevron dir="left" /></button>
          <button type="button" className="icon-btn icon-btn-sm" onClick={() => step(1)} aria-label="Next image"><Chevron dir="right" /></button>
        </>
      }
    >
      <div className="lb-media"><img src={image.src} alt={image.alt} /></div>
    </MacWindow>
  )
}

function Panel({ index, origin, getCard, onClose, onNav }) {
  const contentRef = useRef(null)
  const thumbRefs = useRef([])
  const [lightbox, setLightbox] = useState(null)
  const project = PROJECTS[index]
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length]
  const next = PROJECTS[(index + 1) % PROJECTS.length]

  useEffect(() => {
    contentRef.current?.scrollTo(0, 0)
    setLightbox(null)
  }, [index])

  const getOriginEl = useCallback(() => {
    const card = getCard(index)
    if (card) {
      const r = card.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) card.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
    return card
  }, [getCard, index])

  const onKey = (event) => {
    if (event.target.closest('input, textarea')) return
    if (event.key === 'ArrowRight') onNav(1)
    if (event.key === 'ArrowLeft') onNav(-1)
  }

  const openImage = (i) => setLightbox({ index: i, origin: thumbRefs.current[i].getBoundingClientRect() })
  const getThumb = useCallback((i) => thumbRefs.current[i], [])
  const closeImage = useCallback(() => setLightbox(null), [])

  return (
    <MacWindow
      title={project.title}
      labelledBy="panel-title"
      origin={origin}
      getOriginEl={getOriginEl}
      onClosed={onClose}
      className="win-case"
      onKeyDown={onKey}
      contentRef={contentRef}
      toolbar={
        <>
          <span className="mac-count">{String(index + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}</span>
          <button type="button" className="icon-btn icon-btn-sm" onClick={() => onNav(-1)} aria-label={`Previous: ${prev.title}`}><Chevron dir="left" /></button>
          <button type="button" className="icon-btn icon-btn-sm" onClick={() => onNav(1)} aria-label={`Next: ${next.title}`}><Chevron dir="right" /></button>
        </>
      }
    >
      <div className="panel-body" key={project.id} style={{ '--accent': project.accent }}>
        <div className="panel-hero"><Cover project={project} eager /></div>
        <div className="panel-copy">
          <p className="card-meta"><span>{project.category}</span><span>{project.year}</span></p>
          <h2 id="panel-title">{project.title}</h2>
          <p className="panel-lede">{project.line}</p>

          <div className="panel-links">
            {project.live && <a className="btn-ink" href={project.live} target="_blank" rel="noreferrer">Visit live site <Arrow /></a>}
            {project.code && <a className="btn-line" href={project.code} target="_blank" rel="noreferrer">View code <Arrow /></a>}
          </div>

          <dl className="panel-facts">
            <div><dt>Role</dt><dd>{project.role}</dd></div>
            <div><dt>Year</dt><dd>{project.year}</dd></div>
          </dl>

          <section className="panel-sec">
            <h3>Overview</h3>
            <p>{project.overview}</p>
          </section>

          {project.impact.length > 0 && (
            <section className="panel-sec">
              <h3>Impact</h3>
              <div className="metrics">
                {project.impact.map((m) => (
                  <div key={m.label} className="metric"><strong>{m.value}</strong><span>{m.label}</span></div>
                ))}
              </div>
            </section>
          )}

          <section className="panel-sec">
            <h3>Engineering</h3>
            <ol className="eng">
              {project.engineering.map((e) => <li key={e}>{e}</li>)}
            </ol>
          </section>

          <section className="panel-sec">
            <h3>Stack</h3>
            <ul className="tags tags-lg">{project.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>

          {project.gallery.length > 0 && (
            <section className="panel-sec">
              <h3>Gallery</h3>
              <div className="gallery">
                {project.gallery.map((g, i) => (
                  <button
                    key={g.src}
                    type="button"
                    className="gallery-item"
                    ref={(el) => { thumbRefs.current[i] = el }}
                    onClick={() => openImage(i)}
                    aria-label={`Open image: ${g.alt}`}
                    aria-haspopup="dialog"
                  >
                    <img src={g.src} alt="" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            </section>
          )}

          <nav className="panel-nav" aria-label="More projects">
            <button type="button" onClick={() => onNav(-1)}><small>Previous</small><span>{prev.title}</span></button>
            <button type="button" onClick={() => onNav(1)}><small>Next</small><span>{next.title}</span></button>
          </nav>
        </div>
      </div>

      {lightbox && (
        <Lightbox
          images={project.gallery}
          index={lightbox.index}
          origin={lightbox.origin}
          getThumb={getThumb}
          onIndex={(i) => setLightbox((lb) => ({ ...lb, index: i }))}
          onClose={closeImage}
        />
      )}
    </MacWindow>
  )
}

export default function Work() {
  const [active, setActive] = useState(null)
  const cardRefs = useRef([])

  const open = useCallback((i) => setActive({ index: i, origin: cardRefs.current[i].getBoundingClientRect() }), [])
  const nav = useCallback((step) => setActive((a) => ({ ...a, index: (a.index + step + PROJECTS.length) % PROJECTS.length })), [])
  const closePanel = useCallback(() => setActive(null), [])
  const getCard = useCallback((i) => cardRefs.current[i], [])

  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="section-head">
        <p className="kicker">Selected work</p>
        <h2 id="work-title">Shipped, live and in use.</h2>
        <p className="section-sub">Five deployed applications, two of them in daily business use. Open any project for the engineering behind it.</p>
      </div>
      <div className="grid">
        {PROJECTS.map((p, i) => (
          <Card
            key={p.id}
            ref={(el) => { cardRefs.current[i] = el }}
            project={p}
            index={i}
            onOpen={open}
          />
        ))}
      </div>
      {active && <Panel index={active.index} origin={active.origin} getCard={getCard} onClose={closePanel} onNav={nav} />}
    </section>
  )
}
