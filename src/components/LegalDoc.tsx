import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type LegalSection = { title: string; body: ReactNode }

export const SUPPORT_EMAIL = 'support@tryon.thebrix.io'

export function LegalContact({ extra }: { extra?: ReactNode }) {
  return (
    <div className="lg-contact">
      <h3>Brix-Tryon Support</h3>
      <p>Email: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
      {extra}
    </div>
  )
}

export function Callout({ label, children }: { label: string; children: ReactNode }) {
  return <div className="lg-callout"><b>{label}</b> {children}</div>
}

export function LegalTable({ head, rows }: { head: [string, string]; rows: [string, string][] }) {
  return (
    <div className="lg-table-wrap">
      <table className="lg-table">
        <thead><tr><th scope="col">{head[0]}</th><th scope="col">{head[1]}</th></tr></thead>
        <tbody>{rows.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody>
      </table>
    </div>
  )
}

export default function LegalDoc({ updated, lead, sections, other }: { updated: string; lead?: string; sections: LegalSection[]; other: { to: string; label: string } }) {
  return (
    <div className="lg">
      <p className="mono muted">Last updated: {updated}</p>
      {lead && <p className="lg-lead">{lead}</p>}
      <nav className="lg-toc" aria-label="Contents">
        <p className="mono muted">Contents</p>
        <ol>
          {sections.map((s, i) => <li key={s.title}><a href={`#s${i + 1}`}>{s.title}</a></li>)}
        </ol>
      </nav>
      <div className="prose">
        {sections.map((s, i) => (
          <section key={s.title} id={`s${i + 1}`} className="lg-sec" aria-labelledby={`s${i + 1}-h`}>
            <h2 id={`s${i + 1}-h`}>{i + 1}. {s.title}</h2>
            {s.body}
          </section>
        ))}
        <p className="lg-links"><Link to={other.to}>{other.label}</Link> · <Link to="/">Return to Home</Link></p>
      </div>
    </div>
  )
}
