<?php /** "Credits power every try-on" — extra-credit calculator. JS: public/assets/js/modules/credits-wallet.js */ ?>
<section id="credits" class="section-space" data-credit-buy data-rate="8.36" data-min="1" data-max="10000">
  <?php container_open(); ?>
    <div data-reveal="up">
      <?= section_heading([
          'eyebrow' => 'Credits wallet',
          'title' => 'Credits power',
          'highlight' => 'every try-on',
          'description' => '1 try-on image = 2 credits for Western wear and 5 credits for ethnic wear. Start free with 10 credits a month, or pick Growth and buy extra credits anytime.',
      ]) ?>
    </div>

    <div class="mx-auto mt-10 grid max-w-5xl gap-5 lg:grid-cols-[1fr_1.6fr]">
      <?php card_open('', ' data-reveal="up"'); ?>
        <p class="text-xs font-bold uppercase tracking-[.18em] text-[#FFFFFF]">What a credit buys</p>
        <ul class="mt-5 space-y-3">
          <?php foreach ([['Western wear', '2 credits', 'per try-on image'], ['Ethnic wear', '5 credits', 'per try-on image'], ['Credits never expire', 'Top up anytime', 'on Growth and Pro']] as [$a, $b, $c]): ?>
            <li class="flex items-center gap-3 rounded-xl bg-[#F5F5F5]/[.04] px-4 py-3">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF]/10 text-[#FFFFFF]"><?= icon('Check', 14, '', 3) ?></span>
              <span class="text-sm text-[#F5F5F5]"><b class="font-semibold"><?= e($a) ?></b><span class="block text-xs text-[#A3A3A3]"><?= e($b) ?> · <?= e($c) ?></span></span>
            </li>
          <?php endforeach; ?>
        </ul>
      <?php card_close(); ?>

      <?php card_open('', ' data-reveal="up" data-reveal-delay="100"'); ?>
        <h3 class="text-lg font-bold text-[#F5F5F5]">Extra try-ons</h3>
        <p class="mt-2 text-[13px] leading-6 text-[#A3A3A3]">Need more than your monthly credits? Buy extra at ₹<span data-cb-rate>8.36</span> per credit. Credits never expire.</p>

        <div class="mt-5 flex flex-wrap gap-2">
          <?php foreach ([100, 250, 500, 1000, 5000] as $n): ?>
            <button type="button" data-cb-preset="<?= $n ?>" class="rounded-lg border border-[#F5F5F5]/15 px-3.5 py-1.5 text-sm font-semibold text-[#F5F5F5] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"><?= number_format($n) ?></button>
          <?php endforeach; ?>
        </div>

        <div class="mt-6 grid items-end gap-4 sm:grid-cols-[1fr_auto_auto]">
          <div>
            <label for="cb-credits" class="mb-2 block text-sm font-medium text-[#F5F5F5]">Credits</label>
            <input id="cb-credits" data-cb-input type="number" inputmode="numeric" min="1" max="10000" value="100" class="w-full rounded-xl border border-[#F5F5F5]/15 glass px-4 py-3 text-base text-[#F5F5F5] outline-none transition focus:border-[#FFFFFF] focus:ring-2 focus:ring-[#FFFFFF]/10" />
          </div>
          <div>
            <p class="mb-2 text-[13px] font-medium text-[#F5F5F5]">Total</p>
            <p class="text-2xl font-bold text-[#FFFFFF]" data-cb-total>₹836.00</p>
          </div>
          <?= btn('<span>Pay for <span data-cb-count>100</span> credits</span>', ['open_access' => true, 'class' => 'w-full sm:w-auto']) ?>
        </div>
        <p class="mt-3 text-[11px] text-[#A3A3A3]">Between 1 and 10,000 credits per purchase.</p>
      <?php card_close(); ?>
    </div>
  <?php container_close(); ?>
</section>
