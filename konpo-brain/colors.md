# colors.md — surfaces, text roles, and the ramps

The Konpo palette as data. Core values are extracted from konpo.studio's shipped
tokens plus the owner verdicts of 2026-07-05 (canonical violet). The measured
contrast table (AA assertions → CI) is still owed a dedicated extraction session —
until it lands, pairings below are the working truth, not yet machine-enforced.

## Palette

```yaml
# @block: colors.palette
verified: "extracted from konpo.studio tokens + owner verdicts 2026-07-05"
periwinkle: "#9680FF"     # the accent. one per composition, always doing the work
deep-violet: "#1E003C"    # canonical (owner verdict) — display text, logo ink on light
lavender: "#D8C8FF"       # logo ink on dark, display text on dark surfaces
destructive: "#D74843"    # status only — never decorative, never text (COL-05)
```

## Surfaces

```yaml
# @block: colors.surfaces
verified: "konpo.studio + studio post surfaces in production"
bg/main: "#F2F0F8"        # primary — soft lavender-white
bg/white: "#FFFFFF"
bg/tint-1: "#E4DDFB"      # light lavender tint
bg/canvas-dark: "#090909" # the black inversion — a Konpo signature, not a coincidence
bg/black: "#191919"
```

## Text roles

```yaml
# @block: colors.text
verified: "extracted from konpo.studio tokens"
on-light:
  body: "#1D1D1D"
  fade: "#6C6C6C"
  disabled: "#C1C1C1"
on-dark:
  display: "#D8C8FF"      # lavender carries display type on dark (COL-08 namespace flip)
  body: "rgba(255,255,255,0.70)"
rules:
  - "COL-04: text on periwinkle is always deep-violet"
  - "COL-05: destructive/status colors never used as text"
  - "COL-08: dark surfaces flip the semantic namespace — never hand-picked values"
```

## Gradients — the sky ramps

Two-color vertical blends on the brand palette; a movable horizon shifts the blend
midpoint. Structure adopted from the gradients.css study (2026-07-05); the study's
sky hexes were placeholders and are replaced by palette values. The four ramps walk
the brand light→dark.

```yaml
# @block: colors.gradients
id: COL-G1
proposed: true            # composed from the palette by Code, 2026-07-05 — awaiting owner veto
structure: "linear 180deg, two stops, blend midpoint = horizon (default 50%, range 25–75%)"
ramps:
  dawn:  { top: bg/main,     bottom: lavender }     # "#F2F0F8" → "#D8C8FF"
  noon:  { top: lavender,    bottom: periwinkle }   # "#D8C8FF" → "#9680FF"
  dusk:  { top: periwinkle,  bottom: deep-violet }  # "#9680FF" → "#1E003C"
  night: { top: deep-violet, bottom: bg/canvas-dark } # "#1E003C" → "#090909"
footer-ink:               # LOG-01 resolves against the bottom color
  dawn: on-light
  noon: on-light          # bottom is periwinkle — violet holds per COL-04
  dusk: on-dark
  night: on-dark
notes:
  - "no type, no imagery on gradient posts — color is the message"
  - "only palette values may appear as stops; new hexes require a colors.md edit first"
```

## Shape ramp — the corner stack

Concentric squares anchored to the bottom-right, each layer inset toward the
top-left by one step. The ramp holds the periwinkle hue and walks HSL lightness:
paper at the innermost, the accent at the middle layer, near-dark at the outermost.
A soft drop shadow separates each layer. Structure from the KonpoOS Figma study
(node 35:20678, 2026-07-05) — the study's blue hue is a placeholder.

```yaml
# @block: colors.shape-ramp
id: COL-G2
proposed: true            # recipe: owner direction 2026-07-05 (white → accent → black, stays purple)
base: periwinkle          # #9680FF = rgb(150,128,255)
inner: "#FFFFFF"          # full white — owner verdict
accent-at: "middle layer" # exactly #9680FF
outer: "#000000"          # full black — owner verdict
interpolation: >
  linear RGB through the accent — channel ratio 150:128:255 holds on the dark
  half, so every step stays purple. HSL lightness walks rejected twice: eased-S
  read navy/gray, locked-S at hue 250 jumps electric blue below the accent.
layers: { default: 9, range: [5, 13] }   # odd counts land the accent exactly
step: { default: 3, range: [2, 6], unit: "% of width per layer, top-left inset" }
shadow:
  figma: "X 30.08, Y 75.21, blur 75.21, spread 0, #000000 15%"   # authored at 2798w
  normalized: "x 1.1cqi, y 2.7cqi, blur 2.7cqi, rgba(0,0,0,0.15) per layer"
```

## Open items

- Measured contrast table with `severity: block` CI assertions — dedicated extraction session.
- Tint-2 (the brief names bg/tint-2) — not yet extracted from any source.
