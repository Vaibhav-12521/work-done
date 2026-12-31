import { useEffect, useRef } from 'react'
import Hero from './components/Hero'
import { startSmoothScroll } from './motion'
import useSiteMotion from './useSiteMotion'
import Work from './components/Work'
import CollabPill, { Spark } from './components/Collab'
import { PERSON, SKILLS } from './data'

function Header() {
  return (
    <header className="nav">
      <a className="brand" href="#lit" aria-label="Vaibhav Singh, back to top of work">
        <span className="brand-mark" aria-hidden="true"><Spark size={12} /></span>
        <span>Vaibhav Singh</span>
      </a>
      <nav aria-label="Main">
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
      <CollabPill className="pill-sm" />
    </header>
  )
}

function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="about-grid">
        <div>
          <p className="kicker">About</p>
          <h2 id="about-title">You bring the problem.<br /><em>We</em> ship the product.</h2>
        </div>
        <div className="about-copy">
          <p>
            I am Vaibhav, a full stack developer in Lucknow. I take products from an unwritten brief to release and keep supporting
            them after: e-commerce with payments, content systems, workflow automation and LLM integrations.
          </p>
          <p>
            “US” is you and me. You know your customers and your business. I turn that into data models, APIs and interfaces,
            with tests in CI, code review before merge, and checks across devices before anything ships.
          </p>
        </div>
      </div>

      <dl className="stats">
        <div><dt>5</dt><dd>deployed applications, all live</dd></div>
        <div><dt>2</dt><dd>products in daily business use</dd></div>
        <div><dt>Runner-up</dt><dd>Hack-It-Out, Technex 2025, IIT BHU</dd></div>
        <div><dt>BCA</dt><dd>Shri Ramswaroop Memorial University, 2026</dd></div>
      </dl>

      <div className="about-cols">
        <div className="timeline">
          <h3>Experience</h3>
          <ol>
            <li>
              <span className="tl-when">Apr 2025 to now</span>
              <strong>Full Stack Developer, Freelance</strong>
              <p>Built and run medstocksy.in, built lucknowi.com, and worked with two clients from described problems to shipped features.</p>
            </li>
            <li>
              <span className="tl-when">2024</span>
              <strong>Software Development Intern, CodSoft</strong>
              <p>Delivered four applications to sprint deadlines through prototype, review and demo.</p>
            </li>
          </ol>
        </div>
        <div className="skills">
          <h3>Toolkit</h3>
          {SKILLS.map((s) => (
            <div key={s.group} className="skill-row">
              <span>{s.group}</span>
              <ul className="tags">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <p className="kicker">Contact</p>
      <h2 id="contact-title">Got something worth building?<br /><em>Let’s unlock it together.</em></h2>
      <div className="contact-row">
        <CollabPill className="pill-lg" label="Collab with US" />
        <a className="contact-mail" href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
      </div>
      <ul className="contact-links">
        <li><a href={PERSON.github} target="_blank" rel="noreferrer">GitHub</a></li>
        <li><a href={PERSON.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
        <li><a href={PERSON.cv} target="_blank" rel="noreferrer">Download CV</a></li>
      </ul>
    </section>
  )
}

export default function App() {
  const litRef = useRef(null)
  useEffect(() => startSmoothScroll(), [])
  useSiteMotion(litRef)

  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <Hero targetId="lit" />
      <div id="lit" className="lit" ref={litRef}>
        <Header />
        <main>
          <Work />
          <About />
          <Contact />
        </main>
        <footer className="foot">
          <span>© 2026 Vaibhav Singh</span>
          <span>Built with React, GSAP and Lenis.</span>
        </footer>
      </div>
    </>
  )
}
