import { useEffect, useRef, useState, type ReactNode } from 'react'
import Tabs from './Tabs'
import { Button } from './Ui'

/* ---------------- Widget customiser ---------------- */
type IconKey = 'none' | 'eye' | 'sparkle' | 'camera' | 'bag'
type Position = 'full-width' | 'left' | 'right' | 'center' | 'match-theme'
type Hover = 'lift' | 'grow' | 'shadow' | 'fade'
type Anim = 'shine' | 'pulse' | 'bounce' | 'none'
type Cfg = { label: string; color: string; radius: number; icon: IconKey; iconColor: string; position: Position; hover: Hover; animation: Anim }

const ICON_PATHS: Record<Exclude<IconKey, 'none'>, ReactNode> = {
  eye: <><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></>,
  sparkle: <><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /><path d="M20 3v4M22 5h-4M4 17v2M5 18H3" /></>,
  camera: <><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" /><circle cx="12" cy="13" r="3" /></>,
  bag: <><path d="M16 10a4 4 0 0 1-8 0M3.103 6.034h17.794" /><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" /></>,
}
const Icon = ({ k, size = 18 }: { k: Exclude<IconKey, 'none'>; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON_PATHS[k]}</svg>
)

const ICONS: [string, IconKey][] = [['None', 'none'], ['Eye', 'eye'], ['Sparkle', 'sparkle'], ['Camera', 'camera'], ['Bag', 'bag']]
const POSITIONS: [string, Position][] = [['Full width', 'full-width'], ['Left', 'left'], ['Right', 'right'], ['Center', 'center'], ['Match theme', 'match-theme']]
const HOVERS: [string, Hover][] = [['Lift', 'lift'], ['Grow', 'grow'], ['Shadow', 'shadow'], ['Fade', 'fade']]
const ANIMS: [string, Anim][] = [['Shine', 'shine'], ['Pulse', 'pulse'], ['Bounce', 'bounce'], ['None', 'none']]

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const norm = (h: string) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toLowerCase()
/** Black or white text, whichever reads better on the chosen button colour. */
function readableOn(hex: string) {
  const n = parseInt(norm(hex).slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? '#000000' : '#ffffff'
}

function ColorField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value)
  useEffect(() => { setText(value) }, [value])
  const invalid = !HEX.test(text)
  return (
    <div className="mc-field">
      <label htmlFor={`${id}-hex`} className="mc-label">{label}</label>
      <div className="mc-color">
        <input type="color" id={id} aria-label={`${label} picker`} value={norm(value)} onChange={(e) => onChange(e.target.value)} />
        <input type="text" id={`${id}-hex`} className="mc-text mono" value={text} maxLength={7} spellCheck={false} aria-invalid={invalid} aria-describedby={invalid ? `${id}-err` : undefined}
          onChange={(e) => { const v = e.target.value.startsWith('#') ? e.target.value : '#' + e.target.value; setText(v); if (HEX.test(v)) onChange(norm(v)) }}
          onBlur={() => setText(value)} />
      </div>
      {invalid && <p id={`${id}-err`} className="mc-err mono" role="alert">Use a hex colour like #ffffff</p>}
    </div>
  )
}

function Panel({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return <div className="mc-panel"><h3>{title}</h3><p className="muted">{text}</p><div className="mc-panel__body">{children}</div></div>
}

function Select<T extends string>({ id, label, value, options, onChange }: { id: string; label: string; value: T; options: [string, T][]; onChange: (v: T) => void }) {
  return (
    <div className="mc-field">
      <label htmlFor={id} className="mc-label">{label}</label>
      <select id={id} className="mc-select" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map(([l, v]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  )
}

const labelOf = <T extends string>(opts: [string, T][], v: T) => opts.find(([, x]) => x === v)?.[0] ?? v

export function Customiser() {
  const [c, setC] = useState<Cfg>({ label: 'Try On This Look', color: '#ffffff', radius: 12, icon: 'sparkle', iconColor: '#000000', position: 'right', hover: 'lift', animation: 'none' })
  const set = <K extends keyof Cfg>(k: K, v: Cfg[K]) => setC((p) => ({ ...p, [k]: v }))
  const [tab, setTab] = useState(0)
  const TABS = ['Widget', 'Icon', 'Position']
  return (
    <section className="mc" aria-label="Widget customiser">
      <div className="mc-side">
      <div className="mc-tabs" role="tablist" aria-label="Customiser settings">
        {TABS.map((t, i) => <button key={t} type="button" role="tab" aria-selected={tab === i} className={tab === i ? 'is-on' : ''} onClick={() => setTab(i)}>{t}</button>)}
      </div>
      <div className="mc-grid" data-tab={tab}>
        <Panel title="Widget settings" text="Adjust button text, colours and corner radius.">
          <div className="mc-stack">
            <div className="field">
              <label htmlFor="mc-label">Button text</label>
              <input id="mc-label" type="text" maxLength={24} value={c.label} onChange={(e) => set('label', e.target.value)} />
            </div>
            <ColorField id="mc-color" label="Button colour" value={c.color} onChange={(v) => set('color', v)} />
            <div className="mc-field">
              <label htmlFor="mc-radius" className="mc-label">Corner radius · {c.radius}px</label>
              <input id="mc-radius" className="mc-range" type="range" min={0} max={28} value={c.radius} onChange={(e) => set('radius', Number(e.target.value))} />
            </div>
          </div>
        </Panel>
        <Panel title="Icon customization" text="Choose an icon and customize its colour.">
          <fieldset className="mc-icons">
            <legend className="mc-label">Select icon</legend>
            {ICONS.map(([name, k]) => (
              <button key={k} type="button" className={`mc-icon${c.icon === k ? ' is-on' : ''}`} aria-pressed={c.icon === k} onClick={() => set('icon', k)}>
                {k === 'none' ? <span className="mc-icon__none" aria-hidden="true">—</span> : <Icon k={k} size={19} />}
                <span>{name}</span>
              </button>
            ))}
          </fieldset>
          <ColorField id="mc-icolor" label="Icon colour" value={c.iconColor} onChange={(v) => set('iconColor', v)} />
        </Panel>
        <Panel title="Position & interactions" text="Control widget placement, hover behaviour and animation.">
          <div className="mc-stack">
            <Select id="mc-pos" label="Widget position" value={c.position} options={POSITIONS} onChange={(v) => set('position', v)} />
            <Select id="mc-hover" label="Hover effect" value={c.hover} options={HOVERS} onChange={(v) => set('hover', v)} />
            <Select id="mc-anim" label="Animation" value={c.animation} options={ANIMS} onChange={(v) => set('animation', v)} />
          </div>
        </Panel>
      </div>
      </div>

      <div className="mc-preview">
        <p className="mono mc-preview__t">Live preview</p>
        <div className="mc-browser">
          <div className="mc-browser__bar"><span className="mono muted">yourstore.com/products/kurta-set</span><span className="mono mc-pill">Live preview</span></div>
          <div className="mc-browser__body">
            <div className="mc-prod__img"><img src="/assets/img/examples/kurta-set.webp" alt="Kurta set product photo" loading="lazy" /><span className="mono mc-pill">New</span></div>
            <div className="mc-prod">
              <p className="mono muted">Ethnic wear</p>
              <h3>Embroidered Kurta Set</h3>
              <p className="mc-prod__rating mono"><span aria-hidden="true">★★★★★</span> 4.8 · 126 reviews</p>
              <p className="mc-prod__price">₹2,499 <s className="muted">₹3,299</s></p>
              <p className="mono">Size</p>
              <div className="mc-sizes" aria-hidden="true">{['XS', 'S', 'M', 'L', 'XL'].map((s) => <span key={s} className={s === 'M' ? 'is-on' : ''}>{s}</span>)}</div>
              <div className={`mc-wrap mc-wrap--${c.position}`}>
                <button type="button" className={`mc-btn mc-hover--${c.hover} mc-anim--${c.animation}${c.position === 'full-width' ? ' is-full' : ''}`}
                  style={{ backgroundColor: c.color, borderRadius: c.radius, color: readableOn(c.color), ['--widget-color' as string]: c.color }}>
                  {c.icon !== 'none' && <span className="mc-btn__icon" style={{ color: c.iconColor }}><Icon k={c.icon} /></span>}
                  <span>{c.label || 'Try On'}</span>
                </button>
              </div>
              <div className="mc-cart" aria-hidden="true">Add to cart</div>
            </div>
          </div>
        </div>
        <p className="mono muted mc-preview__meta" aria-live="polite">
          <span>Position: {labelOf(POSITIONS, c.position)}</span><span>·</span><span>Hover: {labelOf(HOVERS, c.hover)}</span><span>·</span><span>Animation: {labelOf(ANIMS, c.animation)}</span>
        </p>
        <p className="mono muted mc-preview__meta">Sample product for illustration. The colour shown is a preview only.</p>
      </div>
    </section>
  )
}

/* ---------------- Size chart builder ---------------- */
type Chart = { cols: string[]; rows: string[][] }
const PRESETS: Record<'dresses' | 'shirts', Chart & { label: string }> = {
  dresses: { label: 'Women’s dresses', cols: ['Bust', 'Waist', 'Hip'], rows: [['XS', '80', '62', '86'], ['S', '84', '66', '90'], ['M', '88', '70', '94'], ['L', '92', '74', '98'], ['XL', '97', '79', '103']] },
  shirts: { label: 'Men’s shirts', cols: ['Chest', 'Waist', 'Shoulder'], rows: [['S', '91', '76', '43'], ['M', '97', '82', '45'], ['L', '102', '87', '47'], ['XL', '107', '92', '49']] },
}
const clone = (p: Chart): Chart => ({ cols: [...p.cols], rows: p.rows.map((r) => [...r]) })
const pickPreset = (t: string) => (/women|woman|dress|gown|saree|skirt/i.test(t) ? 'dresses' : /\b(men|man|shirts?|kurta|sherwani|suit)/i.test(t) ? 'shirts' : 'dresses')

export function SizeChart() {
  const [mode, setMode] = useState('ai')
  const [chart, setChart] = useState<Chart>(() => clone(PRESETS.dresses))
  const [prompt, setPrompt] = useState('Create a size chart for women’s dresses')
  const [loading, setLoading] = useState(false)
  const [gen, setGen] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const generate = () => {
    window.clearTimeout(timer.current)
    setLoading(true)
    timer.current = window.setTimeout(() => { setChart(clone(PRESETS[pickPreset(prompt)])); setLoading(false); setGen((g) => g + 1) }, 1400)
  }
  const setCol = (i: number, v: string) => setChart((p) => ({ ...p, cols: p.cols.map((c, j) => (j === i ? v : c)) }))
  const setCell = (r: number, c: number, v: string) => setChart((p) => ({ ...p, rows: p.rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) }))
  const grid = { gridTemplateColumns: `64px repeat(${chart.cols.length}, minmax(0, 1fr)) 32px` }
  return (
    <section className="mc-sc" id="size-chart" aria-labelledby="sc-h">
      <p className="eyebrow"><span className="dot" />Size chart builder</p>
      <h2 className="h2" id="sc-h">Create a neat size chart <em>with AI or by hand.</em></h2>
      <p className="lede">Let the AI assistant draft a chart from one sentence, or build it manually row by row. Either way, shoppers get a clean, readable size chart.</p>
      <div className="mc-sc__grid">
        <div className="mc-card">
          <Tabs idBase="scmode" label="Size chart mode" value={mode} onChange={setMode} className="tabs--pill" items={[{ id: 'ai', label: 'AI assistant' }, { id: 'manual', label: 'Manual' }]} />
          <div role="tabpanel" id="scmode-panel" aria-labelledby={`scmode-tab-${mode}`} className="mc-sc__panel">
            {mode === 'ai' ? (
              <>
                <div className="field">
                  <label htmlFor="sc-prompt">Tell the assistant what you sell</label>
                  <textarea id="sc-prompt" className="mc-textarea" rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
                </div>
                <div className="mc-chips">
                  {Object.values(PRESETS).map((p) => <button key={p.label} type="button" className="mc-chip" onClick={() => setPrompt(`Create a size chart for ${p.label.toLowerCase()}`)}>{p.label}</button>)}
                </div>
                <Button onClick={generate} disabled={loading} className="mc-gen">{loading ? 'Generating…' : 'Generate size chart'}</Button>
                <p className="mono muted">Review and edit the draft before publishing. Simulated demo.</p>
              </>
            ) : (
              <>
                <div className="mc-rows">
                  <div className="mc-row mc-row--head" style={grid}>
                    <span className="mono muted">Size</span>
                    {chart.cols.map((c, i) => <input key={i} className="mc-cell" aria-label={`Column ${i + 1} name`} value={c} onChange={(e) => setCol(i, e.target.value)} />)}
                    <span />
                  </div>
                  {chart.rows.map((row, r) => (
                    <div className="mc-row" style={grid} key={r}>
                      {row.map((v, c) => <input key={c} className="mc-cell" aria-label={`Row ${r + 1} ${c === 0 ? 'size' : chart.cols[c - 1]}`} value={v} onChange={(e) => setCell(r, c, e.target.value)} />)}
                      <button type="button" className="mc-x" aria-label={`Remove row ${r + 1}`} onClick={() => setChart((p) => ({ ...p, rows: p.rows.filter((_, i) => i !== r) }))}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
                <Button variant="ghost" size="sm" onClick={() => setChart((p) => ({ ...p, rows: [...p.rows, Array(p.cols.length + 1).fill('')] }))}>Add row</Button>
              </>
            )}
          </div>
        </div>
        <div className="mc-card">
          <div className="mc-card__head"><div><p className="mono muted">What shoppers see</p><h3 className="h3">Size chart</h3></div><span className="mono mc-pill" aria-live="polite">{chart.rows.length} sizes</span></div>
          {loading ? (
            <div className="mc-skel" aria-busy="true" aria-label="Generating size chart">{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ animationDelay: `${i * 120}ms` }} />)}</div>
          ) : (
            <div className="lg-table-wrap" key={gen}>
              <table className="lg-table mc-table">
                <thead><tr><th scope="col">Size</th>{chart.cols.map((c, i) => <th scope="col" key={i}>{c} (cm)</th>)}</tr></thead>
                <tbody>{chart.rows.map((row, r) => <tr key={r} style={gen ? { animationDelay: `${r * 0.12}s` } : undefined}>{row.map((cell, i) => (i === 0 ? <th scope="row" key={i}>{cell || '—'}</th> : <td key={i}>{cell || '—'}</td>))}</tr>)}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
