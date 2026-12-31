function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function Inventory() {
  const r = rng(3)
  return (
    <g>
      {Array.from({ length: 5 }, (_, row) => (
        <g key={row} transform={`translate(40 ${40 + row * 52})`}>
          <path d="M0 40H520" stroke="currentColor" strokeOpacity="0.25" />
          {Array.from({ length: 9 }, (_, i) => {
            const h = 12 + r() * 26
            const hot = r() > 0.86
            return <rect key={i} x={i * 58} y={40 - h} width="40" height={h} rx="3" fill={hot ? 'var(--a)' : 'currentColor'} fillOpacity={hot ? 0.95 : 0.14 + r() * 0.2} />
          })}
        </g>
      ))}
    </g>
  )
}

function Messages() {
  const rows = [
    [60, 70, 240, false], [260, 130, 220, true], [60, 190, 300, false], [300, 250, 180, true], [60, 310, 200, false],
  ]
  return (
    <g>
      <path d="M300 30V340" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 6" />
      {rows.map(([x, y, w, out], i) => (
        <g key={i}>
          <rect x={x} y={y - 22} width={w} height="40" rx="14" fill={out ? 'var(--a)' : 'currentColor'} fillOpacity={out ? 0.9 : 0.1} />
          <rect x={x + 16} y={y - 6} width={w * 0.55} height="6" rx="3" fill={out ? '#fff' : 'currentColor'} fillOpacity={out ? 0.75 : 0.35} />
          {out && <path d={`M${x + w - 40} ${y} l5 5 9 -10 M${x + w - 30} ${y} l5 5 9 -10`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />}
        </g>
      ))}
    </g>
  )
}

function Terrain() {
  const lines = Array.from({ length: 11 }, (_, i) => {
    const r = 30 + i * 22
    const pts = Array.from({ length: 40 }, (_, k) => {
      const a = (k / 40) * Math.PI * 2
      const wob = 1 + Math.sin(a * 3 + i * 0.6) * 0.08 + Math.cos(a * 5 - i) * 0.05
      return `${330 + Math.cos(a) * r * 1.4 * wob},${190 + Math.sin(a) * r * 0.8 * wob}`
    })
    return pts.join(' ')
  })
  return (
    <g>
      {lines.map((p, i) => <polygon key={i} points={p} fill="none" stroke="currentColor" strokeOpacity={0.1 + i * 0.012} />)}
      <polygon points="230,120 420,100 470,220 300,270" fill="var(--a)" fillOpacity="0.16" stroke="var(--a)" strokeWidth="2" strokeDasharray="6 5" />
      <path d="M240 130L410 112M246 150L430 134M252 172L445 158M258 194L455 182M266 216L462 206M276 238L380 236" stroke="var(--a)" strokeOpacity="0.8" />
      <circle cx="380" cy="236" r="7" fill="var(--a)" />
      <circle cx="380" cy="236" r="16" fill="none" stroke="var(--a)" strokeOpacity="0.4" />
    </g>
  )
}

function Chikan() {
  const motifs = []
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 9; x++) {
      const cx = 40 + x * 66 + (y % 2) * 33
      const cy = 40 + y * 60
      motifs.push(
        <g key={`${x}-${y}`} transform={`translate(${cx} ${cy})`}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} rx="4" ry="11" transform={`rotate(${a}) translate(0 -12)`} fill="none" stroke="currentColor" strokeOpacity="0.32" />
          ))}
          <circle r="3" fill="var(--a)" />
        </g>,
      )
    }
  }
  return <g>{motifs}</g>
}

function Notice() {
  const cards = [[70, 60, -4, true], [250, 50, 3, false], [430, 70, -2, false], [120, 210, 2, false], [320, 200, -3, true]]
  return (
    <g>
      {cards.map(([x, y, rot, urgent], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <rect width="150" height="120" rx="4" fill="#fff" stroke="currentColor" strokeOpacity="0.15" />
          <rect x="16" y="20" width="64" height="8" rx="2" fill={urgent ? 'var(--a2)' : 'currentColor'} fillOpacity={urgent ? 1 : 0.5} />
          <rect x="16" y="44" width="118" height="5" rx="2" fill="currentColor" fillOpacity="0.18" />
          <rect x="16" y="58" width="100" height="5" rx="2" fill="currentColor" fillOpacity="0.18" />
          <rect x="16" y="72" width="80" height="5" rx="2" fill="currentColor" fillOpacity="0.18" />
          <circle cx="75" cy="4" r="6" fill={urgent ? 'var(--a2)' : 'currentColor'} />
        </g>
      ))}
    </g>
  )
}

function Wave() {
  const r = rng(11)
  return (
    <g>
      {Array.from({ length: 64 }, (_, i) => {
        const env = Math.sin((i / 63) * Math.PI)
        const h = 8 + env * (40 + r() * 110)
        return <rect key={i} x={24 + i * 9} y={190 - h / 2} width="5" height={h} rx="2.5" fill={i % 7 === 0 ? 'var(--a)' : 'currentColor'} fillOpacity={i % 7 === 0 ? 1 : 0.22 + env * 0.4} />
      })}
    </g>
  )
}

const KINDS = { inventory: Inventory, messages: Messages, terrain: Terrain, chikan: Chikan, notice: Notice, wave: Wave }

export default function Art({ kind, accent, title }) {
  const Kind = KINDS[kind] || Wave
  return (
    <div className="art" style={{ '--a': accent, '--a2': '#e0482c' }}>
      <svg viewBox="0 0 620 380" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Illustration for ${title}`}>
        <Kind />
      </svg>
    </div>
  )
}
