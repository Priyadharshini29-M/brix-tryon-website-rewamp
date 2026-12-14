<?php
$links = [
    ['Challenges', '/#problem'],
    ['Merchant solutions', '/merchant-controls'],
    ['Integrations', '/integrations'],
    ['Pricing', '/pricing'],
    ['Our AI Modals', '/examples'],
];
$legal = [['Terms of Use', '/terms-of-service'], ['Privacy Policy', '/privacy-policy']];
$onLegal = in_array($GLOBALS['current_path'], array_column($legal, 1), true);
$navLinks = $onLegal ? array_merge($links, $legal) : $links;
?>
<header class="sticky top-0 z-40 border-b border-[#F5F5F5]/10 bg-black/60 backdrop-blur">
  <nav class="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-12">
    <?= logo() ?>

    <div class="hidden items-center gap-5 lg:flex xl:gap-7">
      <?php foreach ($navLinks as [$label, $href]): $cur = is_current($href); ?>
        <a href="<?= e($href) ?>" <?= $cur ? 'aria-current="page"' : '' ?> class="text-sm font-medium transition hover:text-[#FFFFFF] <?= $cur ? 'text-[#FFFFFF]' : 'text-[#A3A3A3]' ?>"><?= e($label) ?></a>
      <?php endforeach; ?>
    </div>

    <div class="hidden items-center gap-4 lg:flex xl:gap-5">
      <?= btn(icon('ShoppingBag', 16) . ' Install for Free', ['size' => 'sm', 'variant' => 'outline', 'href' => SHOPIFY_URL, 'external' => true, 'class' => 'inline-flex']) ?>
      <?= btn('Get Access', ['size' => 'sm', 'open_access' => true]) ?>
    </div>

    <button type="button" data-nav-toggle aria-label="Toggle navigation" aria-expanded="false" class="text-[#F5F5F5] lg:hidden">
      <span data-nav-icon-open><?= icon('Menu', 25) ?></span>
      <span data-nav-icon-close class="hidden"><?= icon('X', 25) ?></span>
    </button>
  </nav>

  <div data-nav-menu hidden class="max-h-[80vh] overflow-y-auto border-t border-[#F5F5F5]/10 glass px-5 py-5 lg:hidden">
    <?php foreach ($navLinks as [$label, $href]): $cur = is_current($href); ?>
      <a href="<?= e($href) ?>" class="block py-3 text-sm font-medium <?= $cur ? 'text-[#FFFFFF]' : 'text-[#F5F5F5]' ?>"><?= e($label) ?></a>
    <?php endforeach; ?>
    <div class="mt-3 flex flex-col gap-3">
      <?= btn('Get Access', ['class' => 'w-full', 'open_access' => true]) ?>
      <?= btn(icon('ShoppingBag', 16) . ' Install for Free', ['variant' => 'outline', 'class' => 'w-full', 'href' => SHOPIFY_URL, 'external' => true]) ?>
    </div>
  </div>
</header>
