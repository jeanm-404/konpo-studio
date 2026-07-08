# voice.md — how Konpo sounds

The brand's voice as data: principles, the formulas a headline is built from, the
lexicon that is forbidden, the rules that ship as guardrails, and the claims bank
generation reaches for before writing anything new.

Drafted 2026-07-05 from konpo.studio's shipped copy + the Ticket-001 constraints.
**This is a `proposed` file in full** — voice is the owner's to ratify. The human
test for the generation loop is "the owner reads the output as Konpo's own"; that
judgement is made against this file, so read it as a candidate, not a verdict.

## Principles

```yaml
# @block: voice.principles
proposed: true
stance: "Confident, direct, slightly cocky — but earned."
sentences: "Short. Periods do work."
words: "Plain. Occasional dry humor. State the outcome, never the aspiration."
compression: "Maximum. Confidence is implied, not performed."
```

## Registers

The five registers the voice speaks in. Default: headline.

```yaml
# @block: voice.registers
headline:
  proposed: true
  use: "post headlines — the compressed line"
  rule: "<=90 chars, shorter is better; one idea; no throat-clearing; period does work"
body:
  proposed: true
  use: "supporting sentences, subheads, captions"
  rule: "1-2 sentences; concrete outcome; states what happened, not what's hoped"
case-study:
  proposed: true
  use: "narrative — what the problem was, what we did, what changed"
  rule: "3-5 sentences; past tense; a number or a shift lands the result; no adjectives doing a verb's job"
product-ui:
  proposed: true    # was pending — drafted here, still awaiting owner veto
  use: "microcopy — buttons, labels, empty states, tooltips"
  rule: "terse and functional; name the action or the state; never sell inside the UI; sentence case"
social:
  proposed: true
  use: "a caption or post line — looser than a headline, still Konpo"
  rule: "1-2 short lines; dry over eager; a claim or an observation, never a hashtag pile"
```

## Formulas

The named shapes a headline is built from. Generation must reach for one and name it.

```yaml
# @block: voice.formulas
proposed: true
corrective-flip:
  shape: "State the slow/expensive truth, then flip it."
  example: "Credibility takes years. We design it overnight."
time-compression:
  shape: "Collapse a long timeline into an instant."
  example: "Years of trust. One overnight."
good-great-escalation:
  shape: "Name the baseline, then raise it past expectation."
  example: "Good design ships. Great design compounds."
what-it-is:
  shape: "Say plainly what the thing is or is for."
  example: "The Strength Machine for Modern Life."
anaphora-triple:
  shape: "Three clauses, same opening, rising."
  example: "One studio. One surface. One language."
dry-aside:
  shape: "A flat, understated line that undercuts the boast."
  example: "Awards? Just a bonus."
```

## Lexicon

```yaml
# @block: voice.lexicon
banned:
  severity: block
  proposed: true
  words: [empower, unleash, revolutionize, leverage, seamless, elevate, unlock,
          supercharge, game-changing, cutting-edge, synergy, passionate, innovative]
house-terms:
  proposed: true
  words: [craft, surface, system, unfair advantage, overnight, editorial,
          discipline, category, full-stack, the work]
cta-whitelist:
  proposed: true
  allowed: ["See the work", "Start here", "Read on", "Get in touch", "Book a call"]
```

## Values

The one-word values the studio stands on. A value is always **one word** — if it
needs two, it isn't compressed enough yet. `words` is the full set (the roster
poster reels through it); `forms` binds four of them to the circle-device forms —
there the shape is the metaphor and the word is the value.

```yaml
# @block: voice.values
proposed: true          # candidate values — owner's to ratify.
words: [craft, discipline, rigor, restraint, clarity, cohesion, precision,
        momentum, partnership, range, taste, speed, editorial, system,
        candor, conviction, focus, resolve, ambition, surface]
forms:                  # graphic-device.md circle form -> the value it carries
  grid: craft           # built from parts, no shortcuts
  chain: cohesion       # one system, interlocked
  venn: partnership     # shared ground; design with, not for
  tube: momentum        # fast and compounding
```

## Rules

The guardrails. `severity: block` rules are enforced pre-render (drop the variant)
and, later, as live chips in the editor.

```yaml
# @block: voice.rules
VOX-01: { id: banned-words, severity: block, rule: "no word from voice.lexicon.banned" }
VOX-02: { id: cta-whitelist, severity: warn, rule: "CTAs come from voice.lexicon.cta-whitelist" }
VOX-03: { id: em-dash, severity: block, rule: "no em-dashes; a period or parentheses instead" }
VOX-04: { id: exclamation, severity: block, rule: "no exclamation marks in the headline register" }
VOX-05: { id: aspiration-openers, severity: warn, rule: "don't open on aspiration verbs (imagine, unlock, discover)" }
VOX-06: { id: profanity, severity: block, rule: "no profanity" }
VOX-10: { id: category-not-competitor, severity: block, rule: "punch at the category ('agencies'), never a named competitor" }
```

## Humor

Dry, understated, earned. Humor undercuts the boast, never performs. One per
composition at most. If it needs an exclamation mark it isn't the joke.

```yaml
# @block: voice.humor
proposed: true
mode: "dry aside, deadpan, self-aware"
allowed: "undercut a claim you've earned; a flat line after a big one"
never: "puns, wink-wink, exclamation-driven, jokes at the client's expense"
examples:
  - "Awards? Just a bonus."
  - "Credibility takes years. We design it overnight."
```

## Corpus

The voice made legible by example. `pairs` are on-voice vs off-voice with the
reason; `never` are lines that must never ship. This is the calibration set —
read it to feel the line the voice walks.

```yaml
# @block: voice.corpus
proposed: true
pairs:
  - on: "Credibility takes years. We design it overnight."
    off: "We empower brands to unlock their full potential."
    why: "concrete outcome + dry flip vs stacked banned words"
  - on: "Design is an unfair advantage."
    off: "Design is a game-changing, innovative differentiator."
    why: "one claim, said plainly, vs three hype words for one idea"
  - on: "Studios move fast. Agencies move decks."
    off: "Unlike [Competitor], we actually ship."
    why: "punch at the category vs a named competitor (VOX-10)"
  - on: "One studio. One surface. One language."
    off: "A seamless, synergistic, end-to-end brand journey."
    why: "anaphora-triple with real nouns vs a hype run-on"
never:
  - "Let's revolutionize your brand together."
  - "Elevate your business to the next level."
  - "We're passionate about seamless experiences."
```

## Claims bank

Approved lines. Generation reaches here **before** writing anything new (claims-first).

```yaml
# @block: voice.claims
proposed: true
claims:
  - "Credibility takes years. We design it overnight."
  - "Design is an unfair advantage."
  - "The Strength Machine for Modern Life."
  - "Designing for the world's leading LLMs."
  - "Awards? Just a bonus."
  - "One studio. One surface. One language."
```
