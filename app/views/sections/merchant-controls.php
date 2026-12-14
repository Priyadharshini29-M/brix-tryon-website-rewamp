<?php
/** Widget customiser (port of src/components/sections/MerchantControls.jsx). JS: public/assets/js/modules/merchant-controls.js */

$iconOptions = [
    ['None', 'none', null],
    ['Eye', 'eye', 'Eye'],
    ['Sparkle', 'sparkle', 'Sparkles'],
    ['Camera', 'camera', 'Camera'],
    ['Bag', 'bag', 'ShoppingBag'],
];
$positions = [['Full width', 'full-width'], ['Left', 'left'], ['Right', 'right'], ['Center', 'center'], ['Match theme', 'match-theme']];
$hoverOptions = [['Lift', 'lift'], ['Grow', 'grow'], ['Shadow', 'shadow'], ['Fade', 'fade']];
$animationOptions = [['Shine', 'shine'], ['Pulse', 'pulse'], ['Bounce', 'bounce'], ['None', 'none']];

$selectCls = 'w-full rounded-lg border border-brix-ink/10 glass px-3 py-2 text-sm text-brix-ink outline-none transition focus:border-[#FFFFFF]';
$labelCls = 'mb-1.5 block text-sm font-medium text-brix-ink';

$panelOpen = function (string $title, string $text): void {
    echo '<div class="flex min-w-0 flex-col rounded-xl border border-[#FFFFFF]/15 bg-white/[.05] p-4 shadow-sm transition hover:shadow-md">'
        . '<h3 class="text-base font-bold text-brix-ink">' . e($title) . '</h3>'
        . '<p class="mt-1 text-[11px] leading-5 text-brix-muted">' . e($text) . '</p>'
        . '<div class="mt-4 flex-1">';
};
$panelClose = function (): void {
    echo '</div></div>';
};
?>
<section id="controls" data-merchant-controls class="bg-gradient-to-b from-[#FFFFFF]/10 via-[#FFFFFF]/[.05] to-black py-7 sm:py-9 lg:py-10">
  <style>
    @keyframes widgetShine {
      0% { background-position: 200% center; }
      100% { background-position: -200% center; }
    }
    .widget-shine {
      background-image: linear-gradient(110deg, var(--widget-color) 35%, rgba(255,255,255,0.65) 50%, var(--widget-color) 65%);
      background-size: 200% 100%;
      animation: widgetShine 2.5s linear infinite;
    }
  </style>

  <?php container_open(); ?>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">

      <?php $panelOpen('Widget settings', 'Adjust button text, colours and corner radius.'); ?>
        <div class="space-y-4">
          <?= input_field(['label' => 'Button text', 'value' => 'Try On This Look', 'attrs' => ['maxlength' => '24', 'data-mc' => 'label']]) ?>

          <div>
            <p class="mb-2 text-[13px] font-medium text-brix-ink">Button colour</p>
            <div class="flex items-center gap-3">
              <input type="color" data-mc="color" value="#FFFFFF" class="h-9 w-10 cursor-pointer rounded-lg border-0 bg-transparent" />
              <span class="text-xs text-brix-muted" data-mc-out="color">#FFFFFF</span>
            </div>
          </div>

          <label class="block">
            <span class="mb-2 block text-sm font-medium text-brix-ink">Corner radius · <span data-mc-out="radius">12</span>px</span>
            <input type="range" min="0" max="28" value="12" data-mc="radius" class="w-full accent-[#FFFFFF]" />
          </label>
        </div>
      <?php $panelClose(); ?>

      <?php $panelOpen('Icon customization', 'Choose an icon and customize its colour.'); ?>
        <div>
          <p class="mb-2 text-[13px] font-medium text-brix-ink">Select icon</p>
          <div class="grid grid-cols-3 gap-2">
            <?php foreach ($iconOptions as [$name, $value, $ic]): $on = $value === 'sparkle'; ?>
              <button type="button" data-mc-icon="<?= e($value) ?>"
                class="flex flex-col items-center gap-1.5 rounded-lg border p-2 transition <?= $on ? 'border-[#FFFFFF] bg-[#FFFFFF]/5 text-[#FFFFFF]' : 'border-brix-ink/10 text-brix-ink/60 hover:border-[#FFFFFF]/40' ?>">
                <?= $ic ? icon($ic, 19) : '<span class="text-lg font-medium">—</span>' ?>
                <span class="text-xs font-medium"><?= e($name) ?></span>
              </button>
            <?php endforeach; ?>
          </div>
        </div>

        <div class="mt-4">
          <p class="mb-2 text-[13px] font-medium text-brix-ink">Icon colour</p>
          <div class="flex items-center gap-3">
            <input type="color" data-mc="iconColor" value="#ffffff" class="h-9 w-10 cursor-pointer rounded-lg border-0 bg-transparent" />
            <span class="text-xs text-brix-muted" data-mc-out="iconColor">#FFFFFF</span>
          </div>
        </div>
      <?php $panelClose(); ?>

      <?php $panelOpen('Position & interactions', 'Control widget placement, hover behaviour and animation.'); ?>
        <div class="space-y-3">
          <div>
            <label class="<?= $labelCls ?>">Widget position</label>
            <select data-mc="position" class="<?= $selectCls ?>">
              <?php foreach ($positions as [$l, $v]): ?><option value="<?= e($v) ?>"<?= $v === 'right' ? ' selected' : '' ?>><?= e($l) ?></option><?php endforeach; ?>
            </select>
          </div>
          <div>
            <label class="<?= $labelCls ?>">Hover effect</label>
            <select data-mc="hover" class="<?= $selectCls ?>">
              <?php foreach ($hoverOptions as [$l, $v]): ?><option value="<?= e($v) ?>"<?= $v === 'lift' ? ' selected' : '' ?>><?= e($l) ?></option><?php endforeach; ?>
            </select>
          </div>
          <div>
            <label class="<?= $labelCls ?>">Animation</label>
            <select data-mc="animation" class="<?= $selectCls ?>">
              <?php foreach ($animationOptions as [$l, $v]): ?><option value="<?= e($v) ?>"<?= $v === 'none' ? ' selected' : '' ?>><?= e($l) ?></option><?php endforeach; ?>
            </select>
          </div>
        </div>
      <?php $panelClose(); ?>

    </div>

    <div class="mx-auto mt-6 max-w-3xl rounded-xl border border-brix-ink/10 glass p-4 shadow-sm sm:p-5">
      <div class="text-center">
        <p class="text-xs font-bold uppercase tracking-widest text-[#FFFFFF]">Live preview</p>
      </div>

      <div class="mt-4 overflow-hidden rounded-2xl border border-brix-ink/10 glass shadow-[0_20px_50px_-25px_rgba(0,0,0,.35)]">
        <!-- browser bar -->
        <div class="flex items-center gap-3 border-b border-brix-ink/10 bg-white/[.05] px-4 py-2.5">
          <span class="flex gap-1.5"><i class="h-2.5 w-2.5 rounded-full bg-[#FF6058]"></i><i class="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]"></i><i class="h-2.5 w-2.5 rounded-full bg-[#27C93F]"></i></span>
          <span class="flex-1 truncate rounded-md glass px-3 py-1 text-center text-[10px] text-brix-muted">yourstore.com/products/kurta-set</span>
          <span class="rounded-full bg-[#FFFFFF]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#FFFFFF]">Live preview</span>
        </div>

        <div class="grid gap-6 p-5 sm:grid-cols-[minmax(0,.9fr)_1.1fr] sm:p-7">
          <div class="relative overflow-hidden rounded-xl bg-white/[.05]">
            <img src="/assets/img/examples/kurta-set.png" alt="Kurta set product photo" class="aspect-[4/5] w-full object-cover" loading="lazy" />
            <span class="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-brix-ink">New</span>
          </div>

          <div class="flex flex-col">
            <p class="text-[10px] font-bold uppercase tracking-widest text-brix-muted/70">Ethnic wear</p>
            <h3 class="mt-1 text-xl font-bold text-brix-ink">Embroidered Kurta Set</h3>
            <p class="mt-1 flex items-center gap-1 text-[11px] text-brix-muted"><span class="text-[#FFFFFF]">★★★★★</span> 4.8 · 126 reviews</p>
            <p class="mt-3 text-2xl font-bold text-brix-ink">₹2,499 <span class="ml-1 text-sm font-medium text-brix-muted line-through">₹3,299</span></p>

            <p class="mt-5 text-[11px] font-semibold text-brix-ink">Size</p>
            <div class="mt-2 flex gap-2">
              <?php foreach (['XS', 'S', 'M', 'L', 'XL'] as $i => $sz): ?>
                <span class="flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-semibold <?= $sz === 'M' ? 'border-brix-ink bg-white/10 text-white' : 'border-brix-ink/15 text-brix-ink' ?>"><?= $sz ?></span>
              <?php endforeach; ?>
            </div>

            <div data-mc-wrap class="mt-5 flex w-fit justify-end ml-auto">
              <button type="button" data-mc-btn
                class="relative flex items-center justify-center gap-2 overflow-hidden px-5 py-3 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 w-fit"
                style="background-color:#FFFFFF;border-radius:12px;--widget-color:#FFFFFF">
                <span data-mc-btn-icon class="inline-flex" style="color:#ffffff"><?= icon('Sparkles', 18) ?></span>
                <span data-mc-btn-label>Try On This Look</span>
              </button>
            </div>

            <div class="mt-3 flex items-center justify-center rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white">Add to cart</div>
          </div>
        </div>
      </div>

      <!-- Icon SVGs cloned by JS into the preview button -->
      <template data-mc-icons>
        <?php foreach ($iconOptions as [$name, $value, $ic]): if ($ic): ?>
          <span data-v="<?= e($value) ?>"><?= icon($ic, 18) ?></span>
        <?php endif; endforeach; ?>
      </template>

      <div class="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-brix-muted">
        <span>Position: <span data-mc-out="position-label">Right</span></span>
        <span>·</span>
        <span>Hover: <span data-mc-out="hover-label">Lift</span></span>
        <span>·</span>
        <span>Animation: <span data-mc-out="animation-label">None</span></span>
      </div>
    </div>
  <?php container_close(); ?>
</section>
