import { useSearchParams } from 'react-router-dom'
import PageShell, { Band } from '../components/PageShell'
import PageScene from '../components/PageScene'
import LeadForm from '../components/LeadForm'
import { features, lookBySlug, SUPPORT_EMAIL } from '../data/content'
import { demoPage } from '../data/demo'

const expect = demoPage.expect
const PHOTOS = ['partywear', 'cargo-pants', 'skirt', 'suit', 'jumpsuit', 'hoodie'].map((s) => lookBySlug(s).garment)

/** Book a demo, in the layout of pointai.com/platform: pick experiences, then tell us about you. */
export default function Demo() {
  const [params] = useSearchParams()
  const want = params.get('feature')
  const preset = want && features.some((f) => f.id === want) ? [want] : []
  return (
    <PageShell pill={demoPage.pill} pre={demoPage.title.pre} em={demoPage.title.em} meta={demoPage.meta}
      intro={demoPage.intro} sceneName="clock"
      scene={<PageScene kind="clock" data={{ images: PHOTOS }} label={demoPage.sceneLabel} />}>
      <Band tone="light" className="pt-demo">
        <LeadForm id="demo" preset={preset} variant="page" />
        <ol className="pt-expect" aria-label={demoPage.expectLabel}>
          {expect.map(([t, d], i) => (
            <li key={t} className="reveal"><span className="mono pt-muted">0{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></li>
          ))}
        </ol>
        <p className="pt-demo__mail reveal">{demoPage.mail} <a className="link-arrow" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
      </Band>
    </PageShell>
  )
}
