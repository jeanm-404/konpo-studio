import { useMemo, useState } from 'react'
import { KonpoMark } from './brainData.jsx'
import voiceMd from '../konpo-brain/voice.md?raw'
import { parseBlocks, flagLine } from './voiceBlocks.js'

const SunIcon = (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M19 5l-1.6 1.6M6.6 17.4 5 19"/>
  </svg>
)
const MoonIcon = (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20.6 14.2A8.6 8.6 0 0 1 9.8 3.4a8.6 8.6 0 1 0 10.8 10.8Z"/>
  </svg>
)

// generic readable renderer for any @block's parsed data (resilient to edits)
function BlockValue({ v }) {
  if (v == null) return null
  if (Array.isArray(v)) {
    return (
      <ul className="vp-list">
        {v.map((item, i) => (
          <li key={i}>
            {item && typeof item === 'object' ? <BlockValue v={item} /> : String(item)}
          </li>
        ))}
      </ul>
    )
  }
  if (typeof v === 'object') {
    return (
      <div className="vp-kv">
        {Object.entries(v).map(([k, val]) => (
          <div className="vp-kv__row" key={k}>
            <span className="vp-kv__key">{k}</span>
            {val && typeof val === 'object'
              ? <BlockValue v={val} />
              : <span className="vp-kv__val">{String(val)}</span>}
          </div>
        ))}
      </div>
    )
  }
  return <span className="vp-kv__val">{String(v)}</span>
}

function Panel({ id, block }) {
  if (!block) return null
  return (
    <section className="vp-panel">
      <div className="vp-panel__id">{id}</div>
      <BlockValue v={block.data ?? block.raw} />
    </section>
  )
}

export default function Voice({ theme, setTheme }) {
  const blocks = useMemo(() => parseBlocks(voiceMd), [])
  const registerKeys = useMemo(() => {
    const r = blocks['voice.registers']?.data
    return r && typeof r === 'object' ? Object.keys(r) : ['headline', 'body', 'case-study', 'product-ui', 'social']
  }, [blocks])

  const [subject, setSubject] = useState('')
  const [register, setRegister] = useState('headline')
  const [state, setState] = useState({ status: 'idle', variants: [], mock: false, note: null, error: null })

  const run = async () => {
    if (!subject.trim() || state.status === 'loading') return
    setState({ status: 'loading', variants: [], mock: false, note: null, error: null })
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ subject, mode: 'probe', register }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'generation failed')
      setState({ status: 'done', variants: data.variants || [], mock: !!data.mock, note: data.note || null, error: null })
    } catch (err) {
      setState({ status: 'error', variants: [], mock: false, note: null, error: String(err.message || err) })
    }
  }

  // panels the ticket names, in order
  const PANEL_IDS = [
    'voice.registers', 'voice.formulas', 'voice.claims',
    'voice.lexicon', 'voice.humor', 'voice.corpus',
  ]

  return (
    <div className="os-page vp">
      <header className="os-header">
        <a className="os-brand" href="#/">
          <KonpoMark size={22} />
          <span className="os-brand__name">Konpo <em>Voice</em></span>
        </a>
        <div className="os-header__controls">
          <span className="os-status"><span className="os-dot" />Playground · reads voice.md</span>
          <button className="os-theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme">
            {theme === 'light' ? MoonIcon : SunIcon}
          </button>
          <a className="os-cta" href="#/studio">Open Studio</a>
        </div>
      </header>

      <div className="vp-grid">
        {/* ---- the probe ---- */}
        <div className="vp-probe">
          <h1 className="vp-title">Say something. Hear the voice.</h1>
          <p className="vp-lede">
            A diagnostic, not an editor. Type a subject, pick a register, read three plain lines —
            each annotated with its formula and any guardrail flags. No card, no layout. A bad line
            here can only mean a bad voice.md.
          </p>

          <div className="vp-controls">
            <textarea
              className="vp-input"
              rows={2}
              placeholder="A subject or intent — e.g. brand expression, hiring, a launch"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') run() }}
            />
            <div className="vp-controls__row">
              <label className="vp-reg">
                <span>register</span>
                <select value={register} onChange={(e) => setRegister(e.target.value)}>
                  {registerKeys.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
              <button className="vp-run" onClick={run} disabled={!subject.trim() || state.status === 'loading'}>
                {state.status === 'loading' ? 'Listening…' : 'Probe the voice'}
              </button>
            </div>
          </div>

          {state.status === 'error' && <div className="vp-error">{state.error}</div>}

          {state.status === 'done' && (
            <div className="vp-readout">
              {state.variants.map((v, i) => {
                const flags = flagLine(v.line, blocks)
                return (
                  <div className="vp-variant" key={i}>
                    <div className="vp-line">&ldquo;{v.line}&rdquo;</div>
                    <div className="vp-meta">
                      formula: {v.formula || '—'} · {v.line.length} chars · register: {v.register}
                    </div>
                    <div className="vp-flags">
                      {flags.length === 0
                        ? <span className="vp-flag vp-flag--clean">✓ clean</span>
                        : flags.map((f) => (
                            <span className="vp-flag vp-flag--warn" key={f.code}>⚠ {f.code} {f.label}</span>
                          ))}
                    </div>
                  </div>
                )
              })}
              <div className="vp-note">
                {state.variants.length} lines · every variant shown, nothing dropped (002 surfaces what 001 hides)
                {state.mock ? (state.note ? ` · mock (${state.note})` : ' · mock (set ANTHROPIC_API_KEY for live)') : ''}.
              </div>
            </div>
          )}
        </div>

        {/* ---- the brain, made legible ---- */}
        <aside className="vp-panels">
          <div className="vp-panels__label">voice.md — live</div>
          {PANEL_IDS.map((id) => <Panel key={id} id={id} block={blocks[id]} />)}
        </aside>
      </div>
    </div>
  )
}
