<section id="pricing" class="section-space relative overflow-hidden bg-transparent">
  <?php container_open('relative'); ?>
    <?= section_heading([
        'eyebrow' => 'Pricing',
        'title' => 'Choose Your',
        'highlight' => 'Plan',
        'description' => 'Start free with 10 try-ons a month, upgrade to Growth or Pro as you scale, or talk to us about Enterprise for high-volume stores.',
    ]) ?>
    <?php partial('partials/pricing-plans'); ?>
    <p class="mt-8 text-center text-[11px] font-medium text-brix-muted">Shopify 2.0 native integration · No hidden fees · Cancel anytime</p>
  <?php container_close(); ?>
</section>
