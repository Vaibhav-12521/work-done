import { useState } from 'react'
import MorphPill from './MorphPill'
import { PERSON } from '../data'

export function Spark({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.5c.5 5.6 4.9 10 10.5 10.5-5.6.5-10 4.9-10.5 10.5C11.5 16.9 7.1 12.5 1.5 12 7.1 11.5 11.5 7.1 12 1.5z" />
    </svg>
  )
}

function CollabBody({ close }) {
  const [name, setName] = useState('')
  const [idea, setIdea] = useState('')
  const [copied, setCopied] = useState(false)

  const send = (event) => {
    event.preventDefault()
    const subject = encodeURIComponent(name ? `Collab with ${name}` : 'Let’s collab')
    const body = encodeURIComponent(`${idea}\n\n${name}`.trim())
    window.location.href = `mailto:${PERSON.email}?subject=${subject}&body=${body}`
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <form className="collab" onSubmit={send}>
      <span className="collab-badge" aria-hidden="true"><Spark size={20} /></span>
      <div className="collab-body">
        <h2>Collab with US</h2>
        <p>Tell me what you are building. It opens an email to me, so nothing is stored anywhere.</p>
        <label>
          <span>Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Priya, Acme Labs" />
        </label>
        <label>
          <span>What should we build?</span>
          <textarea value={idea} onChange={(e) => setIdea(e.target.value)} rows={3} required placeholder="A store, a dashboard, an internal tool…" />
        </label>
      </div>
      <div className="collab-actions">
        <button type="button" className="btn-ghost" onClick={copy}>{copied ? 'Copied' : 'Copy email'}</button>
        <span className="collab-grow" />
        <button type="button" className="btn-ghost" onClick={close}>Cancel</button>
        <button type="submit" className="btn-ink">Write email</button>
      </div>
    </form>
  )
}

export default function CollabPill({ className, label = 'Collab with US' }) {
  return (
    <MorphPill label={label} icon={<Spark size={14} />} className={className} dialogLabel="Collab with US" windowTitle="New message">
      {(close) => <CollabBody close={close} />}
    </MorphPill>
  )
}
