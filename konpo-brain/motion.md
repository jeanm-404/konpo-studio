# `motion.md` — social

**Owns:** `konpo-brain/motion.md` · **Scope:** social content only (animated posts + identity stings).
Product/app/web UI motion is a separate file, out of scope here.
**Status:** candidate. Every value below carries `proposed: true` and awaits Konpo's veto. Nothing here is ratified yet.

Motion reveals the composition the still frame already holds. It never invents one. If a move
has to be noticed to work, it's wrong — so most of this file is about what *not* to do, and the
rest is timed to a heartbeat. Social autoplays and repeats, so everything here is authored
**loop-safe**: it resolves, holds, and returns clean. The loop is a property of the file, never
an element performing.

---

## `motion.principles`

Three words run the brand — component, heart, depth. They become three ways of moving.

- **Integral** *(from Component)* — everything grows from the component and returns to it. No move is decorative; each one is load-bearing.
- **Human** *(from Heart)* — timed to a heartbeat, not a metronome. It moves the way we talk: clear, on the level, never showing off.
- **Layered** *(from Depth)* — we move through depth. Elements resolve across Z, surface last, so structure reads before detail.

```yaml
# @block: motion.principles
proposed: true
integral:
  from: "Component"
  line: "Everything grows from the component and returns to it. Every move is load-bearing."
human:
  from: "Heart"
  line: "Timed to a heartbeat, not a metronome. It reads the way the voice reads — clear, earned, unperformed."
layered:
  from: "Depth"
  line: "We move through depth. Structure resolves before detail; the surface lands last."
```

---

## `motion.duration`

One heartbeat is the unit. A resting second (`hold: 1000ms`) is the long diastole where things
come to rest and stay readable; the quick contraction (`beat: 200ms`) is the working unit.
Social runs slower than the product chrome on purpose — more room, same family. Everything
references these names.

```yaml
# @block: motion.duration
proposed: true
unit: ms
scale:
  beat:   200    # the contraction — base working unit. ratifies product base (200ms)
  base:   400    # standard reveal — two beats. refines product large-surface (380ms) to a clean 2×beat
  reveal: 640    # hero / identity assembly
  hold:  1000    # one resting second — the settled dwell (diastole); minimum settle before any exit
inherited:
  tap: 100       # product 'fast'. available but discouraged in social — too quick to feel
notes: "No orphan values. Any timing in a render resolves to one of these names (MOT-01)."
```

---

## `motion.easing`

Heartbeat-derived. Your three curves map to three intents. The **In** curve is, by value, the
product's own standard curve — so social ratifies the chrome anchor instead of forking it. The
**During** and **Out** curves start at `0.80`: a held tension before release, which is the family's
social-only divergence. The product's `entrance` curve `cubic-bezier(0.16, 1, 0.3, 1)` is
deliberately **not** carried over — social consolidates arrivals under `standard`. No control
point exceeds `y = 1`, so nothing overshoots (MOT-07).

The advertised brand curve `cubic-bezier(0.165, 0.84, 0.44, 1)` is kept as `signature` for the
logo reveal — it's already in market, no reason to churn it. Alternative on the table: unify
`signature` to `standard` at `reveal` duration to fold the sting fully into the heartbeat family.
Konpo's call.

```yaml
# @block: motion.easing
proposed: true
version: 1
standard:   { curve: "cubic-bezier(0.40, 0.00, 0.20, 1.00)",  aka: "In",     use: "arrivals, most reveals, settles", ratifies: "product standard curve" }
transition: { curve: "cubic-bezier(0.80, 0.00, 0.20, 1.00)",  aka: "During", use: "morphs, state changes, layer & camera moves" }
exit:       { curve: "cubic-bezier(0.80, 0.00, 0.40, 1.00)",  aka: "Out",    use: "departures, outro" }
signature:  { curve: "cubic-bezier(0.165, 0.84, 0.44, 1.00)", use: "the brand reveal — logo sting, hero",
              note: "ratified from product's advertised brand curve. Alt: unify to `standard` at `reveal`." }
diverges_from: "product `entrance` cubic-bezier(0.16, 1, 0.3, 1) — not adopted for social"
family_note: "Strong ease-in (0.80) on transition/exit = the held beat before release. No overshoot: no y control point > 1."
```

---

## `motion.reveals`

How composition elements enter and come to rest. Default is `fade-rise` on `standard`/`base`.
`depth-settle` is the Layered principle made literal — an element resolves out of soft focus and
slight depth, surface last. Stagger emanates from the component (`center-out`) for devices, and
`back-to-front` for stacked compositions. Order is always defined, never random.

```yaml
# @block: motion.reveals
proposed: true
default_curve: standard
default_duration: base
patterns:
  fade-rise:    { opacity: "0→1", translateY: "S:12 / M:20 / L:28 px → 0", curve: standard,             duration: base }
  mask-wipe:    { reveal: "edge/baseline mask", direction: "up or leading-edge", curve: transition,      duration: base }
  scale-in:     { scale: "0.92→1.00", opacity: "0→1", curve: standard, duration: base,
                  note: "never below 0.90, never past 1.00 — no pop, no overshoot" }
  depth-settle: { z: "far→rest", blur: "6→0 px", scale: "1.04→1.00", curve: "transition→standard", duration: reveal,
                  note: "the Layered principle; surface resolves last" }
stagger:
  step: 80              # ~0.4 beat
  order_devices: center-out     # emanates from the component (Integral)
  order_layered: back-to-front  # Depth
  group_above: 12               # >12 elements reveal in grouped waves, not one-by-one
```

---

## `motion.identity`

The mark is four rounded forms + the wordmark. On entry the **hidden component leads**, the other
forms arrive center-out, and the mark settles in a two-beat rhythm — a *lub-dub*, not a bounce.
The wordmark reveals word-level after the forms. On exit the wordmark goes first and the forms
**collapse back toward the component**: everything returns to it. Forms never scatter.

```yaml
# @block: motion.identity
proposed: true
mark: "four rounded forms + wordmark"
intro:
  curve: signature
  duration: reveal
  hold: hold
  sequence:
    - "hidden component leads in from center (depth-settle)"
    - "three remaining forms arrive center-out (depth-settle, stagger.step)"
    - "two-beat settle — 'lub-dub': structure lands (beat), depth/accent resolves (beat). NOT a spring."
    - "wordmark reveals word-level (mask-wipe, base), offset after the forms"
outro:
  curve: exit
  duration: base
  sequence:
    - "wordmark fades (beat)"
    - "forms collapse toward the component, reverse order — surface first, component last"
  note: "everything returns to the component — and the returned frame seams straight into the next intro"
loop:
  style: return
  cycle: "component out → forms center-out → settle → hold → forms collapse to component → seam"
  seam_frame: "the component-only frame (loop boundary)"
  still_keyframe: "the settled mark, captured mid-cycle at the hold"
lengths: { intro: 640, hold: 1000, outro: 400, cycle: "≈ 8 beats" }   # ms
```

---

## `motion.device`

Where motion earns its keep. Dot devices and circle posters. Every one resolves to rest, carries
exactly one accent moment, and does not loop outside an export-designated Reel loop.

```yaml
# @block: motion.device
proposed: true
dots:
  spiral: { reveal: "phyllotaxis, center-out", each: scale-in, stagger: 80, curve: standard, loop_style: return }
  halo:   { reveal: "radial mask-wipe around the ring", curve: transition, duration: reveal, loop_style: seamless, note: "one clean rotation returns to start; slow, never a spinner" }
  rose:   { reveal: "petals back-to-front", each: depth-settle, curve: "transition→standard", duration: reveal, loop_style: return }
posters:
  grid:  { reveal: scale-in, order: center-out, stagger: 80, curve: standard, duration: base, loop_style: hold_seam }
  chain: { reveal: "travels the link path, sequential", curve: transition, duration: base, loop_style: "seamless if the chain is closed, else return" }
  venn:  { reveal: "two circles slide to overlap", curve: transition, duration: base,
           accent_moment: "the intersection resolving is the one accent", loop_style: return }
  tube:  { reveal: "telescopes with depth (depth-settle)", land: "firm 'impact' via transition ease-in",
           curve: transition, duration: reveal, loop_style: hold_seam }
rule: "one accent moment; every cycle resolves to rest; the loop is a property of the file, never an element performing"
```

---

## `motion.type`

Duplet headlines. Word- or line-level only — never per-glyph, never fly-in. And they hold long
enough to read before anything moves again.

```yaml
# @block: motion.type
proposed: true
face: "Duplet"
granularity: "word or line only — never per-glyph"
patterns:
  line: { reveal: mask-wipe, direction: up,   curve: standard, duration: base, line_step: 120 }
  word: { reveal: fade-rise,                   curve: standard, duration: beat, word_step: 80 }
min_hold:
  rule: "max(hold, 300ms × word_count)"     # MOT-06
  floor: 1500
  note: "headline sits static, fully on screen, at least this long before any exit"
  loop: "in a loop, cycle length ≥ min_hold + reveal + exit, so the headline reads once per pass"
never: ["fly-in", "letter-by-letter", "distortion", "skew"]
```

---

## `motion.accent`

The single periwinkle `#9680FF`, one moment per composition — same discipline as the still
one-accent rule. It may lead the eye. It moves once, decisively, then holds. It never flickers,
pulses, or blinks. It lands on the second beat of the settle — after the structure has arrived.

```yaml
# @block: motion.accent
proposed: true
color: "#9680FF"
count_per_composition: 1
curve: standard
duration: beat
behavior: "moves once per loop cycle, then holds. may lead the eye. never flickers, pulses, or blinks."
timing: "lands on the second beat of the settle — after structure has resolved (the 'dub')"
```

---

## `motion.never`

The taste. This is where most of the value is.

```yaml
# @block: motion.never
proposed: true
rules:
  - "the wordmark never distorts, skews, stretches, or animates letterforms"
  - "no spring or overshoot on brand marks (the four forms, the wordmark)"
  - "type never animates per-glyph; nothing flies in"
  - "the accent never flickers, pulses, or blinks"
  - "no gratuitous loops — looping is a property of the file (seamless), never an element that performs; every cycle resolves to rest"
  - "no easing on brand marks with a y control point outside [0,1] (no overshoot)"
  - "motion never invents geometry the still frame does not already contain"
  - "if a move must be noticed to work, cut it"
  - "durations and curves are never hand-typed; always referenced by token"
```

---

## `motion.export`

Per surface: format, fps, loop style, target length, and the still key-frame every motion post
also ships. Loop-safe is the default — the last frame returns to the first so the platform's
repeat shows no seam. The still is the source of truth: the frame that carries the post in a
static feed, the resolved state, and the loop reference, all one frame.

```yaml
# @block: motion.export
proposed: true
loop_default: true
note: "Social autoplays and repeats. Author every piece loop-safe: last frame returns to first, so the platform loop shows no seam."
fps: { default: 30, hero_device: 60 }
loop_styles:
  return:    "reveal in → hold → resolve back to the entry state → seam. The native style; the heartbeat is periodic. Identity, device reveals."
  hold_seam: "reveal in → long hold on the resolved composition → short dissolve (≤8 frames) back to entry. Posts where a round-trip would read fidgety."
  seamless:  "continuous cyclical motion that returns exactly to start (e.g. one halo rotation). Use sparingly; still resolves to rest, never spins to be seen."
still_keyframe:
  required: true                 # MOT-03
  frame: "resolved / settled state"
  doubles_as: "loop reference — first == last within seam tolerance"
  format: PNG
  resolution: native
surfaces:
  "4:5":  { format: ["MP4/H.264", "WebM"], length: "4–8s",  mode: loop-safe, loop_style: hold_seam }
  "1:1":  { format: ["MP4/H.264", "WebM"], length: "4–8s",  mode: loop-safe, loop_style: hold_seam }
  "9:16":
    stories: { format: ["MP4/H.264"],          length: "5–7s",  mode: loop-safe, loop_style: return }
    reels:   { format: ["MP4/H.264", "WebM"],  length: "6–12s", mode: loop-safe, loop_style: return }
loop_length: "a whole number of beats; with type present, ≥ motion.type.min_hold + reveal + exit"
seam_tolerance: "first and last frame differ by ≤ 2% (MOT-09)"
gif:
  use: "fallback only"
  note: "prefer WebM/MP4; pin #9680FF to an exact palette entry so the accent survives quantization"
```

---

## `motion.rules` — guardrails (become CI assertions)

`severity: block` ships as a hard test. `severity: warn` is a lint the studio can override with a note.

```yaml
# @block: motion.rules
proposed: true
- { id: MOT-01, severity: block, rule: "every duration resolves to a motion.duration token; never hand-typed" }
- { id: MOT-02, severity: block, rule: "every curve resolves to a motion.easing name; never inline" }
- { id: MOT-03, severity: block, rule: "every motion post ships its still key-frame export" }
- { id: MOT-04, severity: block, rule: "exactly one accent moment per composition" }
- { id: MOT-05, severity: block, rule: "the wordmark never distorts, skews, or animates letterforms" }
- { id: MOT-06, severity: block, rule: "text stays on screen ≥ motion.type.min_hold" }
- { id: MOT-07, severity: block, rule: "no easing on brand marks with a y control point outside [0,1] (no overshoot)" }
- { id: MOT-08, severity: block, rule: "type reveals at word/line granularity only; never per-glyph" }
- { id: MOT-13, severity: block, rule: "every move maps to geometry present in the still frame" }
- { id: MOT-09, severity: block, rule: "every social export is loop-safe: first and last frame match within seam tolerance (≤2%)" }
- { id: MOT-10, severity: warn,  rule: "stagger order is defined (center-out or back-to-front), never random" }
- { id: MOT-11, severity: warn,  rule: "the identity outro returns the forms to the component" }
- { id: MOT-12, severity: warn,  rule: "the accent animates only after its parent structure has settled" }
- { id: MOT-14, severity: warn,  rule: "no element loops to attract attention; every cycle resolves to rest" }
- { id: MOT-15, severity: warn,  rule: "loop length is a whole number of beats; with type present, ≥ motion.type.min_hold + reveal + exit" }
```

---

## Non-negotiables (unchanged from the brief)

Restraint over delight. The still frame is the source of truth. One accent moment. Everything named.

---

*Candidate, not a verdict. Ratify a block by dropping its `proposed: true`.*
