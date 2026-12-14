<?php
$steps = [
    ['/assets/img/uploads/feature-1.png', 'Tap Try on', 'A shopper about to tap Try on on a product page on her phone'],
    ['/assets/img/uploads/feature-2.png', 'Capture live', 'A phone camera capturing a full-length live photo of a shopper'],
    ['/assets/img/uploads/feature-3.png', 'See the look', 'A phone showing the shopper wearing a blush pink blazer and trousers'],
];
$features = [
    ['04', 'Your real garment', 'Print, texture, seams and buttons come straight from your product photo, placed on the shopper.', 'Shirt'],
    ['05', 'Their body, unchanged', 'Same height, same shape. Only the clothes change.', 'UserCheck'],
    ['06', 'Size, then buy', 'The look comes with the size that fits. Shoppers can add to cart, buy now, save it or share it on WhatsApp.', 'ShoppingBag'],
];
$last = count($steps) - 1;
?>
<section id="features" class="section-space bg-white/[.05]">
  <?php container_open(); ?>
    <?= section_heading([
        'eyebrow' => 'How shoppers use it',
        'title' => 'From the product page to the look,',
        'highlight' => 'in a few taps.',
        'description' => 'Shoppers see how a garment really sits on them before they buy, using their own photo, uploaded or captured live.',
    ]) ?>

    <div class="-mx-5 mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
      <?php foreach ($steps as $i => [$src, $label, $alt]): ?>
        <figure class="group relative min-w-[78%] snap-center sm:min-w-[60%] md:min-w-0"<?= reveal($i * 0.15) ?>>
          <div class="relative overflow-hidden rounded-3xl border border-brix-ink/10 glass shadow-[0_30px_80px_-45px_rgba(0,0,0,.4)]">
            <img src="<?= e($src) ?>" alt="<?= e($alt) ?>" loading="lazy" class="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105" />
            <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-brix-ink/55 to-transparent"></div>
            <figcaption class="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/60 py-1.5 pl-1.5 pr-3.5 text-xs font-semibold text-brix-ink shadow-md">
              <span class="flex h-5 w-5 items-center justify-center rounded-full bg-brix-pink text-[10px] font-bold text-black"><?= $i + 1 ?></span>
              <?= e($label) ?>
            </figcaption>
          </div>
          <?php if ($i < $last): ?>
            <span aria-hidden="true" class="absolute -right-[22px] top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full glass text-brix-pink shadow-[0_10px_26px_-10px_rgba(255,255,255,0.6)] ring-1 ring-brix-pink/20 md:flex"><?= icon('ArrowRight', 16) ?></span>
          <?php endif; ?>
        </figure>
      <?php endforeach; ?>
    </div>

    <div class="mt-10 grid gap-5 md:grid-cols-3">
      <?php foreach ($features as [$number, $title, $description, $ic]): ?>
        <?= feature_card($title, $description, $ic, $number) ?>
      <?php endforeach; ?>
    </div>
  <?php container_close(); ?>
</section>
