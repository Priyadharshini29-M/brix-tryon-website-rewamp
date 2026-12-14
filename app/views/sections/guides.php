<?php
$extra = data('icons_extra');
$xi = function (string $name, int $size, string $class = '') use ($extra) {
    $cls = $class !== '' ? ' class="' . e($class) . '"' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' . $size . '" height="' . $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' . $cls . '>' . ($extra[$name] ?? '') . '</svg>';
};
$guides = [
    ['ShoppingBag', 'Strategy', 'Reduce fashion returns with virtual try-on', 'Explains how showing the fit before purchase can reduce size-related returns, and where to place the widget.', 'Oct 8, 2026', '7 min'],
    ['SlidersHorizontal', 'Setup', 'Mapping variant images for accurate try-ons', 'A step-by-step guide to matching each colour and size with the correct product image.', 'Oct 6, 2026', '8 min'],
    ['ChartNoAxesCombined', 'Analytics', 'Try-on analytics: what to track first', 'Covers which try-on signals predict add-to-cart and how to read them on the dashboard.', 'Oct 4, 2026', '6 min'],
];
?>
<section id="guides" class="section-space">
  <?php container_open(); ?>
    <div class="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
      <?= section_heading(['align' => 'left', 'title' => 'Guides &amp;', 'highlight' => 'resources']) ?>
      <a href="/#guides" class="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brix-pink">
        View all articles <?= icon('ArrowRight', 16, 'transition-transform group-hover:translate-x-1') ?>
      </a>
    </div>

    <div class="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <?php foreach ($guides as [$ic, $category, $title, $excerpt, $date, $read]): ?>
        <a href="#" class="block">
          <?php card_open('group flex h-full flex-col p-5 hover:border-brix-blue hover:shadow-[0_24px_50px_-24px_rgba(255,255,255,0.35)]'); ?>
            <div class="flex items-center justify-between">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brix-blue/10 text-brix-blue transition group-hover:bg-brix-pink group-hover:text-black"><?= $ic === 'ShoppingBag' ? icon($ic, 18) : $xi($ic, 18) ?></div>
              <span class="rounded-full bg-brix-pink/10 px-3 py-1 text-[11px] font-semibold text-brix-pink"><?= e($category) ?></span>
            </div>
            <h3 class="mt-4 text-base font-bold leading-snug text-brix-ink transition-colors group-hover:text-brix-pink"><?= e($title) ?></h3>
            <p class="mt-2 flex-1 text-[13px] leading-6 text-brix-muted"><?= e($excerpt) ?></p>
            <div class="mt-4 flex items-center justify-between border-t border-brix-ink/10 pt-3 text-xs text-brix-muted">
              <span><?= e($date) ?> · <?= e($read) ?></span>
              <?= $xi('ArrowUpRight', 18, 'text-brix-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brix-pink') ?>
            </div>
          <?php card_close(); ?>
        </a>
      <?php endforeach; ?>
    </div>
  <?php container_close(); ?>
</section>
