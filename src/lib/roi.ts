/** ROI estimate for the Pricing page (spec §7). Pure: no DOM, no React. */

export type RoiInputs = {
  visits: number // monthly product page visits
  convRate: number // % baseline conversion
  aov: number // USD average order value
  returnRate: number // % of orders returned
  tryOnShare: number // % of visitors who try on
  sizeShare: number // % of try-on shoppers who get a size recommendation
  emailShare: number // % of try-on shoppers who leave an email and get a reminder
  reminderRate: number // % of those reminders that become an order (estimate)
  lift: number // % conversion lift for try-on shoppers (estimate)
  returnReduction: number // % fewer returns on orders with a size recommendation (estimate)
  creditsPerTryOn: number
}

export type RoiPlan = { id: string; name: string; monthly: number; credits: number; topUp: number; walletCap: number | null }

export type RoiResult = {
  tryOns: number
  sizeRecommendations: number
  emailsSent: number
  creditsNeeded: number
  plan: RoiPlan
  overageCredits: number
  monthlyCost: number
  extraOrders: number
  extraRevenue: number
  returnsAvoided: number
  returnSavings: number
  monthlyGain: number
  /** gain ÷ cost; null when Brix costs nothing (free plan covers it) */
  roiMultiple: number | null
  /** days of gain needed to cover the monthly cost; null when there is no gain */
  paybackDays: number | null
}

const pct = (v: number) => Math.max(0, v) / 100
const nonNeg = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0)

/** Cheapest plan that can cover `creditsNeeded` in a month. A plan with a `walletCap` is skipped once its wallet is full. */
export function pickPlan(creditsNeeded: number, plans: RoiPlan[]): { plan: RoiPlan; overage: number; cost: number } {
  let best: { plan: RoiPlan; overage: number; cost: number } | null = null
  for (const plan of plans) {
    const overage = Math.max(0, Math.ceil(creditsNeeded) - plan.credits)
    if (plan.walletCap !== null && overage > plan.walletCap) continue
    const cost = round2(plan.monthly + overage * plan.topUp)
    if (!best || cost < best.cost) best = { plan, overage, cost }
  }
  if (!best) throw new Error('No plan can cover the required credits')
  return best
}

export function calculateRoi(input: RoiInputs, plans: RoiPlan[]): RoiResult {
  const visits = nonNeg(input.visits)
  const aov = nonNeg(input.aov)
  const tryOns = Math.round(visits * pct(input.tryOnShare))
  const creditsNeeded = tryOns * nonNeg(input.creditsPerTryOn)
  const { plan, overage, cost } = pickPlan(creditsNeeded, plans)

  const baseOrders = tryOns * pct(input.convRate)
  const share = (v: number) => Math.min(1, pct(v))
  const sizeRecommendations = Math.round(tryOns * share(input.sizeShare))
  const emailsSent = Math.round(tryOns * share(input.emailShare))
  // more orders on the spot, plus the ones a reminder email brings back
  const extraOrders = baseOrders * pct(input.lift) + emailsSent * share(input.reminderRate)
  const extraRevenue = extraOrders * aov
  const returnsAvoided = (baseOrders + extraOrders) * share(input.sizeShare) * pct(input.returnRate) * share(input.returnReduction)
  const returnSavings = returnsAvoided * aov
  const monthlyGain = extraRevenue + returnSavings

  return {
    tryOns,
    sizeRecommendations,
    emailsSent,
    creditsNeeded,
    plan,
    overageCredits: overage,
    monthlyCost: cost,
    extraOrders,
    extraRevenue: round2(extraRevenue),
    returnsAvoided,
    returnSavings: round2(returnSavings),
    monthlyGain: round2(monthlyGain),
    roiMultiple: cost > 0 ? monthlyGain / cost : null,
    paybackDays: monthlyGain > 0 ? (cost / monthlyGain) * 30 : null,
  }
}

function round2(n: number) {
  return Math.round(n * 100) / 100
}
