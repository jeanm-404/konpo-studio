import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { toSvg } from 'html-to-image'
import { TEMPLATES, CATEGORIES, SURFACES, FORMATS } from './templates.jsx'
import KonpoLogo, { KonpoSymbol } from './KonpoLogo.jsx'
import { PIECES } from './brainData.jsx'

const PULL_LABEL = { live: 'Pulled', write: 'Not written', phase2: 'Phase 2' }

/* header affordance: which brain files the studio is pulling, which are missing */
function BrainStatus() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const live = PIECES.filter((p) => p.status === 'live').length

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="brainstat" ref={ref}>
      <button
        className="brainstat__btn"
        aria-expanded={open}
        title="What the studio is pulling from the brain"
        onClick={() => setOpen(!open)}
      >
        <span className="brainstat__meter">
          {PIECES.map((p) => (
            <span key={p.id} className={`brainstat__seg brainstat__seg--${p.status}`} />
          ))}
        </span>
        <span className="ed-type-regular" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {live}/{PIECES.length}
        </span>
        {I.chevronSm}
      </button>
      {open && (
        <div className="brainstat__pop">
          <div className="brainstat__head">
            <span className="ed-type-section">The brain</span>
            <span className="brainstat__blurb ed-type-detail">
              Everything on the canvas resolves against these files. Pulled files drive the
              editor live — missing ones mean their rules aren’t enforced yet.
            </span>
          </div>
          {PIECES.map((p) => (
            <button
              key={p.id}
              className="brainstat__row"
              onClick={() => { window.location.hash = '#/brain/' + p.id }}
              title={`Open ${p.file} in the brain`}
            >
              <span className={`brainstat__dot brainstat__dot--${p.status}`} />
              <span className="brainstat__info">
                <span className="brainstat__file">{p.file}</span>
                <span className="brainstat__desc ed-type-detail">{p.tagline}</span>
              </span>
              <span className="brainstat__state ed-type-detail">{PULL_LABEL[p.status]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const KONPO_MARK = (size) => <KonpoSymbol size={size} />

const I = {
  grid: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>
    </svg>
  ),
  sun: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M19 5l-1.6 1.6M6.6 17.4 5 19"/>
    </svg>
  ),
  moon: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20.6 14.2A8.6 8.6 0 0 1 9.8 3.4a8.6 8.6 0 1 0 10.8 10.8Z"/>
    </svg>
  ),
  chevronSm: (
    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m7 10 5 5 5-5"/>
    </svg>
  ),
  chevron: (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m7 10 5 5 5-5"/>
    </svg>
  ),
  download: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 4v11m0 0 4.2-4.2M12 15 7.8 10.8M4.5 19.5h15"/>
    </svg>
  ),
  copy: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="8.5" y="8.5" width="11" height="11" rx="3"/><path d="M15.5 5.5v-1a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"/>
    </svg>
  ),
}

/* movo slider — invisible native range over a 2px track */
function MSlider({ value, min, max, onChange }) {
  const frac = (value - min) / (max - min)
  return (
    <div className="mslider">
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <div className="mslider__track" style={{ '--frac': frac }}>
        <div className="mslider__fill" />
        <div className="mslider__thumb" />
      </div>
    </div>
  )
}

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <button className="rp-section__head" onClick={() => setOpen(!open)}>
        <span className="ed-type-section">{title}</span>
        <span style={{ display: 'flex', transition: 'transform 0.15s', transform: open ? 'rotate(0deg)' : 'rotate(-90deg)', color: 'var(--ed-text-tertiary)' }}>
          {I.chevron}
        </span>
      </button>
      {open && <div className="rp-section__body">{children}</div>}
      <div className="divider" />
    </div>
  )
}

/* format chip rectangle, movo-style proportions */
function FmtRect({ ratio, size = 22 }) {
  const w = ratio <= 1 ? Math.round(size * ratio) : size
  const h = ratio <= 1 ? size : Math.round(size / ratio)
  return <div className="fmt-btn__rect" style={{ width: w, height: h }} />
}

function Post({ template, content, accentIndex, surface, scale = 100, onPickWord, forwardedRef, format, motion }) {
  return (
    <div ref={forwardedRef} className="post" data-surface={surface} style={{ '--tscale': scale / 100 }}>
      <template.Render content={content} accentIndex={accentIndex} onPickWord={onPickWord} format={format} motion={motion} />
    </div>
  )
}

const ZOOMS = [50, 75, 100, 125, 150]

export default function Studio({ theme, setTheme }) {
  const [templateId, setTemplateId] = useState('statement')
  const [formatId, setFormatId] = useState('4:5')
  const [scale, setScale] = useState(100)
  const [zoom, setZoom] = useState(100)
  // motion.md Play preview — { mode: 'still' | 'play' | 'loop', tick } (tick re-triggers)
  const [motion, setMotion] = useState({ mode: 'still', tick: 0 })
  useEffect(() => { setMotion({ mode: 'still', tick: 0 }) }, [templateId])
  const [busy, setBusy] = useState(null)
  const [copied, setCopied] = useState(false)
  const [subject, setSubject] = useState('')
  const [gen, setGen] = useState({ status: 'idle', variants: [], dropped: 0, mock: false, error: null })
  const [docState, setDocState] = useState(() =>
    Object.fromEntries(
      TEMPLATES.map((t) => {
        const { accentIndex, surface, ...content } = t.defaults
        return [t.id, { content, accentIndex, surface }]
      })
    )
  )

  const template = TEMPLATES.find((t) => t.id === templateId)
  const { content, accentIndex, surface } = docState[templateId]
  const format = FORMATS.find((f) => f.id === formatId)
  const postRef = useRef(null)
  const stageRef = useRef(null)
  const [stageSize, setStageSize] = useState({ w: 800, h: 600 })

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => setStageSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // fit the card to the stage (leaving room for the label), then apply zoom
  const fitH = Math.max(120, stageSize.h - 110)
  const fitW = Math.max(120, stageSize.w - 80)
  let cardH = Math.min(fitH, fitW / format.ratio)
  let cardW = cardH * format.ratio
  cardH *= zoom / 100
  cardW *= zoom / 100

  const patch = (partial) =>
    setDocState((s) => ({ ...s, [templateId]: { ...s[templateId], ...partial } }))
  const setSlot = (key, value) => patch({ content: { ...content, [key]: value } })
  const pickWord = (idx) => patch({ accentIndex: idx === accentIndex ? null : idx })

  // Ticket-001 generation loop: subject -> /api/generate -> 3 variants
  const generateCopy = async () => {
    if (!subject.trim() || gen.status === 'loading') return
    setGen({ status: 'loading', variants: [], dropped: 0, mock: false, error: null })
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ subject }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'generation failed')
      setGen({ status: 'done', variants: data.variants || [], dropped: data.dropped || 0, mock: !!data.mock, note: data.note || null, error: null })
    } catch (err) {
      setGen({ status: 'error', variants: [], dropped: 0, mock: false, error: String(err.message || err) })
    }
  }

  // accentWord (a substring) -> the word index the accent picker uses
  const accentIndexOf = (headline, accentWord) => {
    if (!accentWord) return null
    const words = headline.split(/\s+/).filter(Boolean)
    const target = accentWord.toLowerCase().replace(/[^\w]/g, '')
    const i = words.findIndex((w) => {
      const bare = w.toLowerCase().replace(/[^\w]/g, '')
      return bare === target || target.includes(bare) || bare.includes(target)
    })
    return i === -1 ? null : i
  }

  const applyVariant = (v) => {
    const slot = template.generate?.slot || 'headline'
    patch({
      content: { ...content, [slot]: v.headline },
      accentIndex: accentIndexOf(v.headline, v.accentWord),
    })
  }

  const renderBlob = useCallback(async () => {
    const node = postRef.current
    const svg = await toSvg(node)
    const img = new Image()
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = svg })
    const canvas = document.createElement('canvas')
    canvas.width = format.export[0] * 2
    canvas.height = format.export[1] * 2
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    return new Promise((res) => canvas.toBlob(res, 'image/png'))
  }, [format])

  const exportPng = useCallback(async () => {
    if (!postRef.current || busy) return
    setBusy('png')
    try {
      const blob = await renderBlob()
      const a = document.createElement('a')
      a.download = `konpo-${templateId}-${formatId.replace(':', 'x')}.png`
      a.href = URL.createObjectURL(blob)
      a.click()
      URL.revokeObjectURL(a.href)
    } finally {
      setBusy(null)
    }
  }, [busy, renderBlob, templateId, formatId])

  const copyPng = useCallback(async () => {
    if (!postRef.current || busy) return
    setBusy('copy')
    try {
      const blob = await renderBlob()
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } finally {
      setBusy(null)
    }
  }, [busy, renderBlob])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'e') {
        e.preventDefault()
        exportPng()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [exportPng])

  return (
    <div className="shell">
      {/* ---- top bar ---- */}
      <header className="topbar ed-panel-frost">
        <div className="topbar__group">
          <a className="icon-btn icon-btn--logo" href="#/" aria-label="Back to the brain">{KONPO_MARK(16)}</a>
          <button className="icon-btn" aria-label="Gallery">{I.grid}</button>
        </div>
        <div className="topbar__logo">
          <KonpoLogo height={16} />
          <span className="ed-type-session" style={{ position: 'relative', color: 'var(--ed-text-tertiary)' }}>
            Studio
            <span className="topbar__logo-chip">v1</span>
          </span>
        </div>
        <div className="topbar__spacer" />
        <div className="topbar__right">
          <BrainStatus />
          <button
            className="zoom-btn"
            onClick={() => setZoom(ZOOMS[(ZOOMS.indexOf(zoom) + 1) % ZOOMS.length])}
            title="Zoom"
          >
            <span className="ed-type-session" style={{ color: 'var(--ed-text)', fontVariantNumeric: 'tabular-nums' }}>{zoom}%</span>
            {I.chevronSm}
          </button>
          <div className="theme-switch">
            <button className={theme === 'light' ? 'is-active' : ''} onClick={() => setTheme('light')} aria-label="Light theme">{I.sun}</button>
            <button className={theme === 'dark' ? 'is-active' : ''} onClick={() => setTheme('dark')} aria-label="Dark theme">{I.moon}</button>
          </div>
          <div className="avatar" title="jean@konpo.studio">
            <img src="/avatar.png" alt="Jean" />
          </div>
        </div>
      </header>

      <div className="middle">
        {/* ---- left panel ---- */}
        <aside className="panel ed-panel-frost">
          <div className="panel-head">
            <div className="panel-head__row">
              <span className="ed-type-session">Untitled post</span>
              {I.chevronSm}
            </div>
            <span className="panel-head__sub ed-type-detail">konpo.studio</span>
          </div>
          <div className="divider" />
          <div className="tabs">
            <button className="tab is-active">
              <span className="tab__badge">{TEMPLATES.length}</span>
              <span className="ed-type-regular">Templates</span>
            </button>
            <button className="tabs__search" aria-label="Search">{I.search}</button>
          </div>
          <div className="divider" />
          <div className="panel-body">
            {CATEGORIES.map((cat) => {
              const items = TEMPLATES.filter((t) => t.category === cat.id)
              return (
                <section className="tmpl-cat" key={cat.id}>
                  <div className="tmpl-cat__head">
                    <span className="tmpl-cat__name ed-type-regular">{cat.name}</span>
                    <span className="tmpl-cat__count">{items.length}</span>
                    <span className="tmpl-cat__sources">
                      {cat.sources.map((s) => (
                        <a
                          key={s.file}
                          className="tmpl-cat__src"
                          href={'#/brain/' + s.brainId}
                          title={`Values resolve from ${s.file} — open it in the brain`}
                        >
                          {s.file}
                        </a>
                      ))}
                    </span>
                  </div>
                  <p className="tmpl-cat__desc ed-type-detail">{cat.desc}</p>
                  {items.length > 0 ? (
                    <div className="tmpl-grid">
                      {items.map((t) => {
                        const st = docState[t.id]
                        return (
                          <button
                            key={t.id}
                            className={'tmpl-tile' + (t.id === templateId ? ' is-active' : '')}
                            onClick={() => setTemplateId(t.id)}
                          >
                            <div className="tmpl-tile__frame" style={{ aspectRatio: format.ratio }}>
                              <Post template={t} content={st.content} accentIndex={st.accentIndex} surface={st.surface} format={format} />
                            </div>
                            <div className="tmpl-tile__name ed-type-detail">{t.name}</div>
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <a className="tmpl-empty" href={'#/brain/' + cat.sources[0].brainId}>
                      <span className="ed-type-regular">Incoming via Figma</span>
                      <span className="ed-type-detail">{cat.incoming}</span>
                    </a>
                  )}
                </section>
              )
            })}
            <div className="panel-hints">
              <span className="ed-type-detail">
                Pick a template and edit the words. The brand is locked — you edit content, never brand.
              </span>
              <span className="ed-type-detail panel-hints__kbd">
                Press <span className="kbd-chip">⌘+E</span> to export.
              </span>
            </div>
          </div>
        </aside>

        {/* ---- stage ---- */}
        <main className="stage" ref={stageRef}>
          <div className="canvas-wrap">
            <div className="canvas-label">
              <div className="canvas-label__chip">
                <FmtRect ratio={format.ratio} size={13} />
              </div>
              <span className="ed-type-session">{format.label}</span>
            </div>
            <div className="canvas-card" style={{ width: cardW, height: cardH }}>
              <Post
                template={template}
                content={content}
                accentIndex={accentIndex}
                surface={surface}
                scale={scale}
                onPickWord={pickWord}
                forwardedRef={postRef}
                format={format}
                motion={motion}
              />
            </div>
          </div>
        </main>

        {/* ---- right panel ---- */}
        <aside className="panel ed-panel-frost">
          <div className="rp-scroll">
            {template.slots.some((s) => s.type === 'text' || s.type === 'textarea') && (
              <Section title="Content">
                {template.slots
                  .filter((s) => s.type === 'text' || s.type === 'textarea')
                  .map((slot) => (
                    <div className={'crow' + (slot.type === 'textarea' ? ' crow--top' : '')} key={slot.key}>
                      <span className="clabel ed-type-controller">{slot.label}</span>
                      {slot.type === 'textarea' ? (
                        <textarea
                          className="tinput tinput--area"
                          rows={2}
                          maxLength={slot.max}
                          value={content[slot.key]}
                          onChange={(e) => setSlot(slot.key, e.target.value)}
                        />
                      ) : (
                        <input
                          className="tinput"
                          maxLength={slot.max}
                          value={content[slot.key]}
                          onChange={(e) => setSlot(slot.key, e.target.value)}
                        />
                      )}
                    </div>
                  ))}
                {template.slots.some((s) => s.accentable) && (
                  <span className="rp-note ed-type-detail">
                    Tap a word on the canvas to make it the accent. One accent per post.
                  </span>
                )}
              </Section>
            )}

            {template.generate && (
              <Section title="Generate copy">
                <textarea
                  className="tinput tinput--area"
                  rows={2}
                  placeholder="A subject or intent — e.g. brand expression, launch, hiring"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') generateCopy() }}
                />
                <button
                  className="btn36 btn36--accent ed-type-section"
                  style={{ marginTop: 10, opacity: gen.status === 'loading' || !subject.trim() ? 0.6 : 1 }}
                  onClick={generateCopy}
                >
                  {gen.status === 'loading' ? 'Writing…' : 'Generate 3 from the brain'}
                </button>

                {gen.status === 'error' && (
                  <span className="rp-note ed-type-detail" style={{ color: 'var(--ed-danger, #d74843)' }}>
                    {gen.error}
                  </span>
                )}
                {gen.status === 'done' && (
                  <div className="genlist">
                    {gen.variants.map((v, i) => (
                      <button key={i} className="genvar" onClick={() => applyVariant(v)}>
                        <span className="genvar__head">{v.headline}</span>
                        <span className="genvar__meta ed-type-detail">
                          {v.formula} · {v.headline.length} chars
                        </span>
                      </button>
                    ))}
                    <span className="rp-note ed-type-detail">
                      {gen.variants.length} on-brand
                      {gen.dropped > 0 ? ` · ${gen.dropped} dropped (off-voice)` : ''}
                      {gen.mock ? (gen.note ? ` · mock (${gen.note})` : ' · mock (set ANTHROPIC_API_KEY for live)') : ''}
                      . Tap one to load it.
                    </span>
                  </div>
                )}
              </Section>
            )}

            {(template.surfaces.length > 0 ||
              (template.pickers?.length ?? 0) > 0 ||
              template.slots.length > 0) && (
              <Section title="Design">
                {(template.pickers ?? []).map((picker) => {
                  const isText = picker.options.some((o) => o.word)
                  return (
                    <div className="crow" key={picker.key}>
                      <span className="clabel ed-type-controller">{picker.label}</span>
                      <div className={'swatchrow' + (isText ? ' swatchrow--wrap' : '')}>
                        {picker.options.map((opt) => (
                          <button
                            key={opt.id}
                            className={
                              'swatch' +
                              (opt.icon ? ' swatch--icon' : '') +
                              (opt.word ? ' swatch--text' : '') +
                              (content[picker.key] === opt.id ? ' is-active' : '')
                            }
                            title={opt.label}
                            style={opt.swatch ? { '--c': opt.swatch } : undefined}
                            onClick={() =>
                              patch({
                                content: { ...content, [picker.key]: opt.id },
                                ...(opt.surface ? { surface: opt.surface } : {}),
                              })
                            }
                          >
                            {opt.icon}
                            {opt.word}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
                {template.surfaces.length > 0 && (
                  <div className="crow">
                    <span className="clabel ed-type-controller">Surface</span>
                    <div className="swatchrow">
                      {SURFACES.filter((s) => template.surfaces.includes(s.id)).map((s) => (
                        <button
                          key={s.id}
                          className={'swatch' + (surface === s.id ? ' is-active' : '')}
                          title={s.label}
                          style={{ '--c': s.bg }}
                          onClick={() => patch({ surface: s.id })}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {template.slots
                  .filter((s) => s.type === 'range')
                  .map((slot) => (
                    <div className="crow" key={slot.key}>
                      <span className="clabel ed-type-controller">{slot.label}</span>
                      <MSlider
                        value={content[slot.key]}
                        min={slot.min}
                        max={slot.max}
                        onChange={(v) => setSlot(slot.key, v)}
                      />
                      <div className="valbox ed-type-regular">
                        <input
                          value={content[slot.key]}
                          onChange={(e) => {
                            const n = parseInt(e.target.value, 10)
                            if (!Number.isNaN(n)) setSlot(slot.key, Math.min(slot.max, Math.max(slot.min, n)))
                          }}
                        />
                        <span style={{ flexShrink: 0 }}>{slot.suffix}</span>
                      </div>
                    </div>
                  ))}
                {template.slots.some((s) => s.type === 'text' || s.type === 'textarea') && (
                  <div className="crow">
                    <span className="clabel ed-type-controller">Type Scale</span>
                    <MSlider value={scale} min={80} max={120} onChange={setScale} />
                    <div className="valbox ed-type-regular">
                      <input
                        value={scale}
                        onChange={(e) => {
                          const n = parseInt(e.target.value, 10)
                          if (!Number.isNaN(n)) setScale(Math.min(120, Math.max(80, n)))
                        }}
                      />
                      <span style={{ flexShrink: 0 }}>%</span>
                    </div>
                  </div>
                )}
              </Section>
            )}

            {template.motion && (
              <Section title="Motion">
                <div className="crow">
                  <span className="clabel ed-type-controller">Preview</span>
                  <div className="seg" role="group" aria-label="Motion preview">
                    <button
                      className={motion.mode === 'play' ? 'is-active' : ''}
                      onClick={() => setMotion((m) => ({ mode: 'play', tick: m.tick + 1 }))}
                    >
                      Play
                    </button>
                    <button
                      className={motion.mode === 'loop' ? 'is-active' : ''}
                      aria-pressed={motion.mode === 'loop'}
                      onClick={() => setMotion((m) => ({ mode: m.mode === 'loop' ? 'still' : 'loop', tick: m.tick + 1 }))}
                    >
                      Loop
                    </button>
                    <button
                      className={motion.mode === 'still' ? 'is-active' : ''}
                      aria-pressed={motion.mode === 'still'}
                      onClick={() => setMotion((m) => ({ mode: 'still', tick: m.tick + 1 }))}
                    >
                      Still
                    </button>
                  </div>
                </div>
                <span className="rp-note ed-type-detail">
                  device.dots.spiral — scale-in, center-out, loop-safe. Reads motion.md.
                </span>
              </Section>
            )}

            <Section title="Canvas">
              <div className="fmt-row">
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    className={'fmt-btn' + (formatId === f.id ? ' is-active' : '')}
                    title={f.label}
                    onClick={() => setFormatId(f.id)}
                  >
                    <FmtRect ratio={f.ratio} />
                  </button>
                ))}
              </div>
              <span className="rp-note ed-type-detail">
                Exports at {format.export[0]} × {format.export[1]} — 2×.
              </span>
            </Section>
          </div>

          <div className="rp-footer">
            <button className="btn36 btn36--ghost ed-type-section" onClick={copyPng}>
              {I.copy} {copied ? 'Copied!' : busy === 'copy' ? 'Copying…' : 'Copy PNG'}
            </button>
            <button className="btn36 btn36--accent ed-type-section" onClick={exportPng} style={{ opacity: busy === 'png' ? 0.7 : 1 }}>
              {I.download} {busy === 'png' ? 'Exporting…' : 'Export PNG'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
