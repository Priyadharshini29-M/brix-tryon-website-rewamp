<?php
$a = data('assets');
$items = array_merge($a['garments'], $a['garmentsHis']);
?>
<section id="orbit" class="relative overflow-hidden py-16 lg:py-24">
  <?php container_open(); ?>
    <?= section_heading([
        'eyebrow' => 'Interactive 3D',
        'title' => 'Spin through every',
        'highlight' => 'look.',
        'description' => 'Drag to rotate. Every card is a real Brix Try-On result, generated from one shopper photo.',
    ]) ?>
  <?php container_close(); ?>

  <div class="mt-10" <?= reveal(0.1, 'scale') ?>>
    <div class="orbit-scene" data-orbit aria-label="3D carousel of try-on results. Drag to rotate.">
      <div class="orbit-ring">
        <?php foreach ($items as $it): ?>
          <figure class="orbit-card glass m-0">
            <img src="<?= e($it['tryon']) ?>" alt="<?= e($it['name']) ?> try-on result" loading="lazy" draggable="false" />
            <span><?= e($it['name']) ?></span>
          </figure>
        <?php endforeach; ?>
      </div>
      <div class="orbit-floor" aria-hidden="true"></div>
    </div>
    <p class="mt-4 text-center text-[11px] font-medium uppercase tracking-[.22em] text-brix-muted">Drag to rotate</p>
  </div>
</section>
