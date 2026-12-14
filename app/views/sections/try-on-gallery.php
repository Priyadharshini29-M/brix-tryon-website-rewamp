<?php
$examples = data('examples')['examples'];
$row = array_merge($examples, $examples);
?>
<section id="gallery" class="section-space overflow-hidden bg-gradient-to-b from-[#FFFFFF]/10 via-[#FFFFFF]/[.05] to-black">
  <?php container_open(); ?>
    <?= section_heading([
        'eyebrow' => 'Every garment',
        'two_lines' => true,
        'title' => 'Trained on every kind of garment,',
        'highlight' => 'so every look fits right.',
        'description' => 'Brix Try-On’s AI is trained on a wide range of garments, so it understands the hemline, the drape and the fit. The preview on the shopper’s own photo shows how the garment really sits.',
    ]) ?>
  <?php container_close(); ?>

  <div class="mt-14 overflow-hidden">
    <div class="flex w-max animate-marquee gap-4 pr-4 hover:[animation-play-state:paused]">
      <?php foreach ($row as $item): ?>
        <figure class="relative w-56 shrink-0 overflow-hidden rounded-[22px] sm:w-64">
          <img src="<?= e($item['looks'][0]['tryon']) ?>" alt="<?= e($item['title']) ?> try on example" loading="lazy" data-parallax-img class="aspect-[3/4] w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-brix-ink/70 via-transparent to-transparent"></div>
          <figcaption class="absolute bottom-4 left-4 right-4">
            <p class="text-[13px] font-semibold text-white"><?= e($item['title']) ?></p>
            <p class="mt-0.5 text-[11px] text-white/80">Try on · Size <?= e($item['size']) ?></p>
          </figcaption>
        </figure>
      <?php endforeach; ?>
    </div>
  </div>

  <div class="mt-8 flex flex-col items-center gap-3">
    <?= btn('See all examples', ['variant' => 'outline', 'href' => '/examples']) ?>
    <p class="text-[10px] text-brix-muted">Representational AI previews.</p>
  </div>
</section>
