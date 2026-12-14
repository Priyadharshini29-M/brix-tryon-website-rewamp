<?php
/** New pricing plans (Free / Growth / Pro cards + Enterprise strip). Shared by the home page and /pricing. */

$tones = [
    'free'   => ['head' => 'bg-[#F5F5F5]/[.04]', 'num' => 'text-[#F5F5F5]', 'tick' => 'bg-white/10 text-white', 'bar' => 'bg-[#F5F5F5]/[.05] text-[#F5F5F5]', 'btn' => 'border border-[#F5F5F5]/20 text-[#F5F5F5] hover:bg-[#F5F5F5]/5'],
    'growth' => ['head' => 'bg-[#FFFFFF]', 'num' => 'text-[#FFFFFF]', 'tick' => 'bg-[#FFFFFF] text-black', 'bar' => 'bg-[#FFFFFF]/10 text-[#F5F5F5]', 'btn' => 'bg-[#FFFFFF] text-black hover:bg-[#D4D4D8]'],
    'pro'    => ['head' => 'bg-[#FFFFFF]', 'num' => 'text-[#FFFFFF]', 'tick' => 'bg-[#FFFFFF] text-black', 'bar' => 'bg-[#FFFFFF]/10 text-[#F5F5F5]', 'btn' => 'bg-[#FFFFFF] text-black hover:bg-[#D4D4D8]'],
];

$plans = [
    [
        'tone' => 'free', 'kicker' => 'Explore Brix', 'name' => 'Free Plan', 'price' => 'Free forever', 'tagline' => 'Experience AI Try-On',
        'credits' => '10', 'yearly' => null,
        'blurb' => 'Give shoppers the freedom to experience your products virtually and discover the power of AI try-on.',
        'best' => 'New stores exploring virtual try-on.', 'everything' => null,
        'features' => [
            ['Guided setup and support'], ['Shareable try-on results'], ['Shopper email and phone collection (copy only)'],
            ['Enable, disable try-on buttons per product'], ['Basic try-on analytics'], ['Customisable try-on experience'],
            ['AI virtual try-on on product and collection pages'], ['Buy upto 100 extra credits at ₹7.43 each'],
        ],
        'extra' => null, 'cta' => 'Get started free',
    ],
    [
        'tone' => 'growth', 'ribbon' => ['bg-[#FFFFFF] text-[#F5F5F5]', '↑', 'Recommended upgrade'],
        'name' => 'Growth', 'price' => '$9', 'period' => '/ month', 'tagline' => 'Intent-Based Try-On',
        'credits' => '50', 'yearly' => 'or $90/year, 2 months free',
        'best' => 'Brands looking to maximise try-on engagement while managing AI usage costs.', 'everything' => 'Everything in Free',
        'features' => [
            ['Advanced engagement insights', 'Understand try-on engagement and shopper behaviour.'],
            ['Flexible Credit Top-Ups', 'Purchase additional credits as needed.'],
            ['Credit-Efficient Engagement', 'Prioritise interested shoppers instead of serving try-on to every visitor.'],
            ['Engaged Shopper Targeting', 'Configure activation based on average session duration.'],
            ['Smart Try-On Activation', 'Trigger try-on only for shoppers who demonstrate buying intent.'],
            ['Extra credits at ₹6.04 each'],
        ],
        'extra' => 'Need more? Contact us for custom credit packages and pricing.', 'cta' => 'Switch to Growth',
    ],
    [
        'tone' => 'pro', 'ribbon' => ['bg-white/10 text-white', '★', 'Most popular'],
        'name' => 'Pro', 'price' => '$29', 'period' => '/ month', 'tagline' => 'Turn Abandoned Interest Into Sales',
        'credits' => '170', 'yearly' => 'or $290/year, 2 months free',
        'best' => 'Established D2C brands looking to recover lost purchase intent and drive conversions.', 'everything' => 'Everything in Growth',
        'features' => [
            ['Priority engagement capabilities', 'Convert interested visitors into actionable remarketing audiences.'],
            ['Automated Lead Delivery', 'Send newly captured shopper leads directly to your marketing and communication tools.'],
            ['Marketing Integrations', 'Zapier, webhooks, Interakt, WATI, AiSensy, Klaviyo and Brevo.'],
            ['Bring Shoppers Back', 'Re-engage interested customers with a personalised try-on experience.'],
            ['Abandoned Shopper Try-On Links', 'Generate personalised try-on links for shoppers who leave without completing their purchase.'],
            ['Advanced Warm-Audience Targeting', 'Activate try-on based on shopper engagement and session duration.'],
            ['Extra credits at ₹5.58 each'],
        ],
        'extra' => 'Need more? Contact us for custom credit packages and pricing.', 'cta' => 'Switch to Pro',
    ],
];

$tick = fn(string $cls) => '<span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ' . $cls . '">' . icon('Check', 12, '', 3) . '</span>';
?>
<div class="mx-auto mt-12 grid max-w-sm gap-5 lg:max-w-5xl lg:grid-cols-3">
  <?php foreach ($plans as $i => $p): $t = $tones[$p['tone']]; $paid = $p['tone'] !== 'free'; ?>
    <div class="relative flex flex-col" data-reveal="up" data-reveal-delay="<?= $i * 100 ?>">
      <?php if (!empty($p['ribbon'])): [$rc, $ri, $rt] = $p['ribbon']; ?>
        <span class="absolute left-1/2 top-0 z-10 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border-[3px] border-white px-3 py-1 text-[11px] font-bold <?= $rc ?>"><?= $ri ?> <?= e($rt) ?></span>
      <?php endif; ?>

      <div class="flex h-full flex-col overflow-hidden rounded-[20px] border border-[#F5F5F5]/10 glass shadow-sm">
        <!-- header -->
        <div class="<?= $t['head'] ?> px-5 pb-5 pt-6 text-center <?= $paid ? 'text-white' : 'text-[#F5F5F5]' ?>">
          <?php if (!$paid): ?>
            <p class="text-[10px] font-bold uppercase tracking-[.18em] text-[#A3A3A3]"><?= e($p['kicker']) ?></p>
            <p class="mt-1 text-[13px] font-semibold"><?= e($p['name']) ?></p>
            <p class="mt-1 text-3xl font-bold"><?= e($p['price']) ?></p>
            <p class="mt-1 text-[11px] text-[#A3A3A3]"><?= e($p['tagline']) ?></p>
          <?php else: ?>
            <p class="text-[13px] font-semibold"><?= e($p['name']) ?></p>
            <p class="mt-1 flex items-baseline justify-center gap-2"><span class="text-3xl font-bold"><?= e($p['price']) ?></span><span class="text-sm text-white/70"><?= e($p['period']) ?></span></p>
            <p class="mt-1.5 text-[11px] font-medium text-white/90"><?= e($p['tagline']) ?></p>
          <?php endif; ?>
        </div>

        <!-- body -->
        <div class="flex flex-1 flex-col px-5 pb-5">
          <div class="border-b border-[#F5F5F5]/10 py-5 text-center">
            <p class="flex items-baseline justify-center gap-2"><span class="text-3xl font-bold <?= $t['num'] ?>"><?= e($p['credits']) ?></span><span class="text-base font-semibold text-[#F5F5F5]">Credits<span class="text-xs font-normal text-[#A3A3A3]">/month</span></span></p>
          </div>

          <?php if (!empty($p['yearly'])): ?><p class="mt-4 text-[11px] text-[#A3A3A3]"><?= e($p['yearly']) ?></p><?php endif; ?>
          <?php if (!empty($p['blurb'])): ?><p class="mt-4 text-[11px] leading-6 text-[#A3A3A3]"><?= e($p['blurb']) ?></p><?php endif; ?>
          <p class="mt-3 rounded-lg bg-[#F5F5F5]/[.04] px-3 py-2 text-[11px] leading-5 text-[#A3A3A3]"><b class="font-semibold text-[#F5F5F5]">Best for:</b> <?= e($p['best']) ?></p>

          <?php if (!empty($p['everything'])): ?>
            <p class="mt-3 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-semibold <?= $t['bar'] ?>"><?= $tick($t['tick'] . ' !mt-0') ?> <?= e($p['everything']) ?></p>
          <?php endif; ?>

          <ul class="mt-4 space-y-2.5">
            <?php foreach ($p['features'] as $f): ?>
              <li class="flex gap-2.5 text-[13px] leading-5 text-[#F5F5F5]">
                <?= $tick($t['tick']) ?>
                <span><?php if (isset($f[1])): ?><b class="block font-semibold"><?= e($f[0]) ?></b><span class="mt-0.5 block text-xs leading-5 text-[#A3A3A3]"><?= e($f[1]) ?></span><?php else: ?><?= e($f[0]) ?><?php endif; ?></span>
              </li>
            <?php endforeach; ?>
          </ul>

          <?php if (!empty($p['extra'])): ?><p class="mt-4 text-[11px] leading-5 text-[#A3A3A3]"><?= e($p['extra']) ?></p><?php endif; ?>

          <div class="mt-auto pt-6"><button type="button" data-open-access class="w-full rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300 <?= $t['btn'] ?>"><?= e($p['cta']) ?></button></div>
        </div>
      </div>
    </div>
  <?php endforeach; ?>
</div>

<!-- Enterprise -->
<div class="mx-auto mt-6 max-w-5xl overflow-hidden rounded-[20px] border border-[#F5F5F5]/10 glass shadow-sm" data-reveal="up">
  <div class="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.7fr)_minmax(0,2fr)_auto] lg:items-stretch">
    <div class="border-l-4 border-[#FFFFFF] bg-[#FFFFFF]/[.05] p-5">
      <p class="flex flex-wrap items-center gap-3"><span class="text-2xl font-bold text-[#F5F5F5]">Custom</span><span class="rounded-full bg-[#FFFFFF]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFFFFF]">Enterprise</span></p>
      <p class="mt-1 text-[11px] text-[#A3A3A3]">Scale Personalised Shopping</p>
      <p class="mt-2 text-[11px] leading-5 text-[#A3A3A3]"><b class="font-semibold text-[#F5F5F5]">Best for:</b> High-volume fashion brands and multi-store businesses.</p>
    </div>

    <div class="flex flex-col justify-center border-t border-[#F5F5F5]/10 px-5 py-4 lg:border-t-0">
      <p class="text-xl font-bold text-[#F5F5F5]">Tailored</p>
      <p class="text-[11px] text-[#A3A3A3]">credit packages</p>
    </div>

    <ul class="grid content-center gap-x-6 gap-y-2.5 border-t border-[#F5F5F5]/10 px-5 py-4 sm:grid-cols-2 lg:border-l lg:border-t-0">
      <?php foreach (['Priority support', 'Dedicated onboarding', 'Tailored integrations', 'Multi-store support', 'All Brix TryOn features', 'Custom credit volume based on store traffic'] as $f): ?>
        <li class="flex items-start gap-2.5 text-[13px] text-[#F5F5F5]"><?= $tick('bg-[#FFFFFF] text-black') ?> <?= e($f) ?></li>
      <?php endforeach; ?>
    </ul>

    <div class="flex items-center px-5 pb-5 lg:pb-0">
      <button type="button" data-open-access class="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#27272A] lg:w-auto">Contact sales <?= icon('ArrowRight', 16) ?></button>
    </div>
  </div>
</div>
