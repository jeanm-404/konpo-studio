# Brief — `motion.md` (socials)

**For:** motion designer · **From:** Konpo · **Owns:** `konpo-brain/motion.md`
**Scope:** social content only — animated posts + identity stings. Product/app UI motion
is a later file, out of scope here.
**Status today:** phase 2, empty. This brief is the input; a filled `motion.md` is the output.

---

## The ask, in one line

Define **how Konpo's social content moves** — durations, easings, and reveal patterns —
as a small, machine-readable file the studio renders against. Not a showreel. A system.

## Scope — socials, nothing else

In:
- **Animated posts** — the square/portrait feed (4:5, 1:1) and Stories/Reels (9:16).
- **Identity stings** — how the mark and wordmark enter and leave a clip (intro / outro).
- **Device + gradient + type motion** — the dot devices, circle posters, sky ramps, and
  Duplet headlines animating for export.

Out:
- Product / app / web UI motion (hovers, page transitions, component states). Separate
  file, later. Don't spend time here.

## Read these first (30 min)

Konpo OS is a constrained brand-expression editor. The **brain** is its input layer: the
brand as data, one file per discipline. Before designing anything, read:

- **`konpo-brain/voice.md`** — the north star. Motion must *feel* like the voice reads:
  *"Confident, direct, slightly cocky — but earned."* *"Confidence is implied, not
  performed."* → **restrained, precise, earned. Nothing performs. Nothing bounces to be liked.**
- **`konpo-brain/logo.md`** — the mark is four rounded forms + the wordmark. Identity
  motion animates *these* parts.
- **`konpo-brain/colors.md`** — surfaces, the periwinkle accent `#9680FF` (one per
  composition), the sky gradient ramps, the corner stack.
- **`konpo-brain/graphic-device.md`** — the dot devices (spiral / halo / rose) and the
  circle posters (grid / chain / venn / tube). These are the things built to move.
- The live studio (`#/studio`) and **konpo.studio** — feel the still state first.

## How to deliver it — the format is the constraint

The brain is **data, not prose.** Every fact lives in a fenced YAML `@block` a parser
reads; humans read the prose around it. Three standing rules:

1. **Tokens win over prose.** Name every duration and every curve. No "roughly medium."
2. **Rules become tests.** Anything marked `severity: block` ships as a CI assertion.
3. **Verified state only.** Confirmed values are real; everything else carries
   `proposed: true` and awaits Konpo's veto. Flag, never hide.

Deliver `motion.md` as prose + `@block` YAML. Skeleton so the format is unambiguous:

```yaml
# @block: motion.easing
proposed: true
standard:  { curve: "cubic-bezier(0.4, 0, 0.2, 1)",       use: "most reveals" }
entrance:  { curve: "cubic-bezier(0.16, 1, 0.3, 1)",      use: "elements arriving" }
signature: { curve: "cubic-bezier(0.165, 0.84, 0.44, 1)", use: "the brand reveal — logo, hero" }
# every curve is named, versioned, and referenced by name elsewhere in the file
```

## Anchors — what already moves

The product chrome already has a motion vocabulary. Treat it as the **feel to align with
or consciously diverge from** — social has more room, but the family should be recognizable:

- **Durations in use:** `100ms` (fast), `200ms` (base), `380ms` (large surfaces).
- **Curves in use:** `cubic-bezier(0.4, 0, 0.2, 1)`, `cubic-bezier(0.16, 1, 0.3, 1)`.
- **The advertised brand curve:** the Motion card already shows
  `0.4s · cubic-bezier(0.165, 0.84, 0.44, 1)` as the signature reveal. Ratify, refine, or replace.

## What the file must define (the `@block`s to fill)

1. `motion.principles` — 3–4 one-liners. How the brand moves, in the compressed voice.
2. `motion.duration` — the **named duration scale** as tokens (e.g. `beat / base / reveal
   / hold`) with values. Everything references these names.
3. `motion.easing` — the **named, versioned easing family** (curves above). One curve per intent.
4. `motion.reveals` — the **named entrance/settle patterns**: how composition elements
   enter and come to rest (fade-rise, mask-wipe, scale-in, stagger). Include stagger step + order.
5. `motion.identity` — the **logo/mark sting**: how the four forms assemble and settle on
   entry, and the outro. Intro + outro lengths.
6. `motion.device` — how the **dot devices and circle posters** animate: the phyllotaxis
   spiral, the halo, the tube "impact," the venn overlap. This is where motion earns its keep.
7. `motion.type` — how **Duplet headlines** reveal. Never letter-by-letter; never fly-in.
   Word/line-level at most, and the **minimum on-screen hold so it stays readable.**
8. `motion.accent` — how the single periwinkle accent behaves in motion (it may lead the
   eye; it never flickers). One accent moment per composition — same discipline as color.
9. `motion.never` — **what never animates.** The wordmark never distorts; no spring
   overshoot on brand marks; no gratuitous loops; type never animates letterforms. This is the taste.
10. `motion.export` — the **social delivery spec**: per surface (4:5, 1:1, 9:16), the
    format (MP4 / WebM / GIF), fps, **loop vs one-shot**, target length, and the **still
    key-frame** every motion post also ships (the frame that carries it in a static feed).

## Guardrails to draft (they become tests)

- `MOT-01` durations come from `motion.duration`, never hand-typed
- `MOT-02` curves come from `motion.easing` by name, never inline
- `MOT-03` every motion post ships its **still key-frame** export
- `MOT-04` one accent moment per composition (mirrors the one-accent still rule)
- `MOT-05` the wordmark never distorts, skews, or animates letterforms
- `MOT-06` text holds long enough to read — define the minimum on-screen time
- …propose the rest.

## Non-negotiables

- **Restraint over delight.** If a motion needs to be noticed to work, it's wrong.
- **The still frame is the source of truth.** Motion reveals the composition that already
  exists; it never invents a new one.
- **One accent moment.** Same discipline as color.
- **Everything named.** No orphan values.

## Deliverables & "done"

1. `konpo-brain/motion.md` — every `@block` above filled, unratified values flagged `proposed: true`.
2. The **easing curves as real values** (cubic-beziers or Lottie), plus a one-screen demo
   playing each named curve so Konpo can feel them side by side.
3. Three **sample exports** proving the system, each rendered for **a 4:5 feed post and a
   9:16 story**: (a) the **logo sting**, (b) **one post reveal** (pick a circle poster),
   (c) **one gradient/sky transition** — each with its still key-frame.
4. A short rationale note per principle — one line, voice-matched.

Ship it as a candidate, not a verdict. Konpo ratifies, then it's the brand.
