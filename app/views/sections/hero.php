<?php
$a = data('assets');
$list = [];
foreach (array_slice($a['garments'], 0, 2) as $it) {
    $list[] = $it + ['who' => 'her', 'uid' => 'her-' . $it['id']];
}
foreach (array_slice($a['garmentsHis'], 0, 2) as $it) {
    $list[] = $it + ['who' => 'his', 'uid' => 'his-' . $it['id']];
}
$g = $list[0];
$shopper = $a['shopperPhoto'];
$fb = 'onerror="if(this.dataset.fb&&this.src.indexOf(this.dataset.fb)<0)this.src=this.dataset.fb"';

$op = function (string $sym, string $cls, string $extra) {
    return '<span aria-hidden="true" class="pointer-events-none absolute top-1/2 z-20 -translate-y-1/2 ' . $cls . '">'
        . '<span ' . $extra . ' class="hero-op grid h-[22px] w-[22px] place-items-center rounded-full bg-brix-pink text-[13px] font-bold leading-none text-black shadow-md">' . $sym . '</span></span>';
};
?>
<style>
  @keyframes hero-fade-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
  @keyframes hero-garment { from { opacity: 0; transform: scale(.94); } to { opacity: 1; transform: none; } }
  @keyframes hero-shopper { from { opacity: 0; transform: translateY(-100%); } to { opacity: 1; transform: none; } }
  @keyframes hero-tryon { from { opacity: 0; filter: blur(14px); transform: scale(1.06); } to { opacity: 1; filter: blur(0); transform: none; } }
  @keyframes hero-pop { from { opacity: 0; transform: scale(0); } to { opacity: 1; transform: scale(1); } }
  @keyframes hero-badge { from { opacity: 0; transform: scale(.8); } to { opacity: 1; transform: none; } }
  @keyframes hero-fitting { 0% { opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes hero-sweep { from { transform: translateX(-100%); } to { transform: translateX(220%); } }
  .hero-in-1 { animation: hero-fade-up .6s ease-out both; }
  .hero-in-2 { animation: hero-fade-up .7s .15s ease-out both; }
  [data-hero].hero-play .hero-garment { animation: hero-garment .5s .1s ease-out both; }
  [data-hero].hero-play .hero-shopper { animation: hero-shopper .65s .9s cubic-bezier(.22,1,.36,1) both; }
  [data-hero].hero-play .hero-tryon { animation: hero-tryon .7s 2.3s ease-out both; }
  [data-hero].hero-play .hero-op[data-op="plus"] { animation: hero-pop .35s .7s cubic-bezier(.34,1.56,.64,1) both; }
  [data-hero].hero-play .hero-op[data-op="eq"] { animation: hero-pop .35s 1.5s cubic-bezier(.34,1.56,.64,1) both; }
  [data-hero].hero-play .hero-fitting { animation: hero-fitting 1.1s 1.4s both; }
  [data-hero].hero-play .hero-sweep { animation: hero-sweep .9s linear infinite; }
  [data-hero].hero-play .hero-badge-a { animation: hero-badge .3s 2.8s both; }
  [data-hero].hero-play .hero-badge-b { animation: hero-badge .3s 2.95s both; }
  .hero-fitting { opacity: 0; pointer-events: none; }
  @media (prefers-reduced-motion: reduce) {
    .hero-in-1, .hero-in-2, [data-hero] * { animation: none !important; }
    .hero-fitting { display: none; }
  }
</style>
<section id="top" data-hero class="hero-play relative overflow-hidden pb-20 pt-14 lg:pb-28 lg:pt-24">
  <script type="application/json" data-hero-data><?= json_encode(['list' => $list, 'shopper' => $a['shopperPhoto'], 'shopperHis' => $a['shopperPhotoHis']], JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
    <?php container_open(); ?>
    <div class="grid items-center gap-14 lg:grid-cols-[.9fr_1.1fr]">
      <div class="hero-in-1">
        <a href="<?= e(REVIEWS_URL) ?>" target="_blank" rel="noreferrer" class="inline-flex items-center gap-1.5 rounded-full border border-brix-ink/10 glass px-4 py-2 text-xs font-semibold text-brix-ink shadow-sm transition hover:border-brix-pink">
          <?= icon('Star', 14, 'fill-brix-yellow text-brix-yellow') ?>
          5.0 on the Shopify App Store
        </a>
        <div class="mt-4"><?= badge('Why Brix Try-On?', 'blue') ?></div>
        <div class="mt-7 max-w-xl">
          <?= section_heading([
              'tag' => 'h1',
              'align' => 'left',
              'title' => 'AI virtual',
              'highlight' => 'try-on',
              'suffix' => 'for Shopify fashion stores.',
              'keep_together' => true,
              'title_class' => 'text-[32px] leading-[1.12] tracking-[-.04em] min-[380px]:text-[40px] sm:text-7xl',
          ]) ?>
        </div>

        <p class="mt-6 max-w-lg text-sm leading-8 text-brix-muted sm:text-base">
          Convert your traffic into smart leads. Shoppers upload one photo and see your clothes on themselves, right on the product page, with no account or install. Browsers turn into confident buyers: fewer doubts at the cart, fewer returns, more orders.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <?= btn('Install Now ' . icon('ArrowRight', 17), ['size' => 'lg', 'open_access' => true]) ?>
          <?= btn('Book a demo', ['size' => 'lg', 'variant' => 'outline', 'open_access' => true]) ?>
        </div>

        <div class="mt-9">
          <p class="text-[10px] font-bold uppercase tracking-[.18em] text-brix-muted/70">Live on</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <a href="<?= e(SHOPIFY_URL) ?>" aria-label="Shopify" class="flex items-center px-4 py-2 text-xs font-semibold text-brix-ink transition hover:border-brix-pink hover:text-brix-pink">
              <img src="/assets/img/logo/shopify-logo.jpg" alt="Shopify" class="h-auto w-30" />
            </a>
          </div>
        </div>
      </div>

      <div class="hero-in-2">
        <div class="overflow-hidden rounded-[28px] border border-brix-ink/10 glass p-4 shadow-[0_30px_90px_-45px_rgba(0,0,0,.35)] sm:p-6">
          <div class="mb-3 flex items-center justify-between gap-3">
            <p data-hero-name class="truncate text-[13px] font-semibold text-brix-ink"><?= e($g['name']) ?></p>
          </div>

          <p class="mb-2 text-[10px] font-bold uppercase tracking-[.18em] text-brix-muted">Pick a garment · tap to try on</p>
          <div class="flex gap-2 overflow-x-auto overflow-y-hidden pb-2">
            <?php foreach ($list as $i => $item): ?>
              <button type="button" data-hero-thumb="<?= $i ?>" aria-label="<?= e($item['name']) ?>" class="h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition <?= $i === 0 ? 'border-brix-pink' : 'border-transparent opacity-70 hover:opacity-100' ?>">
                <img src="<?= e($item['garment']) ?>" data-fb="<?= e($item['tryon']) ?>" <?= $fb ?> alt="<?= e($item['name']) ?>" class="h-full w-full object-cover" />
              </button>
            <?php endforeach; ?>
          </div>

          <div class="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
            <figure>
              <div class="relative">
                <div class="aspect-[3/4] overflow-hidden rounded-2xl bg-white/[.05]">
                  <div class="hero-garment h-full w-full">
                    <img data-hero-garment src="<?= e($g['garment']) ?>" data-fb="<?= e($g['tryon']) ?>" <?= $fb ?> alt="<?= e($g['name']) ?> on the brand's product photo" class="h-full w-full object-cover" />
                  </div>
                </div>
              </div>
              <figcaption class="mt-2 text-center text-[11px] font-semibold text-brix-muted">Garment</figcaption>
            </figure>

            <figure>
              <div class="relative">
                <div class="aspect-[3/4] overflow-hidden rounded-2xl bg-white/[.05]">
                  <div class="hero-shopper h-full w-full">
                    <img data-hero-shopper src="<?= e($shopper) ?>" alt="Shopper photo" class="h-full w-full object-cover" />
                  </div>
                </div>
                <?= $op('+', '-left-[15px] sm:-left-[17px]', 'data-op="plus"') ?>
              </div>
              <figcaption class="mt-2 text-center text-[11px] font-semibold text-brix-muted">Shopper</figcaption>
            </figure>

            <figure>
              <div class="relative">
                <div class="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white/[.05]">
                  <img data-hero-tryon src="<?= e($g['tryon']) ?>" alt="<?= e($g['name']) ?> on the shopper, AI-generated preview" class="hero-tryon h-full w-full object-cover" />

                  <div aria-hidden="true" class="hero-fitting pointer-events-none absolute inset-0 grid place-items-center overflow-hidden bg-white/[.05]">
                    <div class="hero-sweep absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-black/70 to-transparent"></div>
                    <span class="relative rounded-full bg-black/60 px-3 py-1 text-[10px] font-semibold text-brix-pink shadow-sm">Fitting…</span>
                  </div>

                  <span data-hero-badges class="contents">
                    <span class="hero-badge-a absolute left-1.5 top-1.5 rounded-full bg-brix-pink px-1.5 py-0.5 text-[9px] font-semibold leading-none text-black">AI preview</span>
                    <span class="hero-badge-b absolute bottom-2 right-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white">Size M</span>
                  </span>

                  <div data-hero-compare hidden class="absolute inset-0 z-10 bg-white/[.05]">
                    <?= before_after_slider($shopper, $g['tryon'], 'Photo', 'Try on', 'h-full w-full rounded-none') ?>
                  </div>
                </div>
                <?= $op('=', '-left-[15px] sm:-left-[17px]', 'data-op="eq"') ?>
              </div>
              <figcaption class="mt-2 text-center text-[11px] font-semibold text-brix-muted">Try on</figcaption>
            </figure>
          </div>

          <div class="mt-4 flex items-center justify-between gap-3">
            <p class="text-[10px] text-brix-muted">Sample garments and shopper. Representational.</p>
            <?= btn('Compare', ['variant' => 'outline', 'size' => 'sm', 'attrs' => ['data-hero-compare-btn' => true]]) ?>
          </div>
        </div>
        </div>
      </div>
    </div>
  <?php container_close(); ?>
</section>
