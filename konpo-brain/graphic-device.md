# graphic-device.md — the abstract layer

The decorative system: shapes, crops, scale. The one element allowed to bleed.
This file is a stub — the full device system (crop rules, accent policy, legal
placements per archetype) is still owed an extraction session. What's here is the
**primitive**: the atom the dot-devices are built from, driven by the identity.

Written 2026-07-05 as a seed. All `proposed`.

## Primitive

Every generative device (the dot forms) is drawn from one primitive. Its shape is
identity-driven: the corner radius is the same character the brand carries
elsewhere. Change `corner` here and every device re-renders — square, rounded,
circle — from one value.

```yaml
# @block: device.primitive
proposed: true
corner: 50          # % of the primitive half-size. 0 = square, 50 = circle. Konpo mark is round → 50.
style: solid        # solid | outline
outline-weight: 0.14  # stroke as a fraction of the primitive radius, when style = outline
ink: display        # resolves to --post-display (violet on light, lavender on dark) — never periwinkle at scale
```

## Devices

The dot forms are **mathematical** — each is a formula whose parameters are the
tweakable controls. Positions come from the equation; the primitive above decides
how each dot is drawn.

```yaml
# @block: device.forms
proposed: true
spiral:
  law: "Vogel phyllotaxis — theta = n*angle, r = spread*sqrt(n)"
  params: [count, angle, dot]
  note: "angle 137.5deg (golden, 360/phi^2) packs evenly; move it and arms lock into spokes"
halo:
  law: "concentric rings — dots-per-ring proportional to radius, size grows outward"
  params: [rings, density, hollow, dot]
  note: "the hollow center is the inner radius; outer rings carry the mass"
rose:
  law: "rhodonea — r = R*cos(k*theta)"
  params: [petals, points, dot]
  note: "odd k -> k petals; even k -> 2k petals"
```

## Circle forms

A second device family: pure line-circle compositions (ref: the Unit8 poster
series). Each form is a geometric metaphor that carries **one value word** from
voice.md → `voice.values` — the shape represents the value. Hairline rings in
`--post-display`; one accent fill (`--post-accent`) per composition is the single
highlight. Lockup top-left, the value word anchors the bottom. No tagline, no URL.

```yaml
# @block: device.circle-forms
proposed: true
grid:  { law: "tangent NxM ring grid; the circles nearest center fill as one accent cluster", value: craft }
chain: { law: "overlapping-neighbour mesh; overlap% drives the interlock", value: cohesion }
venn:  { law: "k big circles on a small ring so they overlap (vesica); r sized from overlap", value: partnership }
tube:  { law: "circles marching on a diagonal with taper — an extruded cylinder", value: momentum }
```

## Owed (extraction session)

- The abstract shape system beyond dots, and its relationship to the mark.
- Accent policy: one per composition; when the device may carry periwinkle.
- Crop and scale rules — decorative may bleed, content may not.
- Legal placements per archetype.
