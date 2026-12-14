<?php
$columns = [
    ['Explore', [['Fit & size chart', '/#fit'], ['Pricing', '/pricing'], ['Examples', '/examples'], ['Merchant controls', '/merchant-controls']]],
    ['Resources', [['Guides & resources', '/#guides'], ['ROI calculator', '/#roi'], ['Integrations', '/merchant-controls'], ['FAQ', '/#faq']]],
];
?>
<footer class="px-5 py-14 text-brix-ink bg-gradient-to-b from-[#FFFFFF]/15 via-[#FFFFFF]/5 to-black lg:px-12">
  <div class="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
    <div>
      <?= logo() ?>
      <p class="mt-4 max-w-xs text-[13px] leading-7 text-brix-ink/65">AI virtual try-on for Shopify fashion stores. Shoppers upload one photo and see your clothes on themselves.</p>
    </div>

    <?php foreach ($columns as [$title, $links]): ?>
      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-brix-ink/50"><?= e($title) ?></p>
        <ul class="mt-4 space-y-3">
          <?php foreach ($links as [$label, $href]): ?>
            <li><a href="<?= e($href) ?>" class="text-sm text-brix-ink/70 transition-colors hover:text-[#FFFFFF]"><?= e($label) ?></a></li>
          <?php endforeach; ?>
        </ul>
      </div>
    <?php endforeach; ?>

    <div>
      <p class="text-xs font-bold uppercase tracking-widest text-brix-ink/50">Try-On Insights</p>
      <p class="mt-4 text-[13px] leading-6 text-brix-ink/65">Get tips on conversion, returns and try-on analytics.</p>

      <p data-newsletter-done hidden class="mt-4 text-[13px] font-semibold text-[#FFFFFF]">Thanks for subscribing.</p>
      <form data-newsletter class="mt-4 flex gap-2">
        <input type="hidden" name="type" value="newsletter" />
        <?= input_field(['type' => 'email', 'name' => 'email', 'required' => true, 'placeholder' => 'you@store.com', 'attrs' => ['aria-label' => 'Email address'], 'class' => '!border-[#FFFFFF]/20 !bg-black/60 !text-brix-ink placeholder:!text-brix-ink/40']) ?>
        <button type="submit" aria-label="Subscribe" class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFFFFF] text-black transition hover:bg-[#D4D4D8]"><?= icon('ArrowRight', 18) ?></button>
      </form>

      <div class="mt-6 flex gap-4 text-sm">
        <button type="button" data-open-access class="font-semibold text-[#FFFFFF] transition hover:text-[#D4D4D8]">Get Access</button>
      </div>
    </div>
  </div>

  <div class="mx-auto mt-12 flex max-w-7xl flex-wrap tracking-wider items-center justify-between gap-3 border-t border-brix-ink/10 pt-6 text-xs text-brix-ink/50">
    <p>© <?= date('Y') ?> The BRIX-TRYON. DIGIFYCE.</p>
    <div class="flex gap-5">
      <a href="/terms-of-service" target="_blank" rel="noreferrer" class="transition hover:text-[#FFFFFF]">Terms of Use</a>
      <a href="/privacy-policy" target="_blank" rel="noreferrer" class="transition hover:text-[#FFFFFF]">Privacy Policy</a>
    </div>
  </div>
</footer>
