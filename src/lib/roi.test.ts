import { describe, expect, it } from 'vitest'
import { calculateRoi, pickPlan, type RoiInputs, type RoiPlan } from './roi'
import { plans as sitePlans, roiDefaults, creditsPerTryOn } from '../data/content'

const plans: RoiPlan[] = sitePlans.map(({ id, name, monthly, credits, topUp, walletCap }) => ({ id, name, monthly, credits, topUp, walletCap }))
const base: RoiInputs = { ...roiDefaults, creditsPerTryOn: creditsPerTryOn[roiDefaults.mix] }

describe('pickPlan', () => {
  it('stays on Free with extra credits while that is cheapest', () => {
    const r = pickPlan(110, plans)
    expect(r.plan.id).toBe('free')
    expect(r.cost).toBeCloseTo(9, 2) // 100 × $0.09
  })

  it('switches from Free to Growth where Growth becomes cheaper', () => {
    // Free: (c-10)·0.09 ; Growth: 9 + (c-50)·0.07 → equal at c = 320
    expect(pickPlan(310, plans).plan.id).toBe('free')
    const r = pickPlan(330, plans)
    expect(r.plan.id).toBe('growth')
    expect(r.cost).toBeCloseTo(28.6, 2) // 9 + 280 × 0.07
  })

  it('prefers Free at zero usage, at zero cost', () => {
    const r = pickPlan(0, plans)
    expect(r.plan.id).toBe('free')
    expect(r.cost).toBe(0)
  })

  it('switches from Growth to Pro where Pro becomes cheaper', () => {
    // Growth: 9 + (c-50)·0.07 ; Pro: 29 + (c-170)·0.058 → equal at c ≈ 1,137
    expect(pickPlan(1130, plans).plan.id).toBe('growth')
    expect(pickPlan(1145, plans).plan.id).toBe('pro')
  })

  it('skips a plan once its wallet cap is exceeded', () => {
    const capped = plans.map((p) => (p.id === 'free' ? { ...p, walletCap: 100 } : p))
    expect(pickPlan(110, capped).plan.id).toBe('free')
    expect(pickPlan(111, capped).plan.id).toBe('growth')
  })
})

describe('calculateRoi', () => {
  it('computes the defaults', () => {
    const r = calculateRoi(base, plans)
    // Example store: 30,000 × 4% = 1,200 try-ons × 2 credits = 2,400 credits → Pro: 29 + 2,230 × 0.058 = 158.34 (Growth would be 173.50)
    expect(r.tryOns).toBe(1200)
    expect(r.creditsNeeded).toBe(2400)
    expect(r.plan.id).toBe('pro')
    expect(r.monthlyCost).toBeCloseTo(158.34, 2)
    // base orders 30, extra 6 → $360; returns avoided (36 × 25% × 18%) = 1.62 → $97.20
    expect(r.extraRevenue).toBeCloseTo(360, 2)
    expect(r.returnSavings).toBeCloseTo(97.2, 2)
    expect(r.monthlyGain).toBeCloseTo(457.2, 2)
    expect(r.roiMultiple).toBeCloseTo(457.2 / 158.34, 4)
    expect(r.paybackDays).toBeCloseTo((158.34 / 457.2) * 30, 4)
  })

  it('handles zero try-ons: free, no gain, no ROI', () => {
    const r = calculateRoi({ ...base, tryOnShare: 0 }, plans)
    expect(r.monthlyCost).toBe(0)
    expect(r.monthlyGain).toBe(0)
    expect(r.roiMultiple).toBeNull()
    expect(r.paybackDays).toBeNull()
  })

  it('returns null ROI (not Infinity) when gain exists but cost is zero', () => {
    const r = calculateRoi({ ...base, visits: 100, tryOnShare: 10 }, plans) // 10 try-ons × 2 = 20 credits, Free: 10 extra × 0.09
    expect(r.plan.id).toBe('free')
    const zero = calculateRoi({ ...base, visits: 50, tryOnShare: 10 }, plans) // 5 × 2 = 10 credits: fully included
    expect(zero.monthlyCost).toBe(0)
    expect(zero.roiMultiple).toBeNull()
    expect(zero.paybackDays).toBe(0)
    expect(Number.isFinite(r.roiMultiple!)).toBe(true)
  })

  it('charges more credits for ethnic wear and sarees', () => {
    const w = calculateRoi({ ...base, creditsPerTryOn: creditsPerTryOn.western }, plans)
    const e = calculateRoi({ ...base, creditsPerTryOn: creditsPerTryOn.ethnic }, plans)
    const s = calculateRoi({ ...base, creditsPerTryOn: creditsPerTryOn.saree }, plans)
    expect([w.creditsNeeded, e.creditsNeeded, s.creditsNeeded]).toEqual([2400, 3600, 6000])
    expect(w.monthlyCost).toBeLessThan(e.monthlyCost)
    expect(e.monthlyCost).toBeLessThan(s.monthlyCost)
  })

  it('ignores negative and non-numeric inputs', () => {
    const r = calculateRoi({ ...base, visits: -5, aov: NaN }, plans)
    expect(r.tryOns).toBe(0)
    expect(r.monthlyGain).toBe(0)
  })
})
