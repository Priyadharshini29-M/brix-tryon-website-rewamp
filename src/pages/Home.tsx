import { useEffect } from 'react'
import ParticleHero from '../sections/ParticleHero'
import AiStudio from '../sections/AiStudio'
import EveryGarment from '../sections/EveryGarment'
import PhoneStage from '../sections/PhoneStage'
import FloatWindow from '../sections/FloatWindow'
import SizeStory from '../sections/SizeStory'
import { Voices, MerchantMap } from '../sections/Flow'
import Footer, { TrustedBrands } from '../components/Footer'
import { DayOne, ShopperSteps, Guides, PlanTeaser } from '../sections/LiveBlocks'

export default function Home() {
  useEffect(() => { document.title = 'Brix Try-On | AI virtual try-on for Shopify fashion stores' }, [])

  // hash deep links (e.g. /#guides)
  useEffect(() => {
    if (!location.hash) return
    const t = setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 400)
    return () => clearTimeout(t)
  }, [])

  return (
    <main className="page pt" id="main" tabIndex={-1}>
      <ParticleHero />
      <AiStudio />
      <PhoneStage />
      <TrustedBrands />
      <SizeStory />
      <ShopperSteps />
      <DayOne />
      <EveryGarment />
      <FloatWindow />
      <MerchantMap />
      <Guides />
      <PlanTeaser />
      <Voices />
      <Footer />
    </main>
  )
}
