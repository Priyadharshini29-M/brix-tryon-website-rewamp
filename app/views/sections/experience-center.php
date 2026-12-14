<?php
$media = data('assets')['media'];
$points = [
    'Photoreal try on, on a wall-mounted screen',
    'A size from the measured body and your size chart',
    'The photo is deleted when the session ends',
];
?>
<section id="experience" class="section-space bg-white/[.05] to-black text-white">
  <?php container_open(); ?>
    <div class="grid items-center gap-12 lg:grid-cols-2">
      <div>
        <?= section_heading([
            'align' => 'left',
            'eyebrow' => 'Experience Center · in store',
            'title' => 'In your store,',
            'highlight' => 'try-on measures the body.',
            'description' => 'Cameras and AI measure chest, waist, hips, shoulders, sleeve and inseam, then read the fit zone by zone. A generic try on shows how a garment looks. This shows how it fits.',
        ]) ?>
        <ul class="mt-8 space-y-3">
          <?php foreach ($points as $p): ?>
            <li class="flex gap-3 text-sm text-brix-ink/75"><?= icon('Check', 17, 'mt-0.5 shrink-0 text-brix-yellow') ?><?= e($p) ?></li>
          <?php endforeach; ?>
        </ul>
        <div class="mt-8 flex flex-wrap gap-3">
          <?= btn('See Your Fit', ['variant' => 'white', 'href' => '/#fit']) ?>
          <?= btn('Get Access', ['variant' => 'outline', 'class' => 'border-white/30 text-white hover:bg-white/10', 'open_access' => true]) ?>
        </div>
      </div>
      <figure>
        <img src="<?= e($media['experienceCenter']) ?>" alt="A shopper using a Brix Try-On screen in a fashion store" loading="lazy" data-parallax-img class="h-[500px] w-full rounded-[28px] object-cover" />
        <figcaption class="mt-3 text-center text-[10px] text-white/40">Representational</figcaption>
      </figure>
    </div>
  <?php container_close(); ?>
</section>
