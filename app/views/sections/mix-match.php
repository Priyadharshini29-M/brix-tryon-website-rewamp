<?php
$ex = data('examples')['examples'];
$tops = ['crop-top', 'hoodie'];
$bottoms = ['skirt', 'cargo-pants', 'baggy-jeans'];
$items = [];
foreach ($ex as $e) {
    $shopper = $e['looks'][0]['shopper'];
    $who = str_contains($shopper, 'mens') ? 'male' : 'female';
    $cat = in_array($e['slug'], $tops, true) ? 'tops' : (in_array($e['slug'], $bottoms, true) ? 'bottoms' : 'outfits');
    $items[] = ['id' => $e['slug'], 'name' => $e['title'], 'garment' => $e['garment'], 'tryon' => $e['looks'][0]['tryon'], 'shopper' => $shopper, 'who' => $who, 'cat' => $cat];
}
$a = data('assets');
?>
<section id="mix" data-mix class="relative overflow-hidden py-16 lg:py-24">
  <script type="application/json" data-mix-data><?= json_encode(['items' => $items], JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
  <?php container_open(); ?>
    <div class="grid items-center gap-12 lg:grid-cols-[1fr_.8fr] lg:gap-16">
      <div class="text-center lg:text-left">
        <div class="tracking-widest uppercase mb-5"><?= badge('Live outfit change') ?></div>
        <h2 class="text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Mix &amp; match <span class="font-serif font-normal italic">at scale.</span></h2>
        <p class="mx-auto mt-5 max-w-xl text-sm leading-7 text-brix-muted sm:text-base lg:mx-0">Tap any top, bottom or full outfit and watch it appear on the model in seconds. Every look is a real Brix Try-On result, with no reshoots.</p>

        <div class="mt-8 flex justify-center lg:justify-start">
          <div data-mix-who class="mx-seg glass-pill relative rounded-full p-1.5">
            <span class="mx-seg-pill" aria-hidden="true"></span>
            <button type="button" data-who="female" class="is-on">Female</button>
            <button type="button" data-who="male">Male</button>
          </div>
        </div>

        <div data-mix-cats class="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start"></div>

        <div class="relative mt-8">
          <div data-mix-thumbs class="mx-thumbs" role="list"></div>
        </div>
        <p class="mt-5 text-[11px] text-brix-muted">Sample garments and shoppers. Representational.</p>
      </div>

      <div class="mx-phone-wrap stage-3d">
        <div data-mix-phone class="mx-phone">
          <span class="mx-cam" aria-hidden="true"></span>
          <div class="mx-screen" data-mix-screen>
            <img data-mix-base src="<?= e($items[0]['tryon']) ?>" alt="Model wearing the selected outfit" class="mx-img" draggable="false" />
            <img data-mix-next alt="" class="mx-img mx-next" draggable="false" />
            <div class="mx-scan" aria-hidden="true"></div>
            <span class="mx-badge" data-mix-label><?= e($items[0]['name']) ?></span>
            <span class="mx-fit" aria-hidden="true">Fitting…</span>
          </div>
        </div>
        <span class="float-chip glass-pill inline-flex -left-2 top-16 hidden sm:block" data-parallax="0.35">✦ AI preview</span>
        <span class="float-chip glass-pill inline-flex -right-2 bottom-28 hidden sm:block" data-parallax="0.5" style="animation-delay:-3s">⚡ 2s render</span>
      </div>
    </div>
  <?php container_close(); ?>
</section>
