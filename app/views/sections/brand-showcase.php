<?php
$logos = [
    ['Elther', '/assets/img/brands/elther.webp', 60, false],
    ['Jifit', '/assets/img/brands/jifit.webp', 70, true],
    ['Naanal', '/assets/img/brands/naanal.webp', 82, false],
    ['Seedtot', '/assets/img/brands/seedtot.webp', 78, false],
    ['Tirls', '/assets/img/brands/tirls.webp', 70, false],
    ['House of Ko', '/assets/img/brands/house-of-ko.webp', 70, false],
];
$row = array_merge($logos, $logos, $logos, $logos);
?>
<section class="border-y border-brix-ink/10 glass py-9">
  <?php container_open(); ?>
    <p class="text-center text-[10px] font-bold uppercase tracking-[.2em] text-brix-muted/70">Fashion brands trying it on with Brix Try-On</p>
  <?php container_close(); ?>

  <div class="mt-7 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
    <div class="flex w-max animate-marquee items-center gap-16 pr-16">
      <?php foreach ($row as [$name, $src, $h, $white]): ?>
        <img src="<?= e($src) ?>" alt="<?= e($name) ?>" loading="lazy" style="height: <?= (int) $h ?>px" class="w-auto max-w-none object-contain opacity-70 transition hover:opacity-100 <?= 'brightness-0 invert' ?>" />
      <?php endforeach; ?>
    </div>
  </div>
</section>
