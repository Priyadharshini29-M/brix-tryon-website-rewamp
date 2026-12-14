import { useEffect } from 'react'
import ParticleHero from '../sections/ParticleHero'
import TwinSection from '../sections/TwinSection'
import PhoneStage from '../sections/PhoneStage'
import FloatWindow from '../sections/FloatWindow'
import FitFinder from '../sections/FitFinder'
import { FashionCards, Voices, MixBand, MerchantMap, TrustBand, Journey } from '../sections/Flow'
import Footer from '../components/Footer'
import { WhyBand, HowItWorks, DayOne, ShopperSteps, EveryGarment, Guides, PlanTeaser } from '../sections/LiveBlocks'

export default function Home() {
  useEffect(() => { document.title = 'Brix Try-On | AI virtual try-on for Shopify fashion stores' }, [])

  // hash deep links (e.g. /#digital-twin)
  useEffect(() => {
    if (!location.hash) return
    const t = setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 400)
    return () => clearTimeout(t)
  }, [])

  return (
    <main className="page pt" id="main" tabIndex={-1}>
      <ParticleHero />
      <WhyBand />
      <PhoneStage />
      <FashionCards />
      <HowItWorks />
      <DayOne />
      <Voices />
      <ShopperSteps />
      <EveryGarment />
      <MixBand />
      <TwinSection />
      <FitFinder />
      <FloatWindow />
      <MerchantMap />
      <TrustBand />
      <Guides />
      <PlanTeaser />
      <Journey />
      <Footer />
    </main>
  )
}
