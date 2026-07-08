// Parse konpo-brain/voice.md into @block objects, and flag a line against the
// VOX pattern set. Used by the Voice Playground (Ticket 002). voice.md is
// imported ?raw so edits hot-reload the panels and the flagger's banned list.
import yaml from 'js-yaml'

// Extract fenced ```yaml blocks whose first line is "# @block: <id>".
// Returns { id: { data, raw } }.
export function parseBlocks(md) {
  const out = {}
  const re = /```ya?ml\s*\n([\s\S]*?)```/g
  let m
  while ((m = re.exec(md))) {
    const bodyLines = m[1].split('\n')
    const idLine = bodyLines[0].match(/^#\s*@block:\s*(\S+)/)
    if (!idLine) continue
    const id = idLine[1]
    const raw = bodyLines.slice(1).join('\n')
    let data = null
    try { data = yaml.load(raw) } catch { data = null }
    out[id] = { data, raw: raw.trim() }
  }
  return out
}

// ---- VOX flaggers (Ticket 002 set only). Each returns a flag string or null.
const PROFANITY = ['shit', 'fuck', 'damn', 'ass', 'bastard', 'crap']
const ASPIRATION_OPENERS = ['imagine', 'unlock', 'discover', 'unleash', 'empower', 'transform', 'dream', 'envision']

// banned list is read live from voice.md's lexicon block (falls back to a default)
const DEFAULT_BANNED = [
  'empower', 'unleash', 'revolutionize', 'leverage', 'seamless', 'elevate',
  'unlock', 'supercharge', 'game-changing', 'cutting-edge', 'synergy',
  'passionate', 'innovative',
]

export function bannedFrom(blocks) {
  const w = blocks?.['voice.lexicon']?.data?.banned?.words
  return Array.isArray(w) && w.length ? w.map(String) : DEFAULT_BANNED
}

// Returns [{ code, label }] — empty means "clean".
export function flagLine(line, blocks) {
  const flags = []
  const lower = line.toLowerCase()
  const banned = bannedFrom(blocks)
  const hit = banned.find((b) => lower.includes(String(b).toLowerCase()))
  if (hit) flags.push({ code: 'VOX-01', label: `banned word "${hit}"` })
  if (line.includes('—')) flags.push({ code: 'VOX-03', label: 'em-dash' })
  if (line.includes('!')) flags.push({ code: 'VOX-04', label: 'exclamation' })
  const firstWord = lower.replace(/^[^a-z]+/, '').split(/\s+/)[0]
  if (ASPIRATION_OPENERS.includes(firstWord)) flags.push({ code: 'VOX-05', label: `aspiration opener "${firstWord}"` })
  const prof = PROFANITY.find((p) => new RegExp(`\\b${p}\\b`, 'i').test(line))
  if (prof) flags.push({ code: 'VOX-06', label: 'profanity' })
  const competitors = (blocks?.['voice.competitors']?.data?.names) || []
  const comp = (Array.isArray(competitors) ? competitors : []).find((n) => new RegExp(`\\b${n}\\b`, 'i').test(line))
  if (comp) flags.push({ code: 'VOX-10', label: `named competitor "${comp}"` })
  return flags
}
