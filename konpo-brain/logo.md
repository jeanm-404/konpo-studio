# logo.md — the mark, the lockup, the rules of engagement

The Konpo logo as data. Two artifacts exist: the **mark** (four rounded forms) and the
**full lockup** (mark + wordmark). Geometry below is measured from the SVG masters
(`Konpo Logo.svg`, `Konpo Logo Full Light/Dark.svg`), not eyeballed.

Owner verdicts recorded **2026-07-05** (extraction session). Values without a verdict
carry `proposed: true` and await veto — surface them flagged in any UI, never hidden.

## Variants

```yaml
# @block: logo.variants
mark:
  source: "the lockup masters (Konpo Logo Full Light/Dark.svg) — symbol subpaths"
  verified: "owner direction 2026-07-05 — 'use my actual svg'"
  forms: "4 — two full circles below, two circles with crescent bites facing center above"
  note: "the standalone Konpo Logo.svg in Downloads carries an OLDER drawing (plain
         blobs, no crescents) — decommissioned as a source; regenerate that export"
lockup:
  source: "Konpo Logo Full Light.svg / Konpo Logo Full Dark.svg"
  figma: "KonpoOS 75plfKJFrtIa5Ga0nOGisl — Logo component (Configuration: Full Logo)"
  viewbox: "0 0 427 88"
  ratio: 4.853            # width : height
  mark-height: 77.5       # in lockup units
  wordmark-cap: 67.7      # ≈ 0.87 × mark height
  wordmark-x-height: 51.5 # in deck-component units (85.1-tall lockup) — clearspace unit
  mark-wordmark-gap: 62   # ≈ 0.80 × mark height
selection:
  default: lockup
  mark-only:
    proposed: true
    when: "square contexts (favicon, avatar) or lockup height would fall below min-size"
```

## Ink

Verdict: the masters' rule is the law. Deep violet on light surfaces, lavender on dark.
Text-ink, black, and white renders are misuse — the black/white PNG exports are
decommissioned. Periwinkle is never a logo ink.

Re-verified 2026-07-05 against the KonpoOS guidelines deck (Figma
75plfKJFrtIa5Ga0nOGisl, "Logo Lockup" page): the deck's Logo component ships
Black / Dark #1D1D1D / White color variants and a "Logo colors" slide teaching
black-on-light / white-on-dark. **Owner upheld the masters' rule** — those deck
variants are not legal ink and the deck slide is out of date with this file.

The violet's canonical value is the deck's `#1E003C` (owner verdict, same session).
The SVG masters in Downloads carry `#1F013D` — a stale export value, not a second
violet. Regenerate the exports when convenient.

```yaml
# @block: logo.ink
id: LOG-01
severity: block
verified: "owner verdict 2026-07-05, upheld same day vs KonpoOS deck"
on-light: "#1E003C"       # canonical deep violet — surfaces bg/main, bg/tint-*, white
on-dark: "#D8C8FF"        # lavender — surfaces bg/canvas-dark and darker
never: [text-ink, "#000000", "#1D1D1D", "#FFFFFF", periwinkle, gradients, images]
notes:
  - "masters' SVG exports read #1F013D — stale value, superseded by #1E003C"
  - "KonpoOS deck Logo variants Black/Dark/White are not legal ink; deck to be updated"
```

## Clearspace

Verdict: the KonpoOS guidelines deck's rules, per variant. Supersedes the earlier
0.8×-mark-height rule from this file's first writing (same day).

```yaml
# @block: logo.clearspace
id: LOG-02
severity: block
verified: "owner verdict 2026-07-05 — deck rules adopted"
lockup:
  unit: "wordmark x-height"
  ratio: "≈ 0.61 × lockup height (o-height 51.5 / 85.1, measured in deck component)"
symbol:
  unit: "x = ½ symbol height"
  ratio: "0.5 × symbol height"
applies: all sides
source: "KonpoOS Figma — Logo Lockup page, clearspace slides"
supersedes: "0.8 × mark height (mark→wordmark gap derivation)"
```

## Minimum sizes

```yaml
# @block: logo.min-size
id: LOG-03
severity: block
proposed: true
lockup-min-height: 16px   # digital; below this, switch to mark-only
mark-min-height: 12px
post-footer-height: 3.6cqi  # ≈ 39px at 1080-wide export
```

## Placement — post footer

Verdict: the archetype footer slot ("Konpo / konpo.studio") renders as the **full
lockup only**. No URL text — the wordmark is the attribution.

```yaml
# @block: logo.placement.post-footer
id: LOG-05
severity: block
verified: "owner verdict 2026-07-05"
render: lockup-only
url-text: none
zone: "per archetype specs — bottom, 7.4cqi margins"
align: left
height: { value: 3.6cqi, proposed: true }
```

## Product designator

Parked. The app currently pairs the lockup with a muted designator ("OS", "Studio v1")
in UI type. Stays in the product, flagged, pending verdict.

```yaml
# @block: logo.product-designator
id: LOG-06
proposed: true
parked: "owner 2026-07-05 — keep in app, no verdict yet"
pattern: "lockup + muted designator in UI type (never Duplet display), gap ≈ 0.4 × lockup height"
examples: ["Konpo OS", "Konpo Studio v1"]
```

## Misuse

```yaml
# @block: logo.misuse
id: LOG-04
severity: block
proposed: true
never:
  - recolor outside logo.ink
    (deviation, owner 2026-07-05: the mark may take the accent colour as an
    expressive accent element in a typographic composition — e.g. the Roster
    poster's middle-right mark. Periwinkle mark ink otherwise stays banned.)
  - stretch, rotate, skew, or crop either variant
  - outline, shadow, glow, or any effect
  - place on surfaces not in colors.md
  - typeset "Konpo" in Duplet as a logo substitute — the wordmark is drawn, not typed
    (exception, owner 2026-07-05: a typeset "Konpo" colophon at body size is allowed
    where the composition calls for it — e.g. the typographic wallpaper)
  - pair the wordmark with a second wordmark or partner mark without a verdict
  - violate clearspace (LOG-02) or minimum sizes (LOG-03)
```
