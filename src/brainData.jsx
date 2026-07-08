// The brain — konpo-brain/*.md, the input layer of Konpo OS.
// Each piece: what the file is, what lives in it, and its state.
// Statuses: 'live' (in the brain) · 'write' (to be written) · 'phase2'

import { KonpoSymbol } from './KonpoLogo.jsx'

// KonpoMark = the canonical symbol from the lockup master.
export const KonpoMark = ({ size = 24 }) => <KonpoSymbol size={size} />

/* ---- stage visuals — one small brand-true vignette per piece ---- */

const LogoStage = () => (
  <div className="os-vg os-vg--logo">
    <div className="os-vg__clearspace">
      <KonpoMark size={44} />
    </div>
    <span className="os-vg__typemeta">#1E003C / #D8C8FF · clear: x-height / ½x</span>
  </div>
)

const ColorStage = () => (
  <div className="os-vg os-vg--colors">
    {['#f2f0f8', '#ffffff', '#e4ddfb', '#9680ff', '#090909'].map((c) => (
      <span key={c} className="os-vg__swatch" style={{ background: c }} />
    ))}
  </div>
)

const TypeStage = () => (
  <div className="os-vg os-vg--type">
    <span className="os-vg__glyphs">Ag</span>
    <span className="os-vg__typemeta">Duplet · 400 / 600 · 120%</span>
  </div>
)

const LayoutStage = () => (
  <div className="os-vg os-vg--layouts">
    <span className="os-vg__frame" style={{ width: 44, height: 55 }}>
      <span className="os-vg__safezone" />
    </span>
    <span className="os-vg__frame" style={{ width: 48, height: 48 }} />
    <span className="os-vg__frame" style={{ width: 32, height: 57 }} />
  </div>
)

const VoiceStage = () => (
  <div className="os-vg os-vg--voice">
    <p className="os-vg__quote">“Credibility takes years.<br />We design it overnight.”</p>
    <span className="os-vg__banned">unleash</span>
  </div>
)

const DeviceStage = () => (
  <div className="os-vg os-vg--device">
    <span className="os-vg__blob" />
    <span className="os-vg__blob os-vg__blob--accent" />
    <span className="os-vg__blob os-vg__blob--outline" />
  </div>
)

const MotionStage = () => (
  <div className="os-vg os-vg--motion">
    <svg viewBox="0 0 120 70" width="110" height="64" aria-hidden>
      <path d="M8 62 H 112 M8 62 V 6" stroke="currentColor" strokeWidth="1" opacity="0.18" />
      <path d="M8 62 C 26 62, 30 8, 112 8" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      <circle cx="8" cy="62" r="3" fill="currentColor" opacity="0.35" />
      <circle cx="112" cy="8" r="4.5" fill="#9680ff" />
    </svg>
    <span className="os-vg__typemeta">0.4s · cubic-bezier(0.165, 0.84, 0.44, 1)</span>
  </div>
)

const PhotoStage = () => (
  <div className="os-vg os-vg--photo">
    <svg viewBox="0 0 96 120" width="76" height="95" aria-hidden>
      <rect x="0.5" y="0.5" width="95" height="119" rx="6" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <path d="M0.5 0.5 95.5 119.5 M95.5 0.5 0.5 119.5" stroke="currentColor" strokeWidth="1" opacity="0.18" />
    </svg>
  </div>
)

const IllustStage = () => (
  <div className="os-vg os-vg--illust">
    <svg viewBox="0 0 120 70" width="110" height="64" aria-hidden>
      <path d="M6 52 C 26 10, 44 10, 60 38 S 96 66, 114 22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      <circle cx="114" cy="22" r="4.5" fill="#9680ff" />
    </svg>
  </div>
)

/* ---- the pieces ---- */

export const PIECES = [
  {
    id: 'logo',
    name: 'Logo',
    file: 'logo.md',
    status: 'live',
    tagline: 'Two variants, two inks, one clearspace rule.',
    stage: <LogoStage />,
    description:
      'Written and re-verified in the extraction sessions of 2026-07-05, reconciling the SVG masters with the KonpoOS guidelines deck. Ink rule from the masters, clearspace from the deck, one canonical violet. The deck’s black/white logo variants were ruled not legal — the deck is out of date, not this file.',
    bullets: [
      'Mark + full lockup — SVG masters + KonpoOS Figma component as sources',
      'Inks: #1E003C on light, #D8C8FF on dark — nothing else, ever',
      'Clearspace: lockup = wordmark x-height; symbol = ½ symbol height',
      'Post footer: full lockup only — the wordmark is the attribution',
      'Proposed, awaiting veto: min sizes, misuse list, product designator',
    ],
    rules: ['LOG-01 Ink', 'LOG-02 Clearspace', 'LOG-03 Min sizes', 'LOG-04 Misuse', 'LOG-05 Footer lockup'],
  },
  {
    id: 'colors',
    name: 'Colors',
    file: 'colors.md',
    status: 'live',
    tagline: 'Surfaces, text roles, and the contrast math.',
    stage: <ColorStage />,
    description:
      'Every surface the brand may stand on, every text role allowed on top of it, and the measured contrast table behind them. Rules with severity: block ship as CI assertions — edit a token into an AA violation and the build fails.',
    bullets: [
      'Surface tokens and their legal pairings',
      'Text roles per surface — never hand-picked values',
      'The ramps: four skies + the corner stack, all on the palette (proposed)',
      'Measured contrast table, enforced in CI — extraction session owed',
      'Dark surfaces flip the namespace, not the palette',
    ],
    rules: ['COL-03 Periwinkle as text', 'COL-04 Text on periwinkle', 'COL-05 Status as text', 'COL-08 Namespace flip', 'COL-G1 Sky ramps', 'COL-G2 Corner stack'],
  },
  {
    id: 'typography',
    name: 'Typography',
    file: 'typography.md',
    status: 'live',
    tagline: 'Duplet, a locked scale. Type carries the brand.',
    stage: <TypeStage />,
    description:
      'Duplet and its working weights, plus the scale each archetype draws from. Sizes live in the layout specs; this file owns leading, tracking, and the character budgets that keep headlines from breaking compositions.',
    bullets: [
      'Duplet — the loaded weights and fallback stack',
      'The locked scale — leading and tracking per step',
      'Slot budgets: characters before a layout breaks',
      'Open item: statement leading at 120%, verify in real Duplet',
    ],
    rules: [],
  },
  {
    id: 'layouts',
    name: 'Layouts',
    file: 'layouts.md',
    status: 'live',
    tagline: 'Seven archetypes and their geometry. Content lives inside.',
    stage: <LayoutStage />,
    description:
      'The composition layer: seven archetypes — statement, cropped-colossus, word-stack, ticker-edge, floating-panel, half-split-glyph, colossal — each with typed slots, zones, and the formats it may render at. The Studio editor reads this file.',
    bullets: [
      'The seven archetypes with slot geometry',
      'Formats: 4:5 first — 1:1 and 9:16 follow',
      'Safe zones: legible content inside, only decorative scale bleeds',
      'Locked slots users never touch',
    ],
    rules: ['LAY-03 Square canvas edges', 'LAY-05 Safe zones', 'LAY-06 Button labels'],
  },
  {
    id: 'voice',
    name: 'Tone & Voice',
    file: 'tone&voice.md',
    status: 'live',
    tagline: 'How Konpo sounds. Short sentences. Periods do work.',
    stage: <VoiceStage />,
    description:
      'Confident, direct, slightly cocky — but earned. The claims bank comes first: approved lines before new writing. Copy generation ingests this file whole, and the guardrails run live in the editor while you type.',
    bullets: [
      'Voice principles and registers — product-ui pending',
      'Formulas: the named shapes a headline is built from',
      'Claims bank: approved lines before new writing',
      'Banned words, and the punctuation that never ships',
      'Backs the Studio’s Generate loop — subject → 3 on-brand headlines',
    ],
    rules: ['VOX-01 Banned words', 'VOX-02 CTA whitelist', 'VOX-03 Em-dash', 'VOX-04 Exclamation', 'VOX-05 Aspiration openers', 'VOX-06 Profanity'],
  },
  {
    id: 'device',
    name: 'Graphic Device',
    file: 'graphic-device.md',
    status: 'write',
    tagline: 'The abstract layer. The only element allowed to bleed.',
    stage: <DeviceStage />,
    description:
      'Shapes, crops, and scale — the decorative system that gives compositions their asymmetry. One accent per composition, always periwinkle. The archetype specs will expose exactly what this file must contain.',
    bullets: [
      'The abstract shape system and its relationship to the mark',
      'Accent policy: one per composition',
      'Crop and scale rules — decorative may bleed, content may not',
      'Legal placements per archetype',
    ],
    rules: [],
  },
  {
    id: 'motion',
    name: 'Motion',
    file: 'motion.md',
    status: 'live',
    tagline: 'Timed to a heartbeat, not a metronome.',
    stage: <MotionStage />,
    description:
      'A candidate, in full — scope is social: animated posts and identity stings. Three words run the brand (component, heart, depth) and become three ways of moving: integral, human, layered. Everything is authored loop-safe: it resolves, holds, and returns clean. The still frame is the source of truth; motion never invents geometry it does not already hold.',
    bullets: [
      'Principles: integral · human · layered — from component, heart, depth',
      'Duration timed to a heartbeat — beat / base / reveal / hold',
      'The easing family: standard (In), transition (During), exit (Out), signature',
      'Reveals, identity sting, device & type motion — all loop-safe',
      'motion.never — the taste: no overshoot, no per-glyph, no gratuitous loops',
      'Every export ships its still key-frame; the loop is a property of the file',
    ],
    rules: ['MOT-01 Duration tokens', 'MOT-02 Easing names', 'MOT-03 Still key-frame', 'MOT-04 One accent', 'MOT-05 Wordmark integrity', 'MOT-06 Text hold', 'MOT-07 No overshoot', 'MOT-09 Loop-safe'],
  },
  {
    id: 'photography',
    name: 'Photography',
    file: 'photography.md',
    status: 'phase2',
    tagline: 'What we shoot. What we never shoot.',
    stage: <PhotoStage />,
    description:
      'Subjects, treatment, grading — imagery as data, so photo posts stay as constrained as type posts. Explicitly out of scope for v1: the editor is typography, color, and abstract layouts only. This file opens phase 2.',
    bullets: [
      'Subjects and casting',
      'Treatment and grading',
      'Do / never-shoot lists',
      'How photography pairs with type',
    ],
    rules: [],
  },
  {
    id: 'illustration',
    name: 'Illustration',
    file: 'illustration.md',
    status: 'phase2',
    tagline: 'Where drawing beats photo — and when neither is the answer.',
    stage: <IllustStage />,
    description:
      'The drawn counterpart to photography: style, line weight, and the decision rule for when illustration carries a post instead of type or photo. Phase 2, alongside the asset library.',
    bullets: [
      'Style and line weight',
      'When illustration beats photo',
      'Color rules inside illustration',
      'Phase 2 scope — arrives with the asset library',
    ],
    rules: [],
  },
]

export const STATUS_META = {
  live: { label: 'In the brain' },
  write: { label: 'To be written' },
  phase2: { label: 'Phase 2' },
}

export const BLOCK_SAMPLE = `# @block: archetype.colossal
id: colossal
name: "Colossal Statement"
canvases: ["4:5"]
surfaces-legal: [bg/main, bg/tint-1, bg/tint-2, bg/canvas-dark]
slots:
  - { name: headline, type: text, lock: free, budget: "≤90 chars",
      size: "11.2cqi", leading: "120%" }
  - { name: accent-word, type: word-ref, lock: free,
      policy: "one per composition" }
  - { name: footer, type: lockup, lock: locked,
      value: "Konpo / konpo.studio" }
accent-policy: "inline word via accent-word slot; periwinkle"`
