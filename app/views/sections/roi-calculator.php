<?php
$d = ['visitors' => 20000, 'aov' => 60, 'rate' => 2, 'lift' => 0.5];
$orders = $d['visitors'] * $d['rate'] / 100;
$next = $d['visitors'] * ($d['rate'] + $d['lift']) / 100;
$money = fn($n) => '$' . number_format(round($n));
$res = [
    'revenue' => $money($orders * $d['aov']),
    'orders' => number_format(round($orders)),
    'nextRevenue' => $money($next * $d['aov']),
    'next' => number_format(round($next)),
    'extra' => $money(($next - $orders) * $d['aov']),
];

$field = function (string $label, string $key, $min, $max, $step = 1, string $prefix = '') use ($d) {
    return '<label class="block"><span class="mb-1.5 block text-xs font-semibold text-brix-ink/70">' . e($label) . '</span>'
        . '<div class="flex items-center rounded-xl border border-brix-ink/10 bg-white/[.05] px-3 transition focus-within:border-[#FFFFFF] focus-within:ring-2 focus-within:ring-[#FFFFFF]/10">'
        . ($prefix ? '<span class="text-sm font-semibold text-brix-muted">' . e($prefix) . '</span>' : '')
        . '<input type="number" data-roi-input="' . $key . '" min="' . $min . '" max="' . $max . '" step="' . $step . '" value="' . $d[$key] . '" class="w-full bg-transparent px-2 py-2 text-sm font-semibold text-brix-ink outline-none" />'
        . '</div></label>';
};
?>
<section id="roi" class="bg-white/[.05] py-12 sm:py-16" data-roi>
  <?php container_open(); ?>
    <?= section_heading([
        'eyebrow' => 'Plan your opportunity',
        'title' => 'Explore what a small',
        'highlight' => 'conversion lift could mean.',
        'description' => 'Adjust the example inputs to model your store. This is a scenario calculator, not a guarantee of results.',
    ]) ?>

    <div class="mt-8 grid items-start gap-5 lg:grid-cols-[1.1fr_.9fr]">
      <figure class="overflow-hidden rounded-3xl border border-brix-ink/10 glass shadow-[0_24px_60px_-28px_rgba(255,255,255,0.45)]">
        <div class="flex items-center gap-2 border-b border-brix-ink/10 px-4 py-2.5">
          <span class="h-2.5 w-2.5 rounded-full bg-brix-ink/15"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-brix-ink/15"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-brix-ink/15"></span>
          <span class="ml-3 text-[11px] text-brix-muted">Brix Try-On · Dashboard</span>
        </div>
        <img src="/assets/img/product/brix-tryon-dashboard.png" alt="Brix Try-On analytics dashboard" loading="lazy" class="block w-full" />
      </figure>

      <div class="overflow-hidden rounded-3xl border border-[#FFFFFF]/15 glass shadow-[0_15px_50px_rgba(0,0,0,0.07)]">
        <div class="p-5">
          <div class="flex items-center gap-3">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFFFFF]/10 text-[#FFFFFF]"><?= icon('ShoppingCart', 18) ?></div>
            <div>
              <h3 class="text-base font-bold leading-tight text-brix-ink">Your store assumptions</h3>
              <p class="text-[11px] text-brix-muted">Monthly store performance</p>
            </div>
          </div>

          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <?= $field('Monthly visitors', 'visitors', 0, 10000000) ?>
            <?= $field('Average order value', 'aov', 0, 1000000, 1, '$') ?>
            <?= $field('Current conversion rate (%)', 'rate', 0, 100, 0.1) ?>
            <?= $field('Conversion lift (pp)', 'lift', 0, 20, 0.1) ?>
          </div>
        </div>

        <div class="relative overflow-hidden bg-white/[.06] p-5 text-brix-ink">
          <div class="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#FFFFFF]/15 blur-3xl"></div>

          <div class="relative">
            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFFFFF] text-black"><?= icon('TrendingUp', 18) ?></div>
              <div>
                <p class="text-[11px] font-bold uppercase tracking-[.18em] text-brix-ink/75">Results overview</p>
                <h3 class="text-base font-bold leading-tight text-brix-ink">Illustrative monthly scenario</h3>
              </div>
            </div>

            <div class="mt-4 grid grid-cols-2 gap-3">
              <div class="rounded-xl border border-white/15 bg-black/60 p-3">
                <div class="flex items-center gap-1.5 text-brix-muted"><?= icon('DollarSign', 13) ?><p class="text-[11px]">Current revenue</p></div>
                <p class="mt-1.5 text-lg font-bold text-brix-ink" data-roi-out="revenue"><?= e($res['revenue']) ?></p>
                <p class="text-[11px] text-brix-ink/80"><span data-roi-out="orders"><?= e($res['orders']) ?></span> orders</p>
              </div>

              <div class="rounded-xl border border-[#FFFFFF]/20 bg-[#FFFFFF]/10 p-3">
                <div class="flex items-center gap-1.5 text-brix-ink"><?= icon('TrendingUp', 13) ?><p class="text-[11px]">Scenario revenue</p></div>
                <p class="mt-1.5 text-lg font-bold text-brix-ink" data-roi-out="nextRevenue"><?= e($res['nextRevenue']) ?></p>
                <p class="text-[11px] text-brix-ink/80"><span data-roi-out="next"><?= e($res['next']) ?></span> orders</p>
              </div>
            </div>

            <div class="mt-3 rounded-xl border border-[#FFFFFF] bg-[#FFFFFF] p-4 text-black shadow-[0_18px_40px_-20px_rgba(255,255,255,0.7)]">
              <div class="flex items-center gap-2"><?= icon('TrendingUp', 15) ?><p class="text-[11px] font-medium">Potential revenue difference</p></div>
              <p class="mt-1.5 text-2xl font-bold tracking-tight" data-roi-out="extra"><?= e($res['extra']) ?></p>
              <p class="text-[11px] text-white/95">Based on your selected conversion lift</p>
            </div>

            <p class="mt-3 text-[11px] leading-5 text-brix-ink/75">Calculation: visitors × conversion rate × average order value. The lift is an editable assumption only. Actual results depend on store, product, traffic and customer behaviour.</p>
          </div>
        </div>
      </div>
    </div>
  <?php container_close(); ?>
</section>
