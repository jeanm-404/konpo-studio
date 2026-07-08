import { useEffect, useState } from 'react'
import { PIECES, STATUS_META, BLOCK_SAMPLE } from './brainData.jsx'
import { Markdown, FILE_IDS, rawFor, fileFor, metaFor } from './BrainFiles.jsx'
import KonpoLogo from './KonpoLogo.jsx'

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
const CloseIcon = (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
    <path d="m6 6 12 12M18 6 6 18"/>
  </svg>
)

function Badge({ status }) {
  return (
    <span className={`os-badge os-badge--${status}`}>
      <span className="os-dot" />
      {STATUS_META[status].label}
    </span>
  )
}

function Drawer({ piece, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const hasFile = piece && FILE_IDS.has(piece.id)
  return (
    <>
      <div className={'os-scrim' + (piece ? ' is-open' : '')} onClick={onClose} />
      <aside className={'os-drawer' + (piece ? ' is-open' : '')} aria-hidden={!piece}>
        {piece && (
          <>
            <div className="os-drawer__head">
              <span className="os-drawer__file">konpo-brain/{hasFile ? fileFor(piece.id) : piece.file}</span>
              <button className="os-drawer__close" onClick={onClose} aria-label="Close">{CloseIcon}</button>
            </div>
            <div className="os-drawer__body">
              <Badge status={piece.status} />
              <h2>{piece.name}</h2>
              <p>{piece.description}</p>

              <div className="os-drawer__label">What lives here</div>
              <ul className="os-drawer__list">
                {piece.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>

              {piece.rules.length > 0 && (
                <>
                  <div className="os-drawer__label">Guardrails — enforced live in the editor</div>
                  <div className="os-drawer__chips">
                    {piece.rules.map((r) => <span className="os-chip" key={r}>{r}</span>)}
                  </div>
                </>
              )}

              {/* the written file, rendered inline next to the description */}
              {hasFile && (
                <>
                  <div className="os-drawer__label">
                    The file<span className="os-drawer__file-meta">{metaFor(piece.id)}</span>
                  </div>
                  <div className="os-md">
                    <Markdown src={rawFor(piece.id)} />
                  </div>
                </>
              )}

              {piece.id === 'voice' ? (
                <div className="os-mini">
                  <h4>Voice playground</h4>
                  <p>A diagnostic that exposes this file and flags every line the voice produces — calibrate voice.md with no card in the way.</p>
                  <a className="os-mini__btn" href="#/voice">Open playground →</a>
                </div>
              ) : piece.id === 'motion' ? (
                <div className="os-mini">
                  <h4>Feel it</h4>
                  <p>The easing lab and three loop-safe proofs — the four curves side by side, then each proof resolving and returning with no seam.</p>
                  <a className="os-mini__btn" href="/motion-demo.html" target="_blank" rel="noreferrer">Open the demo →</a>
                </div>
              ) : piece.id === 'layouts' ? (
                <div className="os-mini">
                  <h4>Mini editor</h4>
                  <p>Layouts already has one — the Studio reads the archetypes as it composes. This file is still owed.</p>
                  <a className="os-mini__btn" href="#/studio">Open Studio →</a>
                </div>
              ) : !hasFile ? (
                <div className="os-mini">
                  <h4>Mini editor</h4>
                  <p>Every brain file gets its own editor — read the file, tune the values, watch the guardrails react. This one is on the bench.</p>
                  <span className="os-mini__btn" aria-disabled="true">Coming soon</span>
                </div>
              ) : null}
            </div>
          </>
        )}
      </aside>
    </>
  )
}

export default function Brain({ theme, setTheme, initialOpen = null }) {
  const [openId, setOpenId] = useState(initialOpen)
  useEffect(() => {
    if (initialOpen) setOpenId(initialOpen)
  }, [initialOpen])
  const piece = PIECES.find((p) => p.id === openId) || null
  const liveCount = PIECES.filter((p) => p.status === 'live').length
  const writeCount = PIECES.filter((p) => p.status === 'write').length
  const phase2Count = PIECES.filter((p) => p.status === 'phase2').length

  return (
    <div className="os-page">
      <header className="os-header">
        <a className="os-brand" href="#/">
          <KonpoLogo height={19} />
          <span className="os-brand__name"><em>OS</em></span>
        </a>
        <div className="os-header__controls">
          <span className="os-status">
            <span className="os-dot" />
            Brain v0 — {liveCount} of {PIECES.length} in
          </span>
          <button className="os-theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme">
            {theme === 'light' ? MoonIcon : SunIcon}
          </button>
          <a className="os-cta" href="#/studio">Open Studio</a>
        </div>
      </header>

      <section className="os-hero">
        <div className="os-hero__copy">
          <h1>The brain writes<br />the <em>brand</em>.</h1>
          <p>
            Konpo OS is a constrained brand-expression editor. The brain is its input layer —
            the brand as data, one file per discipline. Editors read the brain.
            You edit content, never brand.
          </p>
          <div className="os-hero__actions">
            <button className="os-hero__btn" onClick={() => setOpenId('logo')}>
              Read the {FILE_IDS.size} files →
            </button>
          </div>
        </div>
        <div className="os-meter" role="group" aria-label="Brain completeness">
          <span className="os-meter__count">
            <strong>{liveCount}</strong> of {PIECES.length} files in the brain
          </span>
          <div className="os-meter__track">
            {PIECES.map((p) => (
              <button
                key={p.id}
                className={`os-meter__seg os-meter__seg--${p.status}`}
                title={`${p.file} — ${STATUS_META[p.status].label}`}
                aria-label={`${p.file} — ${STATUS_META[p.status].label}`}
                onClick={() => setOpenId(p.id)}
              />
            ))}
          </div>
          <span className="os-meter__rest">
            {writeCount} to write · {phase2Count} phase 2
          </span>
        </div>
      </section>

      <main className="os-grid">
        {PIECES.map((p) => (
          <article className="os-card" key={p.id}>
            <button className="os-stage" onClick={() => setOpenId(p.id)} aria-label={`Open ${p.name}`}>
              {p.stage}
              <span className="os-stage__open">Open</span>
            </button>
            <div className="os-card__meta">
              <div>
                <h3>
                  {p.name}
                  <span className="os-file">{p.file}</span>
                </h3>
                <p className="os-desc">{p.tagline}</p>
              </div>
              <Badge status={p.status} />
            </div>
          </article>
        ))}
      </main>

      <section className="os-principles">
        <div className="os-principles__heading">
          <h2>How the brain works</h2>
          <p>Three standing rules. Everything else is a consequence.</p>
        </div>
        <div className="os-notes">
          <article className="os-note">
            <h3>Tokens win over prose</h3>
            <p>When a sentence and a value disagree, the value is the brand. Prose explains; tokens decide.</p>
          </article>
          <article className="os-note">
            <h3>Rules become tests</h3>
            <p>Anything marked severity: block ships as a CI assertion. Off-brand doesn’t argue — it fails the build.</p>
          </article>
          <article className="os-note">
            <h3>Verified state only</h3>
            <p>The brain records what exists, not what’s intended. Proposed values are flagged in the UI, never hidden.</p>
          </article>
        </div>
        <div className="os-table">
          <div className="os-row">
            <div className="os-row__set">Voice<span className="os-file">tone&amp;voice.md</span></div>
            <div className="os-row__chips">
              {['VOX-01 Banned words', 'VOX-02 CTA whitelist', 'VOX-03 Em-dash', 'VOX-04 Exclamation', 'VOX-05 Aspiration openers', 'VOX-06 Profanity'].map((r) => (
                <span className="os-chip" key={r}>{r}</span>
              ))}
            </div>
          </div>
          <div className="os-row">
            <div className="os-row__set">Color<span className="os-file">colors.md</span></div>
            <div className="os-row__chips">
              {['COL-03 Periwinkle as text', 'COL-04 Text on periwinkle', 'COL-05 Status as text', 'COL-08 Namespace flip'].map((r) => (
                <span className="os-chip" key={r}>{r}</span>
              ))}
            </div>
          </div>
          <div className="os-row">
            <div className="os-row__set">Layout<span className="os-file">layouts.md</span></div>
            <div className="os-row__chips">
              {['LAY-03 Square canvas edges', 'LAY-05 Safe zones', 'LAY-06 Button labels'].map((r) => (
                <span className="os-chip" key={r}>{r}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="os-block">
        <div>
          <h2>One format.<br />Machine-readable.</h2>
          <p className="os-block__lede">
            Every fact in the brain sits in an @block — fenced YAML a parser reads and the
            studio renders. Humans read the prose around it. The build reads this.
          </p>
        </div>
        <pre className="os-code">{BLOCK_SAMPLE}</pre>
      </section>

      <footer className="os-foot">
        <span>Konpo OS — the brain runs the studio&nbsp;·&nbsp;<a href="https://konpo.studio" target="_blank" rel="noreferrer">konpo.studio</a></span>
      </footer>

      <Drawer piece={piece} onClose={() => setOpenId(null)} />
    </div>
  )
}
