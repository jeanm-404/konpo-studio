// Generation core — shared by api/generate.js (Vercel) and the Vite dev
// middleware. Two modes:
//   generate(subject)          -> Ticket 001: headline register, accentWord,
//                                 drops constraint-violating variants.
//   probe(subject, register)   -> Ticket 002: register-parameterized, no accent,
//                                 returns EVERY variant unfiltered (flags shown
//                                 in the UI, not dropped here).
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

// voice.md is read from disk at call time so edits reflect live (local dev) and
// on redeploy (prod — vercel.json bundles konpo-brain/**). Fallback if unreadable.
const VOICE_FALLBACK = `Konpo voice: confident, direct, slightly cocky but earned.
Short sentences. Periods do work. State the outcome, never the aspiration.
Reach for a named formula: corrective-flip, time-compression, good-great-escalation,
what-it-is, anaphora-triple, dry-aside. Punch at the category, never a competitor.`

function loadVoice() {
  try {
    const p = join(dirname(fileURLToPath(import.meta.url)), '..', 'konpo-brain', 'voice.md')
    return readFileSync(p, 'utf8')
  } catch {
    return VOICE_FALLBACK
  }
}

const BANNED = [
  'empower', 'unleash', 'revolutionize', 'leverage', 'seamless', 'elevate',
  'unlock', 'supercharge', 'game-changing', 'cutting-edge', 'synergy',
  'passionate', 'innovative',
]
const FORMULAS = 'corrective-flip, time-compression, good-great-escalation, what-it-is, anaphora-triple, dry-aside'

const REGISTER_HINT = {
  headline: 'headline. Maximum compression, <=90 chars, one idea. Confidence implied not performed.',
  body: 'body. 1-2 sentences, concrete outcome, no hype.',
  'case-study': 'case-study. 3-5 sentences, past tense, a number or a shift lands the result.',
  'product-ui': 'product-ui microcopy. Terse and functional; name the action or state; never sell.',
  social: 'social caption. 1-2 short lines, dry over eager.',
}

function systemPrompt(subject, { register = 'headline', accent = true } = {}) {
  const outShape = accent
    ? '{ "variants": [ { "headline": string, "accentWord": string|null, "formula": string } ] }'
    : '{ "variants": [ { "line": string, "formula": string } ] }'
  return `${loadVoice()}

---
GENERATION CONSTRAINTS (these override anything ambiguous above):
- Register: ${REGISTER_HINT[register] || REGISTER_HINT.headline}
- Reach for a named formula: ${FORMULAS}. Name which you used.
- Banned, never: ${BANNED.join(', ')}.
- No em-dashes. Parentheses or a period instead.
- No exclamation marks.
- Punch at the category ("agencies"), never a named competitor.
${accent ? '- accentWord must be an exact substring of the headline, or null. At most one.\n' : ''}- Return ONLY valid JSON matching ${outShape}. Exactly 3 variants. No prose, no markdown fences.

USER SUBJECT: "${subject}"`
}

function stripFences(raw) {
  let text = (raw || '').trim()
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  return fence ? fence[1].trim() : text
}

// Ticket 001: parse + drop hard-constraint violations
export function parseAndFilter(rawText) {
  let data
  try { data = JSON.parse(stripFences(rawText)) } catch { return { variants: [], dropped: 0, parseError: true } }
  const raw = Array.isArray(data?.variants) ? data.variants : []
  const kept = []
  let dropped = 0
  for (const v of raw) {
    const headline = typeof v?.headline === 'string' ? v.headline.trim() : ''
    const accentWord = typeof v?.accentWord === 'string' && v.accentWord ? v.accentWord : null
    const formula = typeof v?.formula === 'string' ? v.formula : ''
    const lower = headline.toLowerCase()
    const bad =
      !headline || headline.length > 90 ||
      headline.includes('—') || headline.includes('!') ||
      BANNED.some((b) => lower.includes(b)) ||
      (accentWord && !headline.includes(accentWord))
    if (bad) { dropped += 1; continue }
    kept.push({ headline, accentWord, formula })
  }
  return { variants: kept, dropped }
}

// Ticket 002: parse but keep EVERY variant (flagging happens in the UI)
function parseProbe(rawText, register) {
  let data
  try { data = JSON.parse(stripFences(rawText)) } catch { return { variants: [], parseError: true } }
  const raw = Array.isArray(data?.variants) ? data.variants : []
  const variants = raw
    .map((v) => ({
      line: (typeof v?.line === 'string' ? v.line : v?.headline || '').trim(),
      formula: typeof v?.formula === 'string' ? v.formula : '',
      register,
    }))
    .filter((v) => v.line)
  return { variants }
}

// ---- mocks (loop demoable before ANTHROPIC_API_KEY). Register-varied so
// switching register visibly changes output; one line per set carries an
// em-dash so the flag readout is visible without a live key.
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1)

function mockCard(subject) {
  const s = (subject || 'your brand').trim().replace(/\.$/, '')
  const variants = [
    { headline: `${cap(s)} takes years. We design it overnight.`, accentWord: 'overnight', formula: 'corrective-flip' },
    { headline: `Good ${low(s)} ships. Great ${low(s)} compounds.`, accentWord: 'compounds', formula: 'good-great-escalation' },
    { headline: `${cap(s)} is an unfair advantage.`, accentWord: 'unfair', formula: 'what-it-is' },
  ]
  return { ...parseAndFilter(JSON.stringify({ variants })), mock: true }
}

function mockProbe(subject, register) {
  const s = (subject || 'your brand').trim().replace(/\.$/, '')
  const byReg = {
    headline: [
      { line: `${cap(s)} takes years. We design it overnight.`, formula: 'corrective-flip' },
      { line: `Studios move fast. Agencies move decks.`, formula: 'corrective-flip' },
      { line: `${cap(s)} — the unfair advantage.`, formula: 'what-it-is' }, // em-dash flags VOX-03
    ],
    body: [
      { line: `${cap(s)} is where credibility is built. We build it faster than it should be possible.`, formula: 'time-compression' },
      { line: `Most agencies treat ${low(s)} as a deliverable. We treat it as leverage.`, formula: 'corrective-flip' }, // "leverage" flags VOX-01
      { line: `The work speaks. ${cap(s)} is how it carries.`, formula: 'what-it-is' },
    ],
    'case-study': [
      { line: `They came to us with ${low(s)} that read as generic. We rebuilt the system in six weeks. Conversion moved 34 percent and the brand finally looked like the company behind it.`, formula: 'time-compression' },
      { line: `The old ${low(s)} was three vendors and no throughline. We made one surface. Trust followed.`, formula: 'anaphora-triple' },
      { line: `${cap(s)} was the blocker. Now it's the reason they win the room.`, formula: 'good-great-escalation' },
    ],
    'product-ui': [
      { line: `Generate ${low(s)}`, formula: 'what-it-is' },
      { line: `No ${low(s)} yet. Start here.`, formula: 'what-it-is' },
      { line: `${cap(s)} saved`, formula: 'what-it-is' },
    ],
    social: [
      { line: `${cap(s)} takes years. We design it overnight.`, formula: 'corrective-flip' },
      { line: `Awards? Just a bonus.`, formula: 'dry-aside' },
      { line: `We do ${low(s)}. Awards are just a bonus — obviously.`, formula: 'dry-aside' }, // em-dash flags VOX-03
    ],
  }
  const set = byReg[register] || byReg.headline
  return { variants: set.map((v) => ({ ...v, register })), mock: true }
}

async function callModel(subject, systemText) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const msg = await client.messages.create({
    model: 'claude-sonnet-5',
    max_tokens: 1000,
    thinking: { type: 'disabled' },
    system: systemText,
    messages: [{ role: 'user', content: subject || '' }],
  })
  if (msg.stop_reason === 'refusal') return { refused: true }
  const block = msg.content.find((b) => b.type === 'text')
  return { text: block ? block.text : '' }
}

export async function generate(subject) {
  if (!process.env.ANTHROPIC_API_KEY) return mockCard(subject)
  try {
    const r = await callModel(subject, systemPrompt(subject, { register: 'headline', accent: true }))
    if (r.refused) return { variants: [], dropped: 0, refused: true }
    return { ...parseAndFilter(r.text), mock: false }
  } catch (err) {
    return { ...mockCard(subject), note: `live call failed (${String(err?.message || err).split('\n')[0].slice(0, 120)})` }
  }
}

export async function probe(subject, register = 'headline') {
  if (!process.env.ANTHROPIC_API_KEY) return mockProbe(subject, register)
  try {
    const r = await callModel(subject, systemPrompt(subject, { register, accent: false }))
    if (r.refused) return { variants: [], refused: true }
    return { ...parseProbe(r.text, register), mock: false }
  } catch (err) {
    return { ...mockProbe(subject, register), note: `live call failed (${String(err?.message || err).split('\n')[0].slice(0, 120)})` }
  }
}
