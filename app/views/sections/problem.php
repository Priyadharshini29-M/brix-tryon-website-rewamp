<?php
// Put your three clips in public/assets/img/motion/ and set the file names here.
// .mp4 / .webm play as a looping video, anything else (.gif, .webp) shows as an image.
$cards = [
    ['media' => '/assets/img/motion/v1.gif?v=20261128', 'label' => 'Try-on', 'title' => 'Decide in one look',
     'text' => 'Shoppers upload one photo and see your real garment on themselves, right on the product page, with no account or install. The look and the size are answered in one place, so the decision is quick and the doubts at the cart are fewer.'],
    ['media' => '/assets/img/motion/v2.gif?v=20261128', 'label' => 'Analytics', 'title' => 'See how far it goes',
     'text' => 'Track how many shoppers tried on, which products they tried, and who added to cart or left their details. You see how far each shopper came, from the first try-on to the purchase, and how much your customers actually use it.'],
    ['media' => '/assets/img/motion/v3.gif?v=20261128', 'label' => 'Integrations', 'title' => 'Connect in minutes',
     'text' => 'Install the Shopify app and the try-on is live on your product pages in about five minutes. Then send every confirmed lead to your WhatsApp, email and automation tools such as Klaviyo, Interakt or Zapier.'],
];
$cls = 'block h-auto w-full bg-white/[.05] object-contain';
?>
<section id="problem" class="section-space bg-gradient-to-b from-[#FFFFFF]/10 via-[#FFFFFF]/[.05] to-black">
  <?php container_open(); ?>
    <?= section_heading([
        'eyebrow' => 'How it works',
        'title' => 'See it, track it,',
        'highlight' => 'connect it.',
        'description' => "A photo of a model can't answer the questions a shopper has. Brix-Tryon shows the look on them, tells you how it performs, and plugs into the tools you already use.",
    ]) ?>

    <div class="mt-14 grid gap-5 lg:grid-cols-3">
      <?php foreach ($cards as $c): ?>
        <?php card_open('flex flex-col overflow-hidden p-0'); ?>
          <?php if (preg_match('/\.(mp4|webm|mov)$/i', $c['media'])): ?>
            <video src="<?= e($c['media']) ?>" aria-label="<?= e($c['title']) ?>" autoplay muted loop playsinline preload="metadata" class="<?= $cls ?>"></video>
          <?php else: ?>
            <img src="<?= e($c['media']) ?>" alt="<?= e($c['title']) ?>" loading="lazy" class="<?= $cls ?>" />
          <?php endif; ?>
          <div class="flex flex-1 flex-col p-7">
            <span class="w-fit rounded-full bg-[#FFFFFF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#FFFFFF]"><?= e($c['label']) ?></span>
            <h3 class="mt-4 text-lg font-semibold text-brix-ink"><?= e($c['title']) ?></h3>
            <p class="mt-3 text-[13px] leading-7 text-brix-muted"><?= e($c['text']) ?></p>
          </div>
        <?php card_close(); ?>
      <?php endforeach; ?>
    </div>
  <?php container_close(); ?>
</section>
