import { memo } from 'react'

function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const W = 1600
const H = 1000

function buildNetwork() {
  const r = rng(7)
  const nodes = Array.from({ length: 26 }, () => ({ x: 980 + r() * 560, y: 560 + r() * 400, s: 1.5 + r() * 2.5 }))
  const links = []
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
      .filter((o) => o.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2)
      .forEach((o) => { if (o.j > i) links.push([a, nodes[o.j]]) })
  })
  return { nodes, links }
}

function buildTraces() {
  const r = rng(42)
  const out = []
  for (let k = 0; k < 18; k++) {
    let x = Math.round((60 + r() * 1480) / 20) * 20
    let y = Math.round((40 + r() * 920) / 20) * 20
    const pts = [[x, y]]
    for (let s = 0; s < 4; s++) {
      if (s % 2 === 0) x += Math.round((r() - 0.5) * 16) * 20
      else y += Math.round((r() - 0.5) * 12) * 20
      pts.push([x, y])
    }
    out.push(pts)
  }
  return out
}

const NET = buildNetwork()
const TRACES = buildTraces()

const LABELS = [
  { x: 92, y: 118, t: 'SELECT stock FROM products WHERE slug = $1 FOR UPDATE' },
  { x: 1120, y: 92, t: 'verify(hmac_sha256(raw_body), x-razorpay-signature)' },
  { x: 120, y: 905, t: 'POST /api/checkout  idempotency-key: 7f3c..e1  201' },
  { x: 1010, y: 520, t: 'webhook.delivered  opt_out=false  audit_ttl=90d' },
  { x: 610, y: 958, t: 'ci: vitest run  ✓ all passed' },
  { x: 640, y: 64, t: 'rls: enabled  role=support  scope=orders:read' },
]

const MARKERS = [
  [210, 300], [520, 210], [860, 160], [1410, 300], [300, 640], [760, 820], [1240, 880], [1500, 640], [96, 520],
]

function Blueprint() {
  return (
    <svg className="bp" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="bp-fine" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="var(--bp-line)" strokeWidth="0.5" opacity="0.35" />
        </pattern>
        <pattern id="bp-major" width="100" height="100" patternUnits="userSpaceOnUse">
          <rect width="100" height="100" fill="url(#bp-fine)" />
          <path d="M100 0H0V100" fill="none" stroke="var(--bp-line)" strokeWidth="0.9" opacity="0.6" />
        </pattern>
        <marker id="bp-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 2L8 5L0 8" fill="none" stroke="var(--bp-line)" strokeWidth="1" />
        </marker>
      </defs>

      <rect width={W} height={H} fill="url(#bp-major)" />

      <g fill="none" stroke="var(--bp-line)" strokeWidth="1">
        <g transform="translate(300 420)">
          <circle r="190" opacity="0.8" />
          <circle r="150" strokeDasharray="2 6" opacity="0.7" />
          <circle r="96" opacity="0.55" />
          <circle r="8" />
          {Array.from({ length: 72 }, (_, i) => {
            const a = (i * 5 * Math.PI) / 180
            const len = i % 6 === 0 ? 18 : 8
            return <line key={i} x1={Math.cos(a) * 190} y1={Math.sin(a) * 190} x2={Math.cos(a) * (190 - len)} y2={Math.sin(a) * (190 - len)} opacity="0.8" />
          })}
          <path d="M-230 0H230M0-230V230" strokeDasharray="10 6" opacity="0.6" />
          <path d="M0 0L134 -96" stroke="var(--bp-amber)" />
          <path d="M60 0A60 60 0 0 0 49 -35" stroke="var(--bp-amber)" />
          <text x="66" y="-14" className="bp-t bp-amber">35.6°</text>
          <path d="M-190 230H190" markerStart="url(#bp-arrow)" markerEnd="url(#bp-arrow)" opacity="0.8" />
          <text x="-22" y="222" className="bp-t">Ø 380</text>
        </g>

        <g transform="translate(1180 250)">
          <rect x="-90" y="-90" width="180" height="180" rx="6" />
          <rect x="-62" y="-62" width="124" height="124" rx="3" strokeDasharray="3 4" opacity="0.7" />
          {Array.from({ length: 9 }, (_, i) => {
            const p = -72 + i * 18
            return (
              <g key={i} opacity="0.9">
                <path d={`M${p} -90V-118M${p} 90V118M-90 ${p}H-118M90 ${p}H118`} />
                <circle cx={p} cy="-122" r="2.5" />
                <circle cx={p} cy="122" r="2.5" />
              </g>
            )
          })}
          <text x="-34" y="4" className="bp-t bp-lg">SoC</text>
          <text x="-60" y="-140" className="bp-t">U1  edge-runtime</text>
        </g>

        <g transform="translate(760 560)" opacity="0.85">
          <path d="M0 -120L104 -60L104 60L0 120L-104 60L-104 -60Z" />
          <path d="M0 -120V0M0 0L104 60M0 0L-104 60" strokeDasharray="4 5" opacity="0.7" />
          <path d="M-104 -60L0 0L104 -60" />
          <path d="M0 0V120" />
          <path d="M-60 -95L40 -36L40 74" strokeDasharray="2 4" opacity="0.6" />
          <text x="120" y="-60" className="bp-t">orders</text>
          <text x="120" y="-44" className="bp-t bp-dim">id · status · total</text>
        </g>

        <g opacity="0.9">
          {NET.links.map(([a, b], i) => (
            <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} opacity="0.55" />
          ))}
          {NET.nodes.map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r={n.s} fill="var(--bp-line)" stroke="none" />
          ))}
        </g>

        <g opacity="0.75">
          {TRACES.map((pts, i) => (
            <g key={i}>
              <polyline points={pts.map((p) => p.join(',')).join(' ')} strokeLinejoin="round" />
              <circle cx={pts[0][0]} cy={pts[0][1]} r="3.5" />
              <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill="var(--bp-line)" stroke="none" />
            </g>
          ))}
        </g>

        <g transform="translate(1340 760)" opacity="0.85">
          <path d="M-140 60L-90 -40L-40 60L10 -40L60 60L110 -40L160 60" />
          <path d="M-140 60H160M-90 -40H110" />
          <path d="M-140 92H160" markerStart="url(#bp-arrow)" markerEnd="url(#bp-arrow)" />
          <text x="-14" y="84" className="bp-t">L 3000</text>
        </g>

        <g transform="translate(560 300)" opacity="0.8">
          <path d="M0 0C60 -80 160 -80 220 0S380 80 440 0" stroke="var(--bp-amber)" opacity="0.8" />
          <path d="M0 0H440" strokeDasharray="2 5" />
          {[0, 110, 220, 330, 440].map((x) => <path key={x} d={`M${x} -6V6`} />)}
          <text x="0" y="22" className="bp-t bp-dim">t0</text>
          <text x="424" y="22" className="bp-t bp-dim">t4</text>
        </g>
      </g>

      <g className="bp-markers">
        {MARKERS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M-7 0H7M0 -7V7" stroke="var(--bp-line)" strokeWidth="1" />
            <text x="10" y="-6" className="bp-t bp-dim">{`X ${String(x).padStart(4, '0')}  Y ${String(y).padStart(4, '0')}`}</text>
          </g>
        ))}
      </g>

      <g>
        {LABELS.map((l, i) => (
          <text key={i} x={l.x} y={l.y} className="bp-t bp-code">{l.t}</text>
        ))}
      </g>
    </svg>
  )
}

export default memo(Blueprint)
