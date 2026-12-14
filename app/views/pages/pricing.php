<?php
const PR_FREE_CREDITS = 10;
const PR_GROWTH_CREDITS = 150;
const PR_GROWTH_PRICE = 19;
const PR_EXTRA_CREDIT_PRICE = 0.09;
const PR_SLIDER_MAX = 600;

$plans = [
    [
        'label' => 'Free Plan', 'price' => 'Free', 'period' => '', 'description' => 'Explore Brix',
        'cta_label' => 'Downgrade to Free', 'credits' => 10,
        'features' => [
            'Try-on on product and collection pages',
            'Button and pop-up styling to your theme',
            'Try-on for supported clothing categories',
            'Collect shopper emails and phone numbers',
            'Basic try-on and add-to-cart analytics',
            'View try-on and purchase revenue',
            'Allow shoppers to share try-on results',
        ],
    ],
    [
        'label' => 'Growth', 'price' => '$9', 'period' => '/month', 'yearly' => 'or $90/year and save 17%',
        'description' => 'More credits, more control', 'cta_label' => 'Switch to Growth', 'credits' => 50,
        'features' => [
            'Try-on on product and collection pages',
            'Button and pop-up styling to your theme',
            '2 credits per Western wear try-on image',
            '5 credits per ethnic wear try-on image',
            'Collect shopper emails and phone numbers',
            'Revenue, Purchase, add-to-cart analytics',
            'Shoppers can share try-on results',
        ],
    ],
    [
        'label' => 'Pro', 'price' => '$29', 'period' => '/month', 'yearly' => 'or $290/year and save 17%',
        'description' => 'Unlock full features', 'popular' => true, 'cta_label' => 'Switch to Pro', 'credits' => 170,
        'features' => [
            'Try-on on product and collection pages',
            'Button and pop-up styling to your theme',
            '2 credits per Western wear try-on image',
            '5 credits per ethnic wear try-on image',
            'Collect shopper emails and phone numbers',
            'Revenue, Purchase, add-to-cart analytics',
            'Shoppers can share try-on results',
        ],
    ],
    [
        'label' => 'Enterprise', 'price' => 'Custom', 'period' => '',
        'description' => 'For high-volume stores and brands with several stores',
        'cta_label' => 'Contact sales', 'credits' => 'Tailored',
        'features' => ['Try-on volume sized to your store', 'Every feature, tailored to your needs', 'Priority support'],
    ],
];

// Icons not in the shared icon set (Lucide, ISC licence).
$pg_icons = [
    'Upload' => '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
    'Coins' => '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>',
    'BellRing' => '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M22 8c0-2.3-.8-4.3-2-6"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/>',
];
$pgIcon = function (string $name, int $size) use ($pg_icons): string {
    if (isset($pg_icons[$name])) {
        return '<svg xmlns="http://www.w3.org/2000/svg" width="' . $size . '" height="' . $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $pg_icons[$name] . '</svg>';
    }
    return icon($name, $size);
};

$steps = [
    ['Upload', 'Shopper uploads a photo', 'On your product page they tap Try on and add one photo. No account, no app install.', false],
    ['Sparkles', 'Brix creates the try-on', 'The AI dresses the shopper in your garment. That one try-on uses 1 credit from your monthly balance.', true],
    ['ShoppingBag', 'Shopper decides with confidence', 'They see the garment on themselves, then add to cart or leave their details with you.', false],
];
$benefits = [
    ['Eye', 'They see it on themselves', "Each credit turns one product photo into a preview on the shopper's own photo, so they stop guessing."],
    ['Ruler', 'They pick the right size', 'Your size chart sits under the try-on, so the look and the fit are answered in one place.'],
    ['ShoppingBag', 'They buy with fewer doubts', 'Confident shoppers add to cart faster, which means fewer doubts at checkout and fewer returns.'],
    ['BellRing', 'They come back to their look', 'If a shopper leaves, a WhatsApp reminder can bring their saved try-on back to them 30 minutes later.'],
];
$defaultTryons = 80;
?>
<div data-pricing-page class="bg-brand-soft relative overflow-hidden">
  <div aria-hidden="true" class="animate-float pointer-events-none absolute -left-40 top-10 h-[460px] w-[460px] rounded-full bg-[#FFFFFF]/20 blur-3xl"></div>
  <div aria-hidden="true" class="animate-float pointer-events-none absolute -right-44 top-[40%] h-[520px] w-[520px] rounded-full bg-[#A3A3A3]/20 blur-3xl [animation-delay:-5s]"></div>
  <div class="relative">

    <!-- Plans -->
    <section id="plans" class="section-space">
      <?php container_open(); ?>
        <div<?= reveal() ?>>
          <?= section_heading([
              'eyebrow' => 'Plans', 'title' => 'Choose Your', 'highlight' => 'Plan',
              'description' => 'Start free with 10 credits a month, move to Growth when your traffic grows, or talk to us about Enterprise for high volume.',
          ]) ?>
        </div>
        <?php partial('partials/pricing-plans'); ?>
        <p class="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-medium text-brix-muted">
          <?php foreach (['Shopify 2.0 native integration', 'No hidden fees', 'Cancel anytime'] as $t): ?>
            <span class="inline-flex items-center gap-1.5"><?= icon('Check', 13, 'text-brix-pink') ?> <?= e($t) ?></span>
          <?php endforeach; ?>
        </p>
      <?php container_close(); ?>
    </section>

    <?php partial('partials/credits-wallet'); ?>

    <!-- How credits work -->
    <section class="section-space">
      <?php container_open(); ?>
        <div<?= reveal() ?>>
          <?= section_heading([
              'eyebrow' => 'How credits work', 'title' => 'One try-on,', 'highlight' => 'one credit.',
              'description' => 'A credit is how Brix counts try-ons. Every month your plan gives you a balance of credits. Each try-on a shopper creates uses one.',
          ]) ?>
        </div>

        <div class="mt-12 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
          <ol class="relative space-y-4">
            <span aria-hidden="true" data-grow="y" class="absolute bottom-8 left-[21px] top-8 w-0.5 origin-top rounded-full bg-gradient-to-b from-[#FFFFFF] to-[#A3A3A3]" style="transform:scaleY(0);transition:transform 1.4s ease-out"></span>
            <?php foreach ($steps as $i => [$ic, $title, $text, $credit]): ?>
              <li<?= reveal($i * 0.12) ?> class="relative flex gap-4 rounded-2xl border border-[#FFFFFF]/15 glass p-4 shadow-[0_14px_36px_-24px_rgba(40,114,201,0.5)]">
                <span class="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFFFFF] to-[#A3A3A3] text-white"><?= $pgIcon($ic, 19) ?></span>
                <div>
                  <p class="flex flex-wrap items-center gap-2 text-[11px] font-bold text-brix-pink">
                    Step <?= $i + 1 ?>
                    <?php if ($credit): ?>
                      <span class="inline-flex items-center gap-1 rounded-full bg-[#FFFFFF]/10 px-2 py-0.5 text-[10px]"><?= $pgIcon('Coins', 11) ?> uses 1 credit</span>
                    <?php endif; ?>
                  </p>
                  <h3 class="text-base font-bold text-brix-ink"><?= e($title) ?></h3>
                  <p class="mt-0.5 text-[13px] leading-6 text-brix-muted"><?= e($text) ?></p>
                </div>
              </li>
            <?php endforeach; ?>
          </ol>

          <div<?= reveal() ?> class="relative">
            <div aria-hidden="true" class="animate-float absolute left-1/2 top-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#FFFFFF]/30 to-[#A3A3A3]/30 blur-3xl"></div>
            <div class="rounded-[28px] border border-white/15 glass p-6 shadow-[0_30px_80px_-44px_rgba(255,255,255,0.55)]">
              <div class="flex items-center justify-between">
                <p class="text-xs font-bold uppercase tracking-[.18em] text-brix-muted">Monthly credits</p>
                <span class="rounded-full bg-[#A3A3A3]/10 px-3 py-1 text-[11px] font-semibold text-[#A3A3A3]">Growth plan</span>
              </div>
              <p class="mt-4 text-4xl font-bold text-brix-ink">108 <span class="text-lg font-semibold text-brix-muted">/ <?= PR_GROWTH_CREDITS ?></span></p>
              <p class="text-[13px] text-brix-muted">credits left this month</p>
              <div class="mt-4 h-3 overflow-hidden rounded-full bg-brix-ink/10">
                <div data-grow="width" data-width="72%" class="animate-gradient h-full rounded-full bg-gradient-to-r from-[#FFFFFF] via-[#8A8A8A] to-[#A3A3A3]" style="width:0;transition:width 1.6s ease-out"></div>
              </div>
              <div class="mt-2 flex justify-between text-[11px] text-brix-muted">
                <span>42 try-ons created</span>
                <span>Extra credits $<?= number_format(PR_EXTRA_CREDIT_PRICE, 2) ?> each</span>
              </div>
              <p class="mt-5 text-[11px] text-brix-muted">Illustrative example.</p>
            </div>
          </div>
        </div>
      <?php container_close(); ?>
    </section>

    <!-- Estimator -->
    <section class="section-space">
      <?php container_open(); ?>
        <div<?= reveal() ?> data-estimator
             data-free="<?= PR_FREE_CREDITS ?>" data-growth="<?= PR_GROWTH_CREDITS ?>" data-growth-price="<?= PR_GROWTH_PRICE ?>"
             data-extra="<?= PR_EXTRA_CREDIT_PRICE ?>" data-max="<?= PR_SLIDER_MAX ?>"
             class="mx-auto max-w-4xl overflow-hidden rounded-[32px] border border-white/15 glass shadow-[0_30px_80px_-44px_rgba(40,114,201,0.55)]">
          <div class="animate-gradient h-1 bg-gradient-to-r from-[#FFFFFF] via-[#8A8A8A] to-[#A3A3A3]"></div>
          <div class="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p class="text-xs font-bold uppercase tracking-[.18em] text-brix-pink">Estimate your credits</p>
              <h3 class="mt-2 text-2xl font-bold text-brix-ink">How many try-ons a month?</h3>
              <p class="mt-6 text-5xl font-bold text-brix-ink"><span data-est-tryons><?= $defaultTryons ?></span><span class="ml-2 text-base font-semibold text-brix-muted">try-ons / month</span></p>
              <input data-est-range type="range" min="0" max="<?= PR_SLIDER_MAX ?>" step="5" value="<?= $defaultTryons ?>" aria-label="Try-ons per month" class="mt-5 h-2 w-full cursor-pointer appearance-none rounded-full accent-[#FFFFFF]" />
              <div class="mt-2 flex justify-between text-[11px] text-brix-muted"><span>0</span><span><?= PR_SLIDER_MAX ?>+</span></div>
              <p class="mt-5 text-[11px] leading-6 text-brix-muted">Each try-on uses 1 credit. Free includes <?= PR_FREE_CREDITS ?> credits, Growth includes <?= PR_GROWTH_CREDITS ?> and extra credits are $<?= number_format(PR_EXTRA_CREDIT_PRICE, 2) ?> each. Need more volume? Enterprise is sized to your store.</p>
            </div>

            <div class="rounded-2xl bg-gradient-to-br from-[#FFFFFF]/10 to-[#A3A3A3]/10 p-5">
              <p class="text-xs font-bold uppercase tracking-[.18em] text-brix-muted">Estimated monthly cost</p>
              <p data-est-cost class="mt-2 text-4xl font-bold text-brix-ink transition duration-300">$0</p>
              <p data-est-per class="mt-1 text-[11px] text-brix-muted"></p>
              <dl class="mt-5 space-y-3 border-t border-brix-ink/10 pt-4 text-sm">
                <div class="flex justify-between"><dt class="text-brix-muted">Best-fit plan</dt><dd data-est-plan class="font-semibold text-brix-ink"></dd></div>
                <div class="flex justify-between"><dt class="text-brix-muted">Credits included</dt><dd data-est-included class="font-semibold text-brix-ink"></dd></div>
                <div class="flex justify-between"><dt class="text-brix-muted">Extra credits</dt><dd data-est-extra class="font-semibold text-brix-ink"></dd></div>
              </dl>
              <?= btn('Get Access', ['class' => 'mt-5 w-full', 'open_access' => true]) ?>
            </div>
          </div>
        </div>
      <?php container_close(); ?>
    </section>

    <!-- Benefits -->
    <section class="section-space">
      <?php container_open(); ?>
        <div<?= reveal() ?>>
          <?= section_heading(['eyebrow' => 'Why credits pay off', 'title' => 'What every credit does', 'highlight' => 'for your shoppers.']) ?>
        </div>
        <div class="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <?php foreach ($benefits as $i => [$ic, $title, $text]): ?>
            <div<?= reveal($i * 0.12) ?> class="group rounded-3xl bg-gradient-to-br from-[#FFFFFF]/30 to-[#A3A3A3]/30 p-[1.5px] transition-[background,transform] duration-500 hover:-translate-y-2 hover:from-[#FFFFFF] hover:to-[#A3A3A3]">
              <div class="h-full rounded-[22px] glass p-5">
                <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFFFFF] to-[#A3A3A3] text-white transition duration-300 group-hover:rotate-6 group-hover:scale-110"><?= $pgIcon($ic, 19) ?></span>
                <h3 class="mt-4 text-base font-bold text-brix-ink"><?= e($title) ?></h3>
                <p class="mt-1.5 text-[13px] leading-6 text-brix-muted"><?= e($text) ?></p>
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      <?php container_close(); ?>
    </section>

  </div>
</div>
