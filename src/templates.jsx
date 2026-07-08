import { useRef, useEffect } from 'react'
import KonpoLogo, { KonpoSymbol } from './KonpoLogo.jsx'
import { KonpoMark } from './brainData.jsx'
import deviceMd from '../konpo-brain/graphic-device.md?raw'
import voiceMd from '../konpo-brain/voice.md?raw'
import { parseBlocks } from './voiceBlocks.js'
import { MOTION, REDUCED } from './motion.js'

// Template registry — each template declares its editable slots and renders
// against post tokens only (--post-bg/--post-text/--post-accent/--post-muted).
// All geometry is in cqi so one component renders at any resolution:
// canvas, rail thumbnail, and 2× export are the same markup.

function AccentText({ text, accentIndex, onPickWord }) {
  const words = text.split(/(\s+)/)
  let w = -1
  return words.map((part, i) => {
    if (/^\s+$/.test(part)) return part
    w += 1
    const idx = w
    const isAccent = idx === accentIndex
    return (
      <span
        key={i}
        className={'word' + (isAccent ? ' word--accent' : '')}
        onClick={onPickWord ? () => onPickWord(idx) : undefined}
      >
        {part}
      </span>
    )
  })
}

function Footer({ ink }) {
  // LOG-05: the footer slot renders the full lockup only — no URL text.
  // LOG-01: ink comes from --post-logo-ink, never the surface text color.
  // `ink` override: knockout color when artwork in logo ink sits behind it.
  return (
    <div className="post-footer" style={ink ? { color: ink } : undefined}>
      <KonpoLogo height="3.6cqi" />
    </div>
  )
}

// Mirrors konpo-brain/colors.md → @block colors.gradients (COL-G1, proposed).
// Stops are palette values only — new hexes require a colors.md edit first.
export const GRADIENTS = {
  dawn:  { top: '#F2F0F8', bottom: '#D8C8FF' },  // bg/main → lavender
  noon:  { top: '#D8C8FF', bottom: '#9680FF' },  // lavender → periwinkle
  dusk:  { top: '#9680FF', bottom: '#1E003C' },  // periwinkle → deep-violet
  night: { top: '#1E003C', bottom: '#090909' },  // deep-violet → bg/canvas-dark
}

function SkyField({ g, horizon }) {
  return (
    <div
      className="post-layout post-layout--sky"
      style={{ '--g-top': g.top, '--g-bottom': g.bottom, '--sky-horizon': `${horizon ?? 50}%` }}
    >
      <Footer />
    </div>
  )
}

// Mirrors konpo-brain/colors.md → @block colors.shape-ramp (COL-G2, proposed).
// White → accent → black, interpolated in RGB so the channel ratio of
// periwinkle holds and the dark half stays purple — an HSL lightness walk
// at hue 250 collapses red faster than blue and jumps electric blue.
const ACCENT_RGB = [150, 128, 255] // #9680FF
function stackColor(frac) {
  // frac 0 = outermost (full black), 0.5 = exact accent, 1 = innermost (full white)
  const c = frac <= 0.5
    ? ACCENT_RGB.map((v) => v * (frac / 0.5))                          // black → accent
    : ACCENT_RGB.map((v) => v + (255 - v) * ((frac - 0.5) / 0.5))     // accent → white
  return `rgb(${c.map(Math.round).join(', ')})`
}

// Shape variants — same ramp, same layer/step logic, different geometry.
// Layer 0 is always the full-canvas field (black end of the ramp).
function StackShapes({ shape = 'corner', layers, step }) {
  const n = Math.max(2, layers ?? 9)
  const s = step ?? 3
  return (
    <div className="post-layout post-layout--stack">
      {Array.from({ length: n }, (_, j) => {
        const background = stackColor(j / (n - 1))
        let geo
        if (j === 0) {
          geo = { inset: 0 }
        } else if (shape === 'corner') {
          geo = { top: `${j * s}cqi`, left: `${j * s}cqi`, right: '-8cqi', bottom: '-8cqi' }
        } else {
          const w = Math.max(6, (shape === 'pill' ? 100 : 96) - j * 2 * s)
          const h = shape === 'pill' ? w * 0.5 : w
          geo = {
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: `${w}cqi`,
            height: `${h}cqi`,
            borderRadius: shape === 'rings' ? '50%' : shape === 'pill' ? '999px' : '0 50% 50% 50%',
          }
        }
        return <div key={j} className="stack-layer" style={{ background, ...geo }} />
      })}
      <Footer />
    </div>
  )
}

/* shape picker icons — 16px, currentColor */
const SHAPE_ICONS = {
  corner: (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M2 2 H14 V14" opacity="0.45" /><path d="M5.5 5.5 H14 V14" />
    </svg>
  ),
  rings: (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="8" cy="8" r="6" opacity="0.45" /><circle cx="8" cy="8" r="2.8" />
    </svg>
  ),
  petal: (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M2.5 2.5 H8 C11 2.5 13.5 5 13.5 8 C13.5 11 11 13.5 8 13.5 C5 13.5 2.5 11 2.5 8 Z" />
    </svg>
  ),
  pill: (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="2" y="4.75" width="12" height="6.5" rx="3.25" />
    </svg>
  ),
}

// Centered shapes sit on the black field — footer flips to on-dark ink.
const STACK_SHAPES = [
  { id: 'corner', label: 'Corner', icon: SHAPE_ICONS.corner, surface: 'sky-light' },
  { id: 'rings', label: 'Rings', icon: SHAPE_ICONS.rings, surface: 'sky-dark' },
  { id: 'petal', label: 'Petal', icon: SHAPE_ICONS.petal, surface: 'sky-dark' },
  { id: 'pill', label: 'Pill', icon: SHAPE_ICONS.pill, surface: 'sky-dark' },
]

// Symbol poster — the mark tiled in staggered columns, full bleed above a
// footer strip. Reference: KonpoOS Figma 45:21353 (an amp poster — its black
// ink is amp's; ours resolves through --post-logo-ink per LOG-01).
// keep in sync with .poster-field bottom in app.css
const POSTER_FIELD_RESERVE = 17.8

function SymbolPoster({ cols, stagger, format }) {
  const C = Math.max(3, cols ?? 5)
  const pitchX = 100 / C
  // the mark is four separate forms — keep inter-mark air well above the
  // intra-mark gaps or the tiling collapses into an anonymous dot field
  const size = pitchX * 0.62
  const pitchY = pitchX * 1.05
  // field height in cqi for the current canvas; marks bleed at top and sides,
  // but a mark that would cross the bottom clip line is dropped entirely —
  // the logo is never cut off against the footer strip
  const fieldH = 100 / (format?.ratio ?? 4 / 5) - POSTER_FIELD_RESERVE
  const rows = Math.ceil(fieldH / pitchY) + 2
  const marks = []
  for (let i = 0; i <= C; i++) {
    const offset = i % 2 === 1 ? (pitchY * (stagger ?? 35)) / 100 : 0
    for (let j = 0; j < rows; j++) {
      const y = j * pitchY + offset - pitchY * 0.5
      if (y + size > fieldH) continue
      marks.push({ k: `${i}-${j}`, x: i * pitchX - size / 2, y })
    }
  }
  return (
    <div className="post-layout post-layout--poster">
      <div className="poster-field">
        {marks.map((m) => (
          <span
            key={m.k}
            className="poster-mark"
            style={{ left: `${m.x}cqi`, top: `${m.y}cqi`, width: `${size}cqi`, height: `${size}cqi` }}
          >
            <KonpoMark size="100%" />
          </span>
        ))}
      </div>
      <Footer />
    </div>
  )
}

// Colossus — one giant symbol, cropped by the canvas. Crop is the device
// here (unlike the tiled poster, where partial marks are culled). Full
// bleed, no footer strip — the lockup floats on the artwork, and when the
// symbol passes behind it, the lockup knocks out in the surface color.
function SymbolColossus({ scale, x, y, format }) {
  const s = scale ?? 160
  const H = 100 / (format?.ratio ?? 4 / 5)
  const cx = 50 + (x ?? 0)
  const cy = H / 2 + (y ?? 0)
  // sample the lockup strip (left 7.4, width ≈17.5, glyph band) against the
  // symbol geometry — majority covered → knockout ink
  let hit = 0
  let total = 0
  for (const py of [H - 9.9, H - 7.9]) {
    for (let i = 0; i <= 8; i++) {
      const px = 7.4 + (17.5 * i) / 8
      const u = ((px - (cx - s / 2)) / s) * 76
      const v = ((py - (cy - s / 2)) / s) * 76
      total++
      if (inSymbol(u, v)) hit++
    }
  }
  const footerInk = hit / total >= 0.5 ? 'var(--post-bg)' : undefined
  return (
    <div className="post-layout post-layout--poster">
      <div className="poster-field" style={{ bottom: 0 }}>
        <span
          className="poster-mark"
          style={{
            width: `${s}cqi`,
            height: `${s}cqi`,
            left: `${cx - s / 2}cqi`,
            top: `${cy - s / 2}cqi`,
          }}
        >
          <KonpoSymbol size="100%" />
        </span>
      </div>
      <Footer ink={footerInk} />
    </div>
  )
}

// Meta — the symbol rebuilt FROM symbols: a mosaic. Small symbols are placed
// only where they fall inside the big symbol's geometry (approximated from
// the master path: four circles r≈15.9 in the 76-box, top pair bitten by
// the implied center circle).
const META_FORMS = [
  [15.8, 15.7, true],
  [60.2, 15.7, true],
  [15.8, 58.6, false],
  [60.2, 58.6, false],
]
const META_BITE = [38, 30.7, 18.9]
function inSymbol(u, v) {
  for (const [cx, cy, bitten] of META_FORMS) {
    if ((u - cx) ** 2 + (v - cy) ** 2 <= 15.9 ** 2) {
      if (!bitten) return true
      if ((u - META_BITE[0]) ** 2 + (v - META_BITE[1]) ** 2 > META_BITE[2] ** 2) return true
    }
  }
  return false
}

function SymbolMeta({ size, detail, format }) {
  const fieldH = 100 / (format?.ratio ?? 4 / 5) - POSTER_FIELD_RESERVE
  const B = Math.min(size ?? 84, fieldH) // the big symbol never crops
  const s = detail ?? 5                  // small-symbol size
  const n = Math.max(6, Math.floor(B / (s * 1.12)))
  const x0 = 50 - B / 2
  const y0 = (fieldH - B) / 2
  const items = []
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const u = ((i + 0.5) / n) * 76
      const v = ((j + 0.5) / n) * 76
      if (!inSymbol(u, v)) continue
      items.push({
        k: `${i}-${j}`,
        x: x0 + ((i + 0.5) / n) * B - s / 2,
        y: y0 + ((j + 0.5) / n) * B - s / 2,
      })
    }
  }
  return (
    <div className="post-layout post-layout--poster">
      <div className="poster-field">
        {items.map((m) => (
          <span key={m.k} className="poster-mark" style={{ width: `${s}cqi`, height: `${s}cqi`, left: `${m.x}cqi`, top: `${m.y}cqi` }}>
            <KonpoSymbol size="100%" />
          </span>
        ))}
      </div>
      <Footer />
    </div>
  )
}

// ---- Shapes — MATHEMATICAL generative dot forms. Each is a formula; its
// parameters are sliders. The dot PRIMITIVE (square<->circle, solid/outline) is
// identity-driven from graphic-device.md @block device.primitive.
const DEVICE = (() => {
  const p = parseBlocks(deviceMd)['device.primitive']?.data || {}
  return {
    corner: typeof p.corner === 'number' ? p.corner : 50,
    style: p.style === 'outline' ? 'outline' : 'solid',
    outlineWeight: typeof p['outline-weight'] === 'number' ? p['outline-weight'] : 0.14,
  }
})()

const TAU = Math.PI * 2
const BOX = 300, CX = 150, CY = 150

// Vogel phyllotaxis: θ = n·angle, r = spread·√n. angle≈137.5° (golden) packs
// evenly; move it and the arms lock into spokes.
function genSpiral({ count = 336, angle = 137, dot = 11 } = {}) {
  const n = Math.max(20, Math.round(count))
  const A = (angle * Math.PI) / 180
  const spread = 145 / Math.sqrt(n - 1 || 1)
  const dots = []
  for (let i = 0; i < n; i++) {
    const rad = spread * Math.sqrt(i)
    const a = i * A
    // z = rad → the field lifts toward the rim (a shallow bowl)
    dots.push([CX + rad * Math.cos(a), CY + rad * Math.sin(a), Math.max(0.4, 0.5 + dot * (rad / 145)), rad])
  }
  return { vw: BOX, vh: BOX, dots }
}

// Concentric rings: dots-per-ring ∝ radius (even spacing); size grows outward so
// the inner rings fade → hollow center.
function genHalo({ rings = 12, density = 11, hollow = 32, dot = 5 } = {}) {
  const K = Math.max(2, Math.round(rings))
  const maxR = 145, innerR = (maxR * hollow) / 100
  const gap = (maxR - innerR) / K
  const dots = []
  for (let k = 1; k <= K; k++) {
    const rad = innerR + k * gap
    const N = Math.max(4, Math.round((density * rad) / 20))
    const off = (k % 2) * (Math.PI / N)
    for (let j = 0; j < N; j++) {
      const a = off + (TAU * j) / N
      // z = √(R²−rad²) → rings wrap onto a hemisphere (a dome)
      dots.push([CX + rad * Math.cos(a), CY + rad * Math.sin(a), Math.max(0.4, 0.4 + dot * (rad / maxR)), Math.sqrt(Math.max(0, maxR * maxR - rad * rad))])
    }
  }
  return { vw: BOX, vh: BOX, dots }
}

// Rhodonea (rose): r = R·cos(k·θ). odd k → k petals, even k → 2k petals.
function genRose({ petals = 5, points = 240, dot = 4 } = {}) {
  const k = Math.max(2, Math.round(petals))
  const P = Math.max(60, Math.round(points))
  const R = 140
  const tMax = k % 2 === 0 ? TAU : Math.PI
  const dots = []
  for (let i = 0; i < P; i++) {
    const t = (tMax * i) / P
    const rr = Math.cos(k * t) * R
    // z = |r| → petal tips bow toward the viewer, center sits back
    dots.push([CX + rr * Math.cos(t), CY + rr * Math.sin(t), dot, Math.abs(rr)])
  }
  return { vw: BOX, vh: BOX, dots }
}

// Lift the planar dot cloud into 3D and project with perspective: tilt about the
// horizontal axis, push each dot by its z-height, then divide by depth so nearer
// dots are larger and more opaque. Sorted back-to-front for correct overlap.
function project(dots, depth) {
  const d = (depth ?? 0) / 100
  if (d <= 0) return dots.map(([x, y, r]) => ({ x, y, r, o: 1 }))
  const tau = d * 0.9                 // tilt, up to ~51°
  const cos = Math.cos(tau), sin = Math.sin(tau), f = 520
  const p = dots.map(([x, y, r, z = 0]) => {
    const px = x - CX, py = y - CY, zc = z * d
    const Y1 = py * cos + zc * sin
    const Z1 = py * sin - zc * cos     // smaller Z1 = nearer the viewer
    const persp = f / (f + Z1)
    return { sx: px * persp, sy: Y1 * persp, r: r * persp, Z1 }
  })
  const meanY = p.reduce((a, q) => a + q.sy, 0) / p.length
  const zs = p.map((q) => q.Z1)
  const zmin = Math.min(...zs), span = (Math.max(...zs) - zmin) || 1
  p.sort((a, b) => b.Z1 - a.Z1)        // farthest drawn first
  return p.map((q) => ({
    x: CX + q.sx,
    y: CY + q.sy - meanY,
    r: Math.max(0.2, q.r),
    o: 0.5 + 0.5 * (1 - (q.Z1 - zmin) / span),
  }))
}

// The center-out sweep window (ms). The dots reveal grouped by radius (motion.md
// reveals.stagger.group_above), so bands bloom together rather than 300 dots
// one-by-one; the whole sweep resolves within a reveal-ish span.
const SPIRAL_WINDOW = 520

// Drive the spiral bloom imperatively (like the demo): reset → reveal (center-out,
// per-dot delay, standard curve, base duration), and on Loop hold then return so
// the cycle seams clean (motion.md device.dots.spiral.loop_style: return).
function useSpiralMotion(gRef, motion) {
  const timers = useRef([])
  useEffect(() => {
    const g = gRef.current
    if (!g) return undefined
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
    g.style.setProperty('--mdur', MOTION.duration.base + 'ms')
    g.style.setProperty('--mease', MOTION.easing.standard)
    const mode = motion && motion.mode
    if (!mode || mode === 'still' || REDUCED) {
      clear()
      g.classList.remove('m-hidden', 'm-reveal', 'm-return') // settled = the still key-frame
      return clear
    }
    const revealDur = SPIRAL_WINDOW + MOTION.duration.base
    const reveal = () => {
      g.classList.remove('m-reveal', 'm-return')
      g.classList.add('m-hidden')
      void g.offsetWidth // reflow so the hidden state applies with no transition
      g.classList.remove('m-hidden')
      g.classList.add('m-reveal')
    }
    const cycle = () => {
      reveal()
      timers.current.push(setTimeout(() => {
        g.classList.remove('m-reveal'); g.classList.add('m-return'); void g.offsetWidth
      }, revealDur + MOTION.duration.hold))
      timers.current.push(setTimeout(cycle, revealDur + MOTION.duration.hold + MOTION.duration.base + 250))
    }
    clear()
    if (mode === 'play') reveal()
    else if (mode === 'loop') cycle()
    return clear
  }, [motion && motion.mode, motion && motion.tick])
}

function ShapeField({ data, scale, corner, style, depth, format, motion }) {
  const s = scale ?? 90
  const c = corner ?? DEVICE.corner       // 0 = square, 50 = circle
  const outline = (style ?? DEVICE.style) === 'outline'
  const pts = project(data.dots, depth)
  const H = 100 / (format?.ratio ?? 4 / 5)   // full card height — shape fills the whole card
  const cx = data.vw / 2, cy = data.vh / 2
  let maxD = 1
  for (const p of pts) { const d = Math.hypot(p.x - cx, p.y - cy); if (d > maxD) maxD = d }
  const gRef = useRef(null)
  useSpiralMotion(gRef, motion)
  return (
    <div className="post-layout post-layout--poster">
      {/* full-bleed field: inset 0 overrides the reserved footer strip */}
      <div className="poster-field" style={{ color: 'var(--post-display)', inset: 0 }}>
        <span
          className="shape-mark"
          style={{ width: `${s}cqi`, height: `${s}cqi`, left: '50%', top: `${H / 2}cqi` }}
        >
          <svg viewBox={`0 0 ${data.vw} ${data.vh}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            <g ref={gRef} className="shape-dots">
              {pts.map((p, i) => {
                const dist = Math.hypot(p.x - cx, p.y - cy)
                const delay = Math.round((dist / maxD) * SPIRAL_WINDOW) // center-out
                return (
                  <rect
                    key={i}
                    className="shape-dot"
                    x={p.x - p.r} y={p.y - p.r} width={p.r * 2} height={p.r * 2}
                    rx={p.r * (c / 50)} ry={p.r * (c / 50)}
                    fill={outline ? 'none' : 'currentColor'}
                    stroke={outline ? 'currentColor' : 'none'}
                    strokeWidth={outline ? Math.max(0.3, p.r * DEVICE.outlineWeight * 2) : 0}
                    opacity={p.o}
                    style={{ '--o': p.o, '--d': `${delay}ms`, '--rd': `${SPIRAL_WINDOW - delay}ms` }}
                  />
                )
              })}
            </g>
          </svg>
        </span>
      </div>
      <Footer />
    </div>
  )
}

const SHAPE_STYLES = [
  {
    id: 'solid', label: 'Solid',
    icon: <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><circle cx="8" cy="8" r="5" fill="currentColor" /></svg>,
  },
  {
    id: 'outline', label: 'Outline',
    icon: <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><circle cx="8" cy="8" r="4.3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>,
  },
]

// shared primitive/placement controls (identity + canvas), appended after the
// per-shape math params.
const PRIMITIVE_SLOTS = [
  { key: 'depth', label: 'Depth', type: 'range', min: 0, max: 100, suffix: '' },
  { key: 'scale', label: 'Scale', type: 'range', min: 40, max: 130, suffix: '' },
  { key: 'corner', label: 'Corner', type: 'range', min: 0, max: 50, suffix: '%' },
]

const mathShape = (id, name, gen, mathSlots, mathDefaults) => ({
  id,
  name,
  category: 'shapes',
  surfaces: ['main', 'white', 'tint', 'dark'],
  pickers: [{ key: 'style', label: 'Style', options: SHAPE_STYLES }],
  slots: [...mathSlots, ...PRIMITIVE_SLOTS],
  // corner/style defaults feed from graphic-device.md → device.primitive
  defaults: { scale: 96, ...mathDefaults, corner: DEVICE.corner, style: DEVICE.style, surface: 'main' },
  Render: ({ content, format, motion }) => (
    <ShapeField data={gen(content)} scale={content.scale} corner={content.corner} style={content.style} depth={content.depth} format={format} motion={motion} />
  ),
})

// ---- Circles — pure geometric line-circle compositions. Reference: the Unit8
// poster series (building blocks / team / cooperation / impact) — hairline
// circles in display ink, one accent fill, a Duplet word below, and the lockup
// + a tagline in the header. Four generators return circles in a 300 box; every
// composition is auto-fit to the field so it fills without overflowing.
const CBOX = 300

// Company values feed from voice.md → voice.values: `words` is the full one-word
// set (the roster reels through it), `forms` binds four of them to the circle
// forms (grid/chain/venn/tube). Owner edits voice.md; roster + picker follow.
const VALUE_BLOCK = parseBlocks(voiceMd)['voice.values']?.data || {}
const VALUE_WORDS = Array.isArray(VALUE_BLOCK.words) ? VALUE_BLOCK.words.filter(Boolean) : []
const VALUE_FORMS = VALUE_BLOCK.forms && typeof VALUE_BLOCK.forms === 'object' ? VALUE_BLOCK.forms : {}
// the circle posters each carry one value word, bound to their form; content.value IS the word
const VALUES = Object.entries(VALUE_FORMS).map(([device, word]) => ({ id: word, word, device }))
const valueWord = (id) => id || VALUES[0]?.word || ''
const valueForDevice = (device) => VALUE_FORMS[device] || VALUES[0]?.word || ''

// Scale + center a set of circles to fill a square with `pad` margin. Keeps
// every generator overflow-proof; stroke width stays in box units (constant).
function fitCircles(circles, pad = 8) {
  if (!circles.length) return circles
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const c of circles) {
    minX = Math.min(minX, c.cx - c.r); maxX = Math.max(maxX, c.cx + c.r)
    minY = Math.min(minY, c.cy - c.r); maxY = Math.max(maxY, c.cy + c.r)
  }
  const w = maxX - minX || 1, h = maxY - minY || 1
  const avail = CBOX - 2 * pad
  const s = Math.min(avail / w, avail / h)
  const ox = (CBOX - w * s) / 2 - minX * s
  const oy = (CBOX - h * s) / 2 - minY * s
  return circles.map((c) => ({ ...c, cx: c.cx * s + ox, cy: c.cy * s + oy, r: c.r * s }))
}

// Grid — a tangent grid of rings, the `fill` circles nearest the center filled
// as a single accent cluster (the highlighted "building blocks").
function genGrid({ cols = 3, rows = 4, fill = 2, gap = 8 } = {}) {
  const C = Math.max(2, Math.round(cols)), R = Math.max(2, Math.round(rows))
  const pitch = CBOX / Math.max(C, R)
  const rad = (pitch / 2) * (1 - gap / 100)
  const x0 = (CBOX - (C - 1) * pitch) / 2
  const y0 = (CBOX - (R - 1) * pitch) / 2
  const circles = []
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    circles.push({ cx: x0 + i * pitch, cy: y0 + j * pitch, r: rad })
  }
  const cc = CBOX / 2
  circles
    .map((c, idx) => ({ idx, d: (c.cx - cc) ** 2 + (c.cy - cc) ** 2 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.max(0, Math.round(fill)))
    .forEach(({ idx }) => { circles[idx].fill = true })
  return circles
}

// Chain — a grid of circles overlapping their neighbours; overlap drives the
// interlock (the "team" mesh). r shrinks with overlap so the row stays in box.
function genChain({ cols = 4, rows = 2, overlap = 42 } = {}) {
  const C = Math.max(2, Math.round(cols)), R = Math.max(1, Math.round(rows))
  const ov = overlap / 100
  const r = CBOX / (2 + (C - 1) * 2 * (1 - ov))
  const pitch = 2 * r * (1 - ov)
  const x0 = (CBOX - (C - 1) * pitch) / 2
  const y0 = (CBOX - (R - 1) * pitch) / 2
  const circles = []
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    circles.push({ cx: x0 + i * pitch, cy: y0 + j * pitch, r })
  }
  return circles
}

// Venn — `count` large circles evenly placed on a small ring so they overlap
// (the "cooperation" vesica). r is sized from overlap so the cluster always fits.
function genVenn({ count = 2, overlap = 40 } = {}) {
  const n = Math.max(2, Math.round(count))
  const ov = overlap / 100
  const R = ((CBOX / 2) / (2 - ov)) * 0.98
  const ringR = R * (1 - ov)
  const start = -Math.PI / 2 - Math.PI / 5 // tilt so a pair reads diagonally
  const circles = []
  for (let i = 0; i < n; i++) {
    const a = start + (TAU * i) / n
    circles.push({ cx: CBOX / 2 + ringR * Math.cos(a), cy: CBOX / 2 + ringR * Math.sin(a), r: R })
  }
  return circles
}

// Tube — circles marching on a diagonal, tapering to a far end, so the stacked
// rings read as an extruded cylinder (the "impact" tube). Near end drawn last.
function genTube({ rings = 9, spread = 18, taper = 30 } = {}) {
  const n = Math.max(3, Math.round(rings))
  const R0 = 78
  const stepX = spread * 1.25, stepY = spread * 0.8
  const circles = []
  for (let i = 0; i < n; i++) {
    const t = i - (n - 1) / 2
    const f = n > 1 ? i / (n - 1) : 0 // 0 = near, 1 = far
    circles.push({ cx: CBOX / 2 + t * stepX, cy: CBOX / 2 - t * stepY, r: R0 * (1 - (taper / 100) * f) })
  }
  return circles // i increasing = far; render order draws near (i=0) last → on top
}

function CircleField({ gen, content, format }) {
  const circles = fitCircles(gen(content))
  const sw = content.line ?? 1.4
  return (
    <div className="post-layout post-layout--placard">
      <div className="placard-head">
        <span className="placard-logo"><KonpoLogo height="3.4cqi" /></span>
      </div>
      <div className="placard-field">
        <svg viewBox={`0 0 ${CBOX} ${CBOX}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {circles.map((c, i) => (
            <circle
              key={i}
              cx={c.cx} cy={c.cy} r={Math.max(0.5, c.r)}
              fill={c.fill ? 'var(--post-accent)' : 'none'}
              stroke={c.fill ? 'none' : 'currentColor'}
              strokeWidth={sw}
            />
          ))}
        </svg>
      </div>
      {/* the single value word — feeds from voice.md → voice.values */}
      <div className="placard-word">{valueWord(content.value)}</div>
    </div>
  )
}

// The Value picker offers the voice.md values as text pills; the shape carries
// whichever value is chosen. Line weight is the shared tail control.
const CIRCLE_LINE_SLOT = { key: 'line', label: 'Line', type: 'range', min: 0.5, max: 4, suffix: '' }
const VALUE_PICKER = { key: 'value', label: 'Value', options: VALUES.map((v) => ({ id: v.id, label: v.word, word: v.word })) }
const circleTemplate = (id, name, gen, deviceKey, mathSlots, defaults) => ({
  id,
  name,
  category: 'circles',
  surfaces: ['dark', 'main', 'white', 'tint'],
  pickers: [VALUE_PICKER],
  slots: [...mathSlots, CIRCLE_LINE_SLOT],
  // value defaults to the one voice.md binds to this shape's device
  defaults: { value: valueForDevice(deviceKey), line: 1.4, surface: 'dark', ...defaults },
  Render: ({ content, format }) => <CircleField gen={gen} content={content} format={format} />,
})

// ---- Typographic — refs KonpoOS Figma 23:20900, 24:21115, 24:21100.
// The references are typeface/color studies; here everything resolves to
// Duplet + the palette. Display ink = --post-display (violet / lavender).

// Roster — a stacked list running to the bottom edge (crops mid-word, like
// the reference). The accent element floats middle-right: owner direction is
// the mark, in the accent colour, where the "since 2015" note used to sit.
function TypoRoster({ words, size }) {
  const s = size ?? 13
  return (
    <div className="post-layout post-layout--typo">
      <div className="typo-roster" style={{ fontSize: `${s}cqi` }}>
        {(words ?? '').split('\n').filter(Boolean).map((w, i) => (
          <div className="typo-roster__word" key={i}>{w}</div>
        ))}
      </div>
      {/* owner: the full lockup (mark + wordmark) sits on the right margin,
          vertically centered, in LOG-01 logo ink (violet / lavender). */}
      <div className="typo-roster__mark">
        <KonpoLogo height="3.6cqi" />
      </div>
    </div>
  )
}

// Wallpaper — two words tiled, filling the full canvas (no bottom cutoff).
// Columns alternate weight: regular (400) vs one step heavier (600). No
// italics. "Konpo" is woven into the bottom-left cell at the same grid size.
function TypoWallpaper({ wordA, wordB, cols, format }) {
  const C = Math.max(4, cols ?? 7)
  const colPitch = 100 / C
  const fs = colPitch * 0.125
  const fieldH = 100 / (format?.ratio ?? 4 / 5) // full height — pattern bleeds to the edges
  const rowPitch = colPitch * 0.62
  const rows = Math.max(2, Math.round(fieldH / rowPitch))
  const yMargin = (fieldH - (rows - 1) * rowPitch) / 2
  const cells = []
  for (let i = 0; i < C; i++) {
    const heavy = i % 2 === 1
    for (let j = 0; j < rows; j++) {
      const colophon = i === 0 && j === rows - 1
      cells.push({
        k: `${i}-${j}`,
        x: i * colPitch + colPitch * 0.16,
        y: yMargin + j * rowPitch,
        weight: heavy ? 600 : 400,
        word: colophon ? 'Konpo' : heavy ? wordB : wordA,
      })
    }
  }
  return (
    <div className="post-layout post-layout--typo">
      <div className="typo-field" style={{ inset: 0 }}>
        {cells.map((c) => (
          <span
            key={c.k}
            className="typo-wall__cell"
            style={{ left: `${c.x}cqi`, top: `${c.y}cqi`, fontSize: `${fs}cqi`, fontWeight: c.weight }}
          >
            {c.word}
          </span>
        ))}
      </div>
    </div>
  )
}

// Manifesto — eyebrow, centered stacked lines. Roman throughout.
function TypoManifesto({ eyebrow, lines }) {
  const rows = (lines ?? '').split('\n').filter(Boolean)
  return (
    <div className="post-layout post-layout--typo post-layout--manifesto">
      <div className="typo-manifesto__eyebrow">{eyebrow}</div>
      <div className="typo-manifesto__lines">
        {rows.map((l, i) => (
          <div className="typo-manifesto__line" key={i}>{l}</div>
        ))}
      </div>
      <Footer />
    </div>
  )
}

// One template, four ramp variants — footer ink follows the bottom stop
// (noon stays violet per COL-04).
const SKY_RAMPS = [
  { id: 'dawn', label: 'Dawn', surface: 'sky-light' },
  { id: 'noon', label: 'Noon', surface: 'sky-light' },
  { id: 'dusk', label: 'Dusk', surface: 'sky-dark' },
  { id: 'night', label: 'Night', surface: 'sky-dark' },
].map((o) => ({
  ...o,
  swatch: `linear-gradient(180deg, ${GRADIENTS[o.id].top}, ${GRADIENTS[o.id].bottom})`,
}))

const skyTemplate = {
  id: 'sky',
  name: 'Sky',
  category: 'brand-expression',
  surfaces: [],                       // the gradient is the surface
  pickers: [{ key: 'ramp', label: 'Ramp', options: SKY_RAMPS }],
  slots: [
    { key: 'horizon', label: 'Horizon', type: 'range', min: 25, max: 75, suffix: '%' },
  ],
  defaults: { ramp: 'dawn', horizon: 50, surface: 'sky-light' },
  Render: ({ content }) => <SkyField g={GRADIENTS[content.ramp ?? 'dawn']} horizon={content.horizon} />,
}

// ---- Cards — the cover card. Reference: KonpoOS Figma 38:20538 (a photo card:
// full-bleed image, a transparent→black bottom scrim, the mark top-left, a
// two-tone headline bottom-left). No photos yet, so the background is one of our
// generated assets — v1 uses the sky-ramp gradients (colors.md COL-G1). Text sits
// on the dark surface tokens: display/logo ink = lavender, never white (LOG-01).
const CARD_BGS = ['dusk', 'night', 'noon', 'dawn'].map((id) => ({
  id,
  label: id[0].toUpperCase() + id.slice(1),
  swatch: `linear-gradient(180deg, ${GRADIENTS[id].top}, ${GRADIENTS[id].bottom})`,
}))

// The content is clipped to a rounded rectangle with a rounded notch cut from the
// top-left (objectBoundingBox units so it scales). All corners — the four outer,
// plus the notch's two convex junctions and its concave inner corner — carry the
// same radius, so the content wraps the notch smoothly (Figma 38:20538).
const CARD_CLIP =
  'M0.181 0 L0.975 0 C0.9888 0 1 0.0112 1 0.025 L1 0.975 C1 0.9888 0.9888 1 0.975 1 ' +
  'L0.025 1 C0.0112 1 0 0.9888 0 0.975 L0 0.082 C0 0.0682 0.0112 0.057 0.025 0.057 ' +
  'L0.128 0.057 C0.1435 0.057 0.156 0.0445 0.156 0.029 L0.156 0.025 C0.156 0.0112 0.1672 0 0.181 0 Z'

function CardCover({ bg, title, subtitle }) {
  const g = GRADIENTS[bg] || GRADIENTS.dusk
  return (
    <div className="post-layout post-layout--card">
      <svg className="card-clipdef" width="0" height="0" aria-hidden>
        <defs>
          <clipPath id="card-notch-clip" clipPathUnits="objectBoundingBox">
            <path d={CARD_CLIP} />
          </clipPath>
        </defs>
      </svg>
      {/* the content — a generated asset behind a bottom scrim, clipped to the
          notched rounded rect; the notch reveals the white frame behind it */}
      <div className="card-content">
        <div className="card-bg" style={{ background: `linear-gradient(180deg, ${g.top} 0%, ${g.bottom} 100%)` }} />
        <div className="card-scrim card-scrim--bottom" />
        <div className="card-title">
          <div className="card-title__line">{title}</div>
          {subtitle ? <div className="card-title__line card-title__line--muted">{subtitle}</div> : null}
        </div>
      </div>
      {/* the lockup sits on the white notch, in LOG-01 light ink, with clearspace */}
      <div className="card-logo"><KonpoLogo height="2cqi" /></div>
    </div>
  )
}

const cardTemplate = {
  id: 'card-cover',
  name: 'Cover',
  category: 'cards',
  surfaces: [],                       // the asset is the surface; text is always on dark
  pickers: [{ key: 'bg', label: 'Background', options: CARD_BGS }],
  slots: [
    { key: 'title', label: 'Title', type: 'text', max: 22 },
    { key: 'subtitle', label: 'Subtitle', type: 'text', max: 22 },
  ],
  defaults: { bg: 'dusk', title: 'Proven', subtitle: 'Impact', surface: 'dark' },
  Render: ({ content }) => <CardCover bg={content.bg} title={content.title} subtitle={content.subtitle} />,
}

// Categories — the studio is a cherry-picking surface, not a single-post editor.
// Each category names the brain files its values resolve against.
export const CATEGORIES = [
  {
    id: 'symbol',
    name: 'Symbol',
    desc: 'The mark, multiplied. Posters cut from the logo alone.',
    sources: [{ file: 'logo.md', brainId: 'logo' }],
  },
  {
    id: 'shapes',
    name: 'Shapes',
    desc: 'The abstract device — generative dot forms. Brand ink, no imagery.',
    sources: [{ file: 'graphic-device.md', brainId: 'device' }],
  },
  {
    id: 'circles',
    name: 'Circles',
    desc: 'Pure line-circle geometry — grids, chains, Venns, tubes. One word, one accent.',
    sources: [
      { file: 'graphic-device.md', brainId: 'device' },
      { file: 'typography.md', brainId: 'typography' },
    ],
  },
  {
    id: 'typographic',
    name: 'Typographic',
    desc: 'Duplet at work — lists, wallpapers, manifestos. No imagery, no device.',
    sources: [
      { file: 'typography.md', brainId: 'typography' },
      { file: 'colors.md', brainId: 'colors' },
    ],
  },
  {
    id: 'brand-expression',
    name: 'Brand Expression',
    desc: 'Gradients and color fields. No type, no imagery — color is the message.',
    sources: [{ file: 'colors.md', brainId: 'colors' }],
    incoming: 'Templates land here via Figma — every value resolves from colors.md.',
  },
  {
    id: 'cards',
    name: 'Cards',
    desc: 'Cover cards — a brand asset behind a scrim, the mark, a two-tone headline. Photos land here later.',
    sources: [
      { file: 'colors.md', brainId: 'colors' },
      { file: 'logo.md', brainId: 'logo' },
    ],
  },
  {
    id: 'statements',
    name: 'Statements',
    desc: 'Type-led archetypes. Duplet does the talking.',
    sources: [
      { file: 'layouts.md', brainId: 'layouts' },
      { file: 'typography.md', brainId: 'typography' },
    ],
  },
]

export const TEMPLATES = [
  // Symbol — logo.md is the source: mark geometry, LOG-01 ink per surface.
  {
    id: 'poster-pattern',
    name: 'Poster',
    category: 'symbol',
    surfaces: ['main', 'white', 'tint', 'dark'],
    slots: [
      { key: 'cols', label: 'Columns', type: 'range', min: 3, max: 8, suffix: '' },
      { key: 'stagger', label: 'Stagger', type: 'range', min: 0, max: 50, suffix: '%' },
    ],
    defaults: { cols: 5, stagger: 35, surface: 'white' },
    Render: ({ content, format }) => <SymbolPoster cols={content.cols} stagger={content.stagger} format={format} />,
  },
  {
    id: 'poster-colossus',
    name: 'Colossus',
    category: 'symbol',
    surfaces: ['main', 'white', 'tint', 'dark'],
    slots: [
      { key: 'scale', label: 'Scale', type: 'range', min: 110, max: 280, suffix: '%' },
      { key: 'x', label: 'Offset X', type: 'range', min: -40, max: 40, suffix: '' },
      { key: 'y', label: 'Offset Y', type: 'range', min: -40, max: 40, suffix: '' },
    ],
    defaults: { scale: 160, x: 18, y: -8, surface: 'main' },
    Render: ({ content, format }) => (
      <SymbolColossus scale={content.scale} x={content.x} y={content.y} format={format} />
    ),
  },
  {
    id: 'poster-meta',
    name: 'Meta',
    category: 'symbol',
    surfaces: ['main', 'white', 'tint', 'dark'],
    slots: [
      { key: 'size', label: 'Size', type: 'range', min: 60, max: 96, suffix: '' },
      { key: 'detail', label: 'Detail', type: 'range', min: 3, max: 8, suffix: '' },
    ],
    defaults: { size: 84, detail: 5, surface: 'tint' },
    Render: ({ content, format }) => <SymbolMeta size={content.size} detail={content.detail} format={format} />,
  },
  // Shapes — mathematical dot forms (graphic-device.md). Each is a formula
  // with its parameters as sliders + the identity-driven primitive.
  // Spiral is the first template wired for the motion.md Play preview (device.dots.spiral)
  {
    ...mathShape('shape-spiral', 'Spiral', genSpiral,
      [
        { key: 'count', label: 'Points', type: 'range', min: 60, max: 600, suffix: '' },
        { key: 'angle', label: 'Angle', type: 'range', min: 130, max: 150, suffix: '°' },
        { key: 'dot', label: 'Dot', type: 'range', min: 2, max: 16, suffix: '' },
      ],
      { count: 336, angle: 137, dot: 11, depth: 35 }),
    motion: 'spiral',
  },
  mathShape('shape-halo', 'Halo', genHalo,
    [
      { key: 'rings', label: 'Rings', type: 'range', min: 3, max: 18, suffix: '' },
      { key: 'density', label: 'Density', type: 'range', min: 5, max: 22, suffix: '' },
      { key: 'hollow', label: 'Hollow', type: 'range', min: 0, max: 60, suffix: '%' },
      { key: 'dot', label: 'Dot', type: 'range', min: 2, max: 10, suffix: '' },
    ],
    { rings: 12, density: 11, hollow: 32, dot: 5, depth: 40 }),
  mathShape('shape-rose', 'Rose', genRose,
    [
      { key: 'petals', label: 'Petals', type: 'range', min: 2, max: 12, suffix: '' },
      { key: 'points', label: 'Points', type: 'range', min: 120, max: 420, suffix: '' },
      { key: 'dot', label: 'Dot', type: 'range', min: 2, max: 8, suffix: '' },
    ],
    { petals: 5, points: 240, dot: 4, depth: 45 }),
  // Circles — line-circle poster compositions (Unit8-style). graphic-device.md
  // (the geometry) + typography.md (the word). Header lockup + tagline, one word.
  circleTemplate('circle-grid', 'Grid', genGrid, 'grid',
    [
      { key: 'cols', label: 'Columns', type: 'range', min: 2, max: 6, suffix: '' },
      { key: 'rows', label: 'Rows', type: 'range', min: 2, max: 6, suffix: '' },
      { key: 'fill', label: 'Highlight', type: 'range', min: 0, max: 4, suffix: '' },
      { key: 'gap', label: 'Gap', type: 'range', min: 0, max: 40, suffix: '%' },
    ],
    { cols: 3, rows: 4, fill: 2, gap: 8 }),
  circleTemplate('circle-chain', 'Chain', genChain, 'chain',
    [
      { key: 'cols', label: 'Columns', type: 'range', min: 2, max: 7, suffix: '' },
      { key: 'rows', label: 'Rows', type: 'range', min: 1, max: 3, suffix: '' },
      { key: 'overlap', label: 'Overlap', type: 'range', min: 20, max: 60, suffix: '%' },
    ],
    { cols: 4, rows: 2, overlap: 42 }),
  circleTemplate('circle-venn', 'Venn', genVenn, 'venn',
    [
      { key: 'count', label: 'Circles', type: 'range', min: 2, max: 4, suffix: '' },
      { key: 'overlap', label: 'Overlap', type: 'range', min: 20, max: 60, suffix: '%' },
    ],
    { count: 2, overlap: 40 }),
  circleTemplate('circle-tube', 'Tube', genTube, 'tube',
    [
      { key: 'rings', label: 'Rings', type: 'range', min: 4, max: 16, suffix: '' },
      { key: 'spread', label: 'Spread', type: 'range', min: 8, max: 30, suffix: '' },
      { key: 'taper', label: 'Taper', type: 'range', min: 0, max: 50, suffix: '%' },
    ],
    { rings: 9, spread: 18, taper: 30 }),
  // Typographic — typography.md + colors.md are the sources.
  {
    id: 'typo-roster',
    name: 'Roster',
    category: 'typographic',
    surfaces: ['main', 'white', 'tint', 'dark'],
    slots: [
      { key: 'words', label: 'List (one per line)', type: 'textarea', max: 400 },
      { key: 'size', label: 'Size', type: 'range', min: 4, max: 13, suffix: '' },
    ],
    defaults: {
      // the roster reels through the one-word values from voice.md → voice.values
      // at half the old size (13 → 6), so the ~20 values fill the height and crop.
      words: VALUE_WORDS.join('\n'),
      size: 6,
      surface: 'main',
    },
    Render: ({ content }) => <TypoRoster words={content.words} size={content.size} />,
  },
  {
    id: 'typo-wallpaper',
    name: 'Wallpaper',
    category: 'typographic',
    surfaces: ['main', 'white', 'tint', 'dark'],
    slots: [
      { key: 'wordA', label: 'Word A', type: 'text', max: 16 },
      { key: 'wordB', label: 'Word B', type: 'text', max: 16 },
      { key: 'cols', label: 'Columns', type: 'range', min: 4, max: 8, suffix: '' },
    ],
    defaults: { wordA: 'Human', wordB: 'Touch', cols: 7, surface: 'tint' },
    Render: ({ content, format }) => (
      <TypoWallpaper wordA={content.wordA} wordB={content.wordB} cols={content.cols} format={format} />
    ),
  },
  {
    id: 'typo-manifesto',
    name: 'Manifesto',
    category: 'typographic',
    surfaces: ['main', 'white', 'tint', 'dark'],
    slots: [
      { key: 'eyebrow', label: 'Eyebrow', type: 'text', max: 32 },
      { key: 'lines', label: 'Lines', type: 'textarea', max: 90 },
    ],
    defaults: { eyebrow: 'Konpo OS', lines: 'One team.\nOne surface.\nZero drift.', surface: 'dark' },
    Render: ({ content }) => <TypoManifesto eyebrow={content.eyebrow} lines={content.lines} />,
  },
  // Brand Expression — colors.md is the only source of values.
  // Footer ink resolves against the bottom stop (noon stays violet per COL-04).
  skyTemplate,
  // Cards — the cover card (Figma 38:20538), background = a generated asset.
  cardTemplate,
  {
    id: 'corner-stack',
    name: 'Stack',
    category: 'brand-expression',
    surfaces: [],                     // the ramp is the surface
    pickers: [{ key: 'shape', label: 'Shape', options: STACK_SHAPES }],
    slots: [
      { key: 'layers', label: 'Layers', type: 'range', min: 5, max: 13, suffix: '' },
      { key: 'step', label: 'Step', type: 'range', min: 2, max: 6, suffix: '%' },
    ],
    defaults: { shape: 'corner', layers: 9, step: 3, surface: 'sky-light' },
    Render: ({ content }) => <StackShapes shape={content.shape} layers={content.layers} step={content.step} />,
  },
  {
    id: 'statement',
    name: 'Statement',
    category: 'statements',
    surfaces: ['main', 'white', 'tint', 'dark'],
    generate: { slot: 'headline' }, // Ticket-001: subject → 3 on-brand headlines
    slots: [
      { key: 'eyebrow', label: 'Eyebrow', type: 'text', max: 32 },
      { key: 'headline', label: 'Headline', type: 'textarea', max: 90, accentable: true },
    ],
    defaults: {
      eyebrow: 'Konpo — Full-stack design',
      headline: 'Credibility takes years. We design it overnight.',
      accentIndex: 6,
      surface: 'main',
    },
    Render: ({ content, accentIndex, onPickWord }) => (
      <div className="post-layout post-layout--statement">
        <div className="statement__eyebrow">{content.eyebrow}</div>
        <h1 className="statement__headline">
          <AccentText text={content.headline} accentIndex={accentIndex} onPickWord={onPickWord} />
        </h1>
        <Footer />
      </div>
    ),
  },
  {
    id: 'colossal',
    name: 'Colossal',
    category: 'statements',
    surfaces: ['main', 'white', 'tint', 'dark'],
    slots: [
      { key: 'headline', label: 'Headline', type: 'textarea', max: 90, accentable: true },
    ],
    defaults: {
      headline: 'Design is an unfair advantage.',
      accentIndex: 4,
      surface: 'dark',
    },
    Render: ({ content, accentIndex, onPickWord }) => (
      <div className="post-layout post-layout--colossal">
        <h1 className="colossal__headline">
          <AccentText text={content.headline} accentIndex={accentIndex} onPickWord={onPickWord} />
        </h1>
        <Footer />
      </div>
    ),
  },
  {
    id: 'word-stack',
    name: 'Word Stack',
    category: 'statements',
    surfaces: ['main', 'white', 'tint', 'dark'],
    slots: [
      { key: 'words', label: 'Words (one per line)', type: 'textarea', max: 80, accentable: true },
      { key: 'caption', label: 'Caption', type: 'text', max: 60 },
    ],
    defaults: {
      words: 'Brand\nProduct\nWeb\nSystems',
      accentIndex: 3,
      surface: 'main',
    caption: 'One studio. One surface.',
    },
    Render: ({ content, accentIndex, onPickWord }) => (
      <div className="post-layout post-layout--stack">
        <div className="stack__words">
          {content.words.split('\n').filter(Boolean).map((line, i) => (
            <div
              key={i}
              className={'stack__word word' + (i === accentIndex ? ' word--accent' : '')}
              onClick={onPickWord ? () => onPickWord(i) : undefined}
            >
              {line}
            </div>
          ))}
        </div>
        <div className="stack__caption">{content.caption}</div>
        <Footer />
      </div>
    ),
  },
]

export const SURFACES = [
  { id: 'main', label: 'Main', bg: '#f2f0f8' },
  { id: 'white', label: 'White', bg: '#ffffff' },
  { id: 'tint', label: 'Tint', bg: '#e4ddfb' },
  { id: 'dark', label: 'Dark', bg: '#090909' },
]

export const FORMATS = [
  { id: '4:5', label: '4 : 5', ratio: 4 / 5, export: [1080, 1350] },
  { id: '2:3', label: '2 : 3', ratio: 2 / 3, export: [1080, 1620] },
  { id: '1:1', label: '1 : 1', ratio: 1, export: [1080, 1080] },
  { id: '9:16', label: '9 : 16', ratio: 9 / 16, export: [1080, 1920] },
]
