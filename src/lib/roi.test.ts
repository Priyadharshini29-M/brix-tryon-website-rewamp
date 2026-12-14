import { describe, expect, it } from 'vitest'
import { calculateRoi, pickPlan, type RoiInputs, type RoiPlan } from './roi'
import { plans as sitePlans, roiDefaults, creditsPerTryOn } from '../data/content'

const plans: RoiPlan[] = sitePlans.map(({ id, name, monthly, credits, topUp, walletCap }) => ({ id, name, monthly, credits, topUp, walletCap }))
const base: RoiInputs = { ...roiDefaults, creditsPerTryOn: creditsPerTryOn[roiDefaults.mix] }

describe('pickPlan', () => {
  it('uses Free while the 10 included + 100 wallet credits cover it', () => {
    const r = pickPlan(110, plans)
    expect(r.plan.id).toBe('free')
    expect(r.cost).toBeCloseTo(8, 2) // 100 × $0.08
  })

  it('leaves Free once the wallet cap is exceeded', () => {
    const r = pickPlan(111, plans)
    expect(r.plan.id).toBe('growth')
    expect(r.cost).toBe(12.97) // 9 + 61 × 0.065 = 12.965, rounded to cents
  })

  it('prefers Free at zero usage, at zero cost', () => {
    const r = pickPlan(0, plans)
    expect(r.plan.id).toBe('free')
    expect(r.cost).toBe(0)
  })

  it('switches from Growth to Pro where Pro becomes cheaper', () => {
    // Growth: 9 + (c-50)·0.065 ; Pro: 29 + (c-170)·0.06 → equal at c = 2,610
    expect(pickPlan(2600, plans).plan.id).toBe('growth')
    expect(pickPlan(2620, plans).plan.id).toBe('pro')
  })

  it('never picks a plan it cannot afford to cap', () => {
    for (const c of [0, 50, 110, 111, 1000, 50000]) {
      const r = pickPlan(c, plans)
      if (r.plan.walletCap !== null) expect(r.overage).toBeLessThanOrEqual(r.plan.walletCap)
    }
  })
})

describe('calculateRoi', () => {
  it('computes the defaults', () => {
    const r = calculateRoi(base, plans)
    // Example store: 30,000 × 4% = 1,200 try-ons × 2 credits = 2,400 credits → Growth: 9 + 2,350 × 0.065 = 161.75 (Pro would be 162.80)
    expect(r.tryOns).toBe(1200)
    expect(r.creditsNeeded).toBe(2400)
    expect(r.plan.id).toBe('growth')
    expect(r.monthlyCost).toBeCloseTo(161.75, 2)
    // base orders 30, extra 6 → $360; returns avoided (36 × 25% × 18%) = 1.62 → $97.20
    expect(r.extraRevenue).toBeCloseTo(360, 2)
    expect(r.returnSavings).toBeCloseTo(97.2, 2)
    expect(r.monthlyGain).toBeCloseTo(457.2, 2)
    expect(r.roiMultiple).toBeCloseTo(457.2 / 161.75, 4)
    expect(r.paybackDays).toBeCloseTo((161.75 / 457.2) * 30, 4)
  })

  it('handles zero try-ons: free, no gain, no ROI', () => {
    const r = calculateRoi({ ...base, tryOnShare: 0 }, plans)
    expect(r.monthlyCost).toBe(0)
    expect(r.monthlyGain).toBe(0)
    expect(r.roiMultiple).toBeNull()
    expect(r.paybackDays).toBeNull()
  })

  it('returns null ROI (not Infinity) when gain exists but cost is zero', () => {
    const r = calculateRoi({ ...base, visits: 100, tryOnShare: 10 }, plans) // 10 try-ons × 2 = 20 credits, Free: 10 extra × 0.08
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
