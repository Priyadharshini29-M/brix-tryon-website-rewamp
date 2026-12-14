<?php
$reviews = [
    ['Elther', '/assets/img/brands/elther.webp', false, 'This BRIX TryOn app brings something new to our online store. Customers can interact with clothing products instead of just looking at regular product images it makes the overall experience good.'],
    ['Seedtot', '/assets/img/brands/seedtot.webp', false, 'Return rates dropped by 18%. This app paid for itself within the first week of installation.'],
    ['House Of Ko', '/assets/img/brands/house-of-ko.webp', false, "The virtual try-on feature gives shoppers a more interactive way to explore our products. It's especially interesting for all outfits where visual presentation matters a lot."],
    ['Naanal', '/assets/img/brands/naanal.webp', false, 'Loved trying on different outfits virtually! Makes shopping so much easier and fun.'],
    ['Tirls', '/assets/img/brands/tirls.webp', false, 'The app works well overall and the virtual try-on results are quite good for most of our products. Would love to see faster processing in future updates'],
    ['Jifit', '/assets/img/brands/jifit.webp', true, 'A super convenient way to try different styles without actually changing outfits. Love it!'],
];
$n = count($reviews);
$loop = array_merge($reviews, $reviews, $reviews, $reviews);
?>
<section id="customers" class="section-space overflow-hidden bg-gradient-to-b from-[#FFFFFF]/10 via-[#FFFFFF]/[.06] to-[#FFFFFF]/10">
  <?php container_open(); ?>
    <?= section_heading(['eyebrow' => 'What Merchants Say', 'title' => 'Loved by fashion brands']) ?>
  <?php container_close(); ?>

  <div class="mt-10 overflow-hidden pb-12 pt-6 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
    <div class="flex w-max animate-marquee gap-5 pr-5 hover:[animation-play-state:paused]">
      <?php foreach ($loop as $i => [$company, $logo, $white, $quote]): ?>
        <div class="animate-wave w-80 shrink-0" style="animation-delay:-<?= ($i % $n) * 0.7 ?>s">
          <article class="flex h-full flex-col rounded-[20px] border border-brix-ink/10 glass p-6 shadow-[0_18px_30px_-12px_rgba(255,255,255,0.45)]">
            <div class="flex gap-1" aria-label="5 out of 5 stars">
              <?php for ($s = 0; $s < 5; $s++): ?><?= icon('Star', 16, 'fill-brix-yellow text-brix-yellow') ?><?php endfor; ?>
            </div>
            <p class="mt-4 flex-1 text-[13px] leading-7 text-brix-muted">&ldquo;<?= e($quote) ?>&rdquo;</p>
            <div class="mt-5 h-px w-full bg-brix-pink/30"></div>
            <div class="mt-4 flex items-center justify-center">
              <img src="<?= e($logo) ?>" alt="<?= e($company) ?>" loading="lazy" class="h-10 w-auto max-w-[140px] object-contain <?= $white ? 'brightness-0' : '' ?>" />
            </div>
          </article>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>
