// Brain markdown — the written .md files, helpers, and a lightweight renderer.
// Rendered inline in the Brain page drawer (the side panel), next to the desc.
import logoMd from '../konpo-brain/logo.md?raw'
import colorsMd from '../konpo-brain/colors.md?raw'
import voiceMd from '../konpo-brain/voice.md?raw'
import deviceMd from '../konpo-brain/graphic-device.md?raw'
import motionMd from '../konpo-brain/motion.md?raw'

const FILES = [
  { id: 'logo', file: 'logo.md', raw: logoMd },
  { id: 'colors', file: 'colors.md', raw: colorsMd },
  { id: 'voice', file: 'voice.md', raw: voiceMd },
  { id: 'device', file: 'graphic-device.md', raw: deviceMd },
  { id: 'motion', file: 'motion.md', raw: motionMd },
]
const BY_ID = Object.fromEntries(FILES.map((f) => [f.id, f]))

// pieces (by id) that have a written file — used to light up the cards/drawer
export const FILE_IDS = new Set(FILES.map((f) => f.id))
export const rawFor = (id) => (BY_ID[id] ? BY_ID[id].raw : '')
export const fileFor = (id) => (BY_ID[id] ? BY_ID[id].file : '')
export const metaFor = (id) => {
  const f = BY_ID[id]
  if (!f) return ''
  const lines = f.raw.split('\n').length
  const blocks = (f.raw.match(/#\s*@block:/g) || []).length
  return `${lines} lines · ${blocks} @block${blocks === 1 ? '' : 's'}`
}

/* ---- a small, defensive markdown renderer ---- */
// inline: `code` and **bold**
function inline(text) {
  const parts = []
  const re = /(`[^`]+`|\*\*[^*]+\*\*)/g
  let last = 0
  let m
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    const t = m[0]
    if (t[0] === '`') parts.push(<code key={k++} className="md-ic">{t.slice(1, -1)}</code>)
    else parts.push(<strong key={k++}>{t.slice(2, -2)}</strong>)
    last = m.index + t.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export function Markdown({ src }) {
  const lines = (src || '').split('\n')
  const out = []
  let i = 0
  let k = 0
  while (i < lines.length) {
    const line = lines[i]
    // fenced code block — where the @block YAML lives
    if (line.trimStart().startsWith('```')) {
      const buf = []
      i++
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) { buf.push(lines[i]); i++ }
      i++ // closing fence
      const block = buf.join('\n')
      const isBlock = /@block:/.test(block)
      out.push(
        <pre key={k++} className={'md-code' + (isBlock ? ' md-code--block' : '')}>
          <code>{block}</code>
        </pre>
      )
      continue
    }
    // heading (# .. ####) — shifted one level down to sit under the drawer title
    const h = line.match(/^(#{1,4})\s+(.*)$/)
    if (h) {
      const lvl = h[1].length
      const Tag = `h${Math.min(lvl + 1, 6)}`
      out.push(<Tag key={k++} className={`md-h md-h${lvl}`}>{inline(h[2])}</Tag>)
      i++
      continue
    }
    // unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''))
        i++
      }
      out.push(<ul key={k++} className="md-ul">{items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ul>)
      continue
    }
    // blank
    if (line.trim() === '') { i++; continue }
    // paragraph — gather until a blank line or the next block
    const buf = [line]
    i++
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !lines[i].trimStart().startsWith('```') &&
      !/^#{1,4}\s/.test(lines[i])
    ) { buf.push(lines[i]); i++ }
    out.push(<p key={k++} className="md-p">{inline(buf.join(' '))}</p>)
  }
  return out
}
