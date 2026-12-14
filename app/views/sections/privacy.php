<?php
$extra = data('icons_extra');
$xi = function (string $name, int $size, string $class = '') use ($extra) {
    $inner = $extra[$name] ?? (data('icons')[$name] ?? '');
    $cls = $class !== '' ? ' class="' . e($class) . '"' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' . $size . '" height="' . $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' . $cls . '>' . $inner . '</svg>';
};

$glance = [
    'Processed and stored in India',
    'Encrypted connections (HTTPS)',
    'Follows India’s DPDP Act, 2023',
    'Never sold or used for ads',
];

$journey = [
    ['UserCheck', 'Shopper says yes', 'A consent notice appears before any photo is taken or uploaded.'],
    ['LockKeyhole', 'Sent securely', 'The photo travels over an encrypted connection to be processed.'],
    ['Sparkles', 'Try-on is created', 'A short-lived job renders the garment on the shopper’s photo.'],
    ['Trash2', 'Working copies wiped', 'Temporary files are deleted when the job finishes. Shoppers can delete their photo and looks any time.'],
];

$tabs = [['shoppers', 'For shoppers'], ['merchants', 'For merchants']];

$audience = [
    'shoppers' => [
        ['Sparkles', 'Used only for your look', 'Your photo is used to create your try-on image. It is not sold or used for ads.'],
        ['FileText', 'See, fix or erase', 'Ask the store or Brix to show, correct or erase your data, and withdraw marketing consent whenever you like.'],
        ['Share2', 'Sharing is your choice', 'A look goes to WhatsApp only when you tap share.'],
        ['Baby', 'Parent’s consent under 18', 'Shoppers under 18 need a parent or guardian’s consent to use try-on.'],
    ],
    'merchants' => [
        ['EyeOff', 'Leads, not photos', 'You see the email, phone number and consent choice a shopper enters, never their photo.'],
        ['ShieldCheck', 'Consent notice is yours', 'You can switch the consent notice on or off for your store. We recommend leaving it on.'],
        ['Mail', 'Marketing, with consent', 'Contact shoppers only as their consent allows and as marketing and telecom laws require.'],
        ['Trash2', 'A clean exit', 'When you uninstall, Shopify access is revoked and your store’s data is deleted or anonymised within the retention periods in our Privacy Policy.'],
    ],
];
?>
<section id="trust" class="section-space relative overflow-hidden bg-white/[.05]">
  <div aria-hidden="true" class="pointer-events-none absolute -left-40 top-24 h-[420px] w-[420px] rounded-full bg-brix-pink/5 blur-3xl"></div>
  <?php container_open(); ?>
    <div class="relative grid gap-12 lg:grid-cols-[.85fr_1.15fr]">
      <div class="lg:sticky lg:top-28 lg:self-start">
        <?= section_heading([
            'align' => 'left',
            'eyebrow' => 'Shopper photos',
            'title' => 'Handled',
            'highlight' => 'with care.',
            'description' => 'A shopper trusts your store with a photo of themselves. Here is exactly what happens to it.',
        ]) ?>

        <div class="mt-7 flex flex-wrap items-center gap-3">
          <div class="inline-flex items-center gap-2 rounded-xl glass px-4 py-3 text-xs font-semibold text-brix-ink">
            <?= $xi('LockKeyhole', 16, 'text-brix-pink') ?>
            How Brix handles photos
          </div>
          <?= btn('Get Access', ['open_access' => true, 'class' => 'rounded-full bg-[#FFFFFF] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#D4D4D8]']) ?>
        </div>

        <ul class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <?php foreach ($glance as $t): ?>
            <li class="flex items-center gap-2.5 text-xs font-medium text-brix-ink">
              <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brix-pink/10 text-brix-pink"><?= icon('Check', 12, '', 3) ?></span>
              <?= e($t) ?>
            </li>
          <?php endforeach; ?>
        </ul>
      </div>

      <div<?= reveal() ?> data-privacy-tabs>
        <h3 class="text-2xl font-bold tracking-tight text-brix-ink sm:text-3xl">What this means for you</h3>
        <p class="mt-1 text-[13px] text-brix-muted">Choose who you are to see how your data is handled.</p>

        <div role="tablist" class="mt-5 inline-flex rounded-xl glass p-1 text-sm font-semibold shadow-sm">
          <?php foreach ($tabs as $i => [$key, $label]): $on = $i === 0; ?>
            <button type="button" role="tab" data-tab="<?= e($key) ?>" aria-selected="<?= $on ? 'true' : 'false' ?>"
              class="relative rounded-lg px-4 py-2 transition <?= $on ? 'bg-gradient-to-r from-[#FFFFFF] to-[#8A8A8A] text-white shadow-[0_10px_24px_-10px_rgba(255,255,255,0.7)]' : 'text-brix-muted hover:text-brix-ink' ?>"><?= e($label) ?></button>
          <?php endforeach; ?>
        </div>

        <?php foreach ($audience as $key => $cards): ?>
          <div data-panel="<?= e($key) ?>" <?= $key === 'shoppers' ? '' : 'hidden' ?> class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <?php foreach ($cards as [$ic, $title, $text]): ?>
              <div class="flex gap-4 rounded-2xl border border-brix-ink/10 glass p-5">
                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brix-pink/10 text-brix-pink"><?= $xi($ic, 18) ?></span>
                <div>
                  <h4 class="font-semibold text-brix-ink"><?= e($title) ?></h4>
                  <p class="mt-1.5 text-[13px] leading-6 text-brix-muted"><?= e($text) ?></p>
                </div>
              </div>
            <?php endforeach; ?>
          </div>
        <?php endforeach; ?>
      </div>
    </div>

    <div<?= reveal() ?> class="mt-16 rounded-[28px] border border-brix-ink/10 glass p-6 shadow-[0_30px_80px_-50px_rgba(0,0,0,.35)] sm:p-9">
      <p class="text-[11px] font-semibold text-brix-pink">The journey of a photo</p>
      <h3 class="mt-2 max-w-xl text-2xl font-bold tracking-tight text-brix-ink sm:text-3xl">From the first tap to deletion, in four steps.</h3>

      <ol class="relative mt-10 grid gap-8 md:grid-cols-4 md:gap-5">
        <div aria-hidden="true" class="absolute left-[12.5%] right-[12.5%] top-7 hidden h-0.5 bg-brix-ink/10 md:block">
          <div data-line-grow class="h-full origin-left bg-gradient-to-r from-[#FFFFFF] to-[#8A8A8A]" style="transform:scaleX(0);transition:transform 1.5s ease-out .2s"></div>
        </div>

        <?php foreach ($journey as $i => [$ic, $title, $text]): ?>
          <li<?= reveal(0.15 * $i) ?> class="relative flex gap-4 md:block md:text-center">
            <div class="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full glass text-brix-pink shadow-[0_10px_26px_-12px_rgba(255,255,255,0.6)] ring-1 ring-brix-pink/25 md:mx-auto">
              <?= $xi($ic, 22) ?>
              <span class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brix-pink text-[10px] font-bold text-black"><?= $i + 1 ?></span>
            </div>
            <div class="md:mt-4">
              <h4 class="font-semibold text-brix-ink"><?= e($title) ?></h4>
              <p class="mt-1.5 text-[13px] leading-6 text-brix-muted"><?= e($text) ?></p>
            </div>
          </li>
        <?php endforeach; ?>
      </ol>
    </div>

    <div class="mt-10 flex justify-end">
      <a href="/privacy-policy" class="inline-flex items-center gap-1.5 text-xs font-semibold text-brix-pink transition hover:text-[#D4D4D8]">Privacy Policy <?= icon('ArrowRight', 13) ?></a>
    </div>
  <?php container_close(); ?>
</section>
