<?php
$media = data('assets')['media'];
$sizes = ['XS', 'S', 'M', 'L', 'XL'];
$points = [
    ['Sparkles', 'Build it in minutes', 'Draft a size chart with the AI assistant from one sentence, or create it by hand, row by row.'],
    ['Ruler', 'Neat for every shopper', 'Shoppers get a clean, readable chart that matches your garments and measurements.'],
    ['Check', 'Right size under the try-on', 'Brix Try-On matches a few quick answers to your chart and shows the suggested size beside the look.'],
];
?>
<section id="fit" class="section-space bg-gradient-to-b from-[#FFFFFF]/10 via-[#FFFFFF]/[.05] to-black">
  <?php container_open(); ?>
    <?= section_heading([
        'eyebrow' => 'Size chart · fit guidance',
        'title' => 'See it on you.',
        'highlight' => 'Know your size.',
        'description' => 'A clear size chart turns a good-looking try-on into a confident purchase, and fewer size-related returns.',
    ]) ?>

    <div class="mt-10 grid items-center gap-10 lg:grid-cols-2">
      <div<?= reveal() ?>>
        <ul class="space-y-4">
          <?php foreach ($points as [$ic, $title, $text]): ?>
            <li class="flex gap-4">
              <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brix-pink/10 text-brix-pink"><?= icon($ic, 20) ?></span>
              <div>
                <h3 class="text-base font-bold text-brix-ink"><?= e($title) ?></h3>
                <p class="mt-1 text-[13px] leading-6 text-brix-muted"><?= e($text) ?></p>
              </div>
            </li>
          <?php endforeach; ?>
        </ul>

        <div class="mt-8 flex flex-wrap gap-3">
          <?= btn('Create your size chart ' . icon('ArrowRight', 16), ['href' => '/merchant-controls']) ?>
          <?= btn('How sizes are suggested', ['variant' => 'outline', 'href' => '/#faq']) ?>
        </div>
      </div>

      <div<?= reveal(0.1) ?> class="rounded-[26px] border border-brix-ink/10 bg-white/[.05] p-5 sm:p-6">
        <div class="grid gap-5 sm:grid-cols-2">
          <div class="relative overflow-hidden rounded-2xl glass">
            <img src="<?= e($media['storeTryon']) ?>" alt="Try-on result with a suggested size" loading="lazy" class="aspect-[3/4] w-full object-cover" />
            <span class="absolute bottom-3 left-3 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white">Try on · Size S</span>
          </div>

          <div class="flex flex-col justify-center">
            <p class="text-[11px] text-brix-muted">Suggested from your size chart</p>
            <div class="mt-3 flex gap-1.5">
              <?php foreach ($sizes as $s): ?>
                <span class="flex h-10 flex-1 items-center justify-center rounded-lg text-xs font-bold <?= $s === 'S' ? 'bg-brix-pink text-black' : 'glass text-brix-muted' ?>"><?= e($s) ?></span>
              <?php endforeach; ?>
            </div>
            <p class="mt-4 text-[11px] text-brix-muted">Representational example.</p>
          </div>
        </div>
      </div>
    </div>
  <?php container_close(); ?>
</section>
