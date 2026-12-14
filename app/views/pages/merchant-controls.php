<?php
/** Merchant controls page (port of src/pages/MerchantControlsPage.jsx). JS: public/assets/js/modules/merchant-controls.js */

$PRESETS = [
    'dresses' => [
        'label' => "Women's dresses",
        'cols' => ["Bust", "Waist", "Hip"],
        'rows' => [["XS", "80", "62", "86"], ["S", "84", "66", "90"], ["M", "88", "70", "94"], ["L", "92", "74", "98"], ["XL", "97", "79", "103"]],
    ],
    'shirts' => [
        'label' => "Men's shirts",
        'cols' => ["Chest", "Waist", "Shoulder"],
        'rows' => [["S", "91", "76", "43"], ["M", "97", "82", "45"], ["L", "102", "87", "47"], ["XL", "107", "92", "49"]],
    ],
];
$initial = $PRESETS['dresses'];
?>
<section class="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF]/10 to-black py-14 sm:py-20">
  <div aria-hidden="true" class="pointer-events-none absolute -right-32 -top-24 h-96 w-96 animate-float rounded-full bg-[#FFFFFF]/15 blur-3xl"></div>
  <?php container_open(); ?>
    <div<?= reveal() ?>>
      <?= section_heading([
          'eyebrow' => 'Merchant controls',
          'title' => 'Run the try-on',
          'highlight' => 'from one place.',
          'description' => 'Style the widget, choose which products show try-on, track what shoppers do, and build neat size charts.',
      ]) ?>
    </div>
  <?php container_close(); ?>
</section>

<?php partial('sections/merchant-controls'); ?>

<!-- ============ Size chart builder ============ -->
<section id="size-chart" class="section-space glass" data-size-chart data-presets="<?= e(json_encode($PRESETS, JSON_UNESCAPED_UNICODE)) ?>">
  <?php container_open(); ?>
    <div<?= reveal() ?>>
      <?= section_heading([
          'eyebrow' => 'Size chart builder',
          'title' => 'Create a neat size chart',
          'highlight' => 'with AI or by hand.',
          'description' => 'Let the AI assistant draft a chart from one sentence, or build it manually row by row. Either way, shoppers get a clean, readable size chart.',
      ]) ?>
    </div>

    <div class="mt-12 grid gap-6 lg:grid-cols-2"<?= reveal() ?>>
      <div class="rounded-[28px] border border-[#FFFFFF]/15 bg-white/[.05] p-6 shadow-[0_24px_60px_-34px_rgba(255,255,255,0.45)]">
        <div class="inline-flex rounded-full bg-brix-ink/5 p-1 text-xs font-semibold" role="tablist">
          <?php foreach ([['ai', 'AI assistant', 'Wand2'], ['manual', 'Manual', 'Ruler']] as $n => [$key, $label, $ic]): ?>
            <button type="button" role="tab" data-sc-mode="<?= $key ?>" aria-selected="<?= $n === 0 ? 'true' : 'false' ?>"
              class="relative flex items-center gap-1.5 rounded-full px-4 py-2 transition <?= $n === 0 ? 'text-black bg-brix-pink' : 'text-brix-muted' ?>">
              <span class="relative flex items-center gap-1.5"><?= icon($ic, 14) ?> <?= e($label) ?></span>
            </button>
          <?php endforeach; ?>
        </div>

        <!-- AI mode -->
        <div data-sc-panel="ai" class="mt-5">
          <label class="block">
            <span class="mb-2 block text-xs font-semibold text-brix-ink/70">Tell the assistant what you sell</span>
            <textarea data-sc-prompt rows="3" class="w-full resize-none rounded-xl border border-brix-ink/10 glass p-3 text-sm text-brix-ink outline-none focus:border-[#FFFFFF] focus:ring-2 focus:ring-[#FFFFFF]/10">Create a size chart for women's dresses</textarea>
          </label>

          <div class="mt-3 flex flex-wrap gap-2">
            <?php foreach ($PRESETS as $p): ?>
              <button type="button" data-sc-preset="<?= e(mb_strtolower($p['label'])) ?>" class="rounded-full border border-[#FFFFFF]/30 glass px-3 py-1.5 text-xs font-semibold text-brix-ink transition hover:border-[#FFFFFF] hover:text-brix-pink"><?= e($p['label']) ?></button>
            <?php endforeach; ?>
          </div>

          <?= btn(icon('Sparkles', 16) . '<span data-sc-gen-label>Generate size chart</span>', ['class' => 'mt-5 w-full', 'attrs' => ['data-sc-generate' => true]]) ?>
          <p class="mt-3 text-[11px] text-brix-muted">Review and edit the draft before publishing. Simulated demo.</p>
        </div>

        <!-- Manual mode -->
        <div data-sc-panel="manual" hidden class="mt-5">
          <div data-sc-head class="grid items-center gap-2 text-[11px] font-semibold text-brix-muted"></div>
          <div data-sc-rows class="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1"></div>
          <?= btn(icon('Plus', 15) . ' Add row', ['variant' => 'outline', 'size' => 'sm', 'class' => 'mt-4', 'attrs' => ['data-sc-add' => true]]) ?>
        </div>
      </div>

      <div class="rounded-[28px] border border-brix-ink/10 glass p-6 shadow-[0_24px_60px_-34px_rgba(255,255,255,0.45)]">
        <div class="mb-4 flex items-center justify-between">
          <div>
            <p class="text-xs font-bold uppercase tracking-[.18em] text-brix-muted">What shoppers see</p>
            <h3 class="mt-1 text-lg font-bold text-brix-ink">Size chart</h3>
          </div>
          <span data-sc-count class="rounded-full bg-brix-pink/10 px-3 py-1 text-[11px] font-semibold text-brix-pink"><?= count($initial['rows']) ?> sizes</span>
        </div>

        <div data-sc-loading hidden class="space-y-2.5" aria-busy="true" aria-label="Generating size chart">
          <?php for ($i = 0; $i < 5; $i++): ?>
            <div class="h-9 animate-pulse rounded-lg bg-[#FFFFFF]/10" style="animation-delay:<?= $i * 120 ?>ms"></div>
          <?php endfor; ?>
        </div>

        <div data-sc-table class="overflow-hidden rounded-2xl border border-brix-ink/10">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-white/10 text-left text-xs text-white">
                <th class="px-4 py-3 font-semibold">Size</th>
                <?php foreach ($initial['cols'] as $c): ?><th class="px-4 py-3 font-semibold"><?= e($c) ?> (cm)</th><?php endforeach; ?>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($initial['rows'] as $r => $row): ?>
                <tr class="border-t border-brix-ink/10 <?= $r % 2 ? 'bg-white/[.05]' : 'glass' ?>">
                  <?php foreach ($row as $c => $cell): ?>
                    <td class="px-4 py-3 <?= $c === 0 ? 'font-bold text-brix-pink' : 'text-brix-ink' ?>"><?= e($cell !== '' ? $cell : '—') ?></td>
                  <?php endforeach; ?>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  <?php container_close(); ?>
</section>

<section class="glass py-10 sm:py-8">
  <?php container_open(); ?>
    <div class="mx-auto max-w-2xl text-center"<?= reveal() ?>>
      <h2 class="text-3xl font-bold tracking-tight text-brix-ink">Ready to set it up for your store?</h2>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <?= btn('Get Access', ['open_access' => true]) ?>
        <?= btn('See pricing', ['variant' => 'outline', 'href' => '/pricing']) ?>
      </div>
    </div>
  <?php container_close(); ?>
</section>
