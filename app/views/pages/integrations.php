<?php
/** Integrations page (port of src/pages/IntegrationsPage.jsx). Interactivity: public/assets/js/modules/integrations.js */

if (!function_exists('int_icon')) {
    /** Lucide icons not present in app/data/icons.php. */
    function int_icon(string $name, int $size = 16, string $class = ''): string
    {
        static $paths = [
            'BellRing' => '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M22 8c0-2.3-.8-4.3-2-6"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/>',
            'CheckCheck' => '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
            'Mail' => '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
            'MessageCircle' => '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
            'Search' => '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
            'Send' => '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
        ];
        if (isset($paths[$name])) {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="' . $size . '" height="' . $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' . ($class !== '' ? ' class="' . e($class) . '"' : '') . '>' . $paths[$name] . '</svg>';
        }
        return icon($name, $size, $class);
    }
}

$TABS = ["All", "Automations", "WhatsApp", "Email & Marketing"];

$INTEGRATIONS = [
    ['name' => "Zapier, Make & webhooks", 'tab' => "Automations", 'tag' => "Automations", 'letter' => "Z", 'color' => "#FF4F00", 'recommended' => true, 'recommended' => true, 'text' => "Send every lead to Zapier, Make, n8n, Pabbly or your own server."],
    ['name' => "Klaviyo", 'tab' => "Email & Marketing", 'tag' => "Email & Marketing", 'letter' => "K", 'color' => "#111111", 'text' => "Stream try-on leads and events into your Klaviyo lists and flows."],
    ['name' => "Brevo", 'tab' => "Email & Marketing", 'tag' => "Email & Marketing", 'letter' => "B", 'color' => "#0B9D63", 'recommended' => true, 'text' => "Add try-on shoppers to a Brevo list for email and WhatsApp campaigns."],
    ['name' => "Interakt", 'tab' => "WhatsApp", 'tag' => "WhatsApp", 'letter' => "I", 'color' => "#1D4ED8", 'recommended' => true, 'text' => "Start WhatsApp journeys in Interakt the moment a shopper confirms."],
    ['name' => "WATI", 'tab' => "WhatsApp", 'tag' => "WhatsApp", 'letter' => "W", 'color' => "#16A34A", 'text' => "Add shoppers to WATI with the product and try-on image for broadcasts and flows."],
    ['name' => "AiSensy", 'tab' => "WhatsApp", 'tag' => "WhatsApp", 'letter' => "A", 'color' => "#7C3AED", 'text' => "Send your approved WhatsApp template through a live AiSensy campaign."],
];

$LEADS_IMG = "/assets/img/product/brix-leads-dashboard.png";

$exs = data('examples')['examples'];
$sample = null;
foreach ($exs as $x) {
    if ($x['slug'] === 'evening-gown') {
        $sample = $x;
        break;
    }
}
$sample ??= $exs[0];
$sampleTitle = mb_strtolower($sample['title']);
$sampleImg = $sample['looks'][0]['tryon'];

$count = function (string $t) use ($INTEGRATIONS): int {
    return $t === 'All' ? count($INTEGRATIONS) : count(array_filter($INTEGRATIONS, fn($i) => $i['tab'] === $t));
};

$integrationCard = function (array $item, bool $withData = false): string {
    $soon = !empty($item['soon']);
    $attrs = $withData ? ' data-int-card data-tab="' . e($item['tab']) . '" data-text="' . e(mb_strtolower($item['name'] . ' ' . $item['tag'] . ' ' . $item['text'])) . '"' : '';
    $h = '<article class="rounded-2xl border border-white/10 glass p-5 transition hover:border-[#D4D4D8] hover:shadow-sm' . ($soon ? ' opacity-80' : '') . '"' . $attrs . '>';
    $h .= '<div class="flex items-center justify-between gap-2"><span class="rounded-md bg-white/[.06] px-2.5 py-1 text-xs font-medium text-[#A3A3A3]">' . e($item['tag']) . '</span>';
    if ($soon) {
        $h .= '<span class="text-xs text-[#8A8A8A]">Coming soon</span>';
    }
    $h .= '</div><div class="mt-3 flex gap-4">'
        . '<span aria-hidden="true" class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white" style="background-color:' . e($item['color']) . '">' . e($item['letter']) . '</span>'
        . '<div><h4 class="text-[15px] font-semibold text-[#F5F5F5]">' . e($item['name']) . '</h4><p class="mt-1.5 text-[13px] leading-6 text-[#A3A3A3]">' . e($item['text']) . '</p></div>'
        . '</div></article>';
    return $h;
};

$pillOn = 'glass text-[#F5F5F5] shadow-sm';
$pillOff = 'text-[#A3A3A3] hover:text-[#F5F5F5]';
$pillBase = 'relative flex items-center gap-2 rounded-lg px-5 py-2.5 transition';
$grid = 'mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3';

$steps = [
    ['Camera', "Shopper tries a look", "The try-on image is saved with the shopper's session."],
    ['BellRing', "30 minutes later", "ZingBot checks if they still haven't bought."],
    ['Send', "Reminder goes out", null],
];
?>
<style>
  @keyframes bx-fill { from { width: 0 } to { width: 100% } }
  @keyframes bx-bubble { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
  @keyframes bx-ring { from { box-shadow: 0 0 0 0 rgba(255,255,255,.4) } to { box-shadow: 0 0 0 12px rgba(255,255,255,0) } }
  @keyframes bx-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
  @keyframes bx-grow { from { transform: scaleY(0) } to { transform: scaleY(1) } }
  .bx-fill { animation: bx-fill 1.6s ease both }
  .bx-bubble { animation: bx-bubble .5s ease 1.7s both }
  .bx-ring { animation: bx-ring 2.2s infinite }
  .bx-bob { animation: bx-bob 5s ease-in-out infinite }
  .bx-line { animation: bx-grow 1.4s ease-out both }
  @media (prefers-reduced-motion: reduce) { .bx-fill, .bx-bubble, .bx-ring, .bx-bob, .bx-line { animation: none } }
</style>

<div class="bg-brand-soft relative overflow-hidden">
  <div aria-hidden="true" class="animate-float pointer-events-none absolute -left-40 top-10 h-[460px] w-[460px] rounded-full bg-[#FFFFFF]/20 blur-3xl"></div>
  <div aria-hidden="true" class="animate-float pointer-events-none absolute -right-44 top-[35%] h-[520px] w-[520px] rounded-full bg-[#8A8A8A]/20 blur-3xl [animation-delay:-5s]"></div>
  <div aria-hidden="true" class="animate-float pointer-events-none absolute -left-24 bottom-10 h-[420px] w-[420px] rounded-full bg-[#8A8A8A]/20 blur-3xl [animation-delay:-9s]"></div>

  <div class="relative">

    <!-- ============ Reminders ============ -->
    <section id="reminders" class="section-space" data-reminders>
      <?php container_open(); ?>
        <div<?= reveal() ?>>
          <?= section_heading([
              'eyebrow' => 'Automatic reminders',
              'title' => 'WhatsApp or email,',
              'highlight' => 'with a reminder after 30 minutes.',
          ]) ?>
          <div class="mt-8 flex justify-center">
            <div class="inline-flex rounded-xl glass p-1 text-sm font-semibold shadow-sm" role="tablist" aria-label="Reminder channel">
              <?php foreach ([['whatsapp', 'WhatsApp', 'MessageCircle'], ['email', 'Email', 'Mail']] as $n => [$key, $label, $ic]): ?>
                <button type="button" role="tab" data-rem-ch="<?= $key ?>" aria-selected="<?= $n === 0 ? 'true' : 'false' ?>"
                  data-on="<?= e($pillOn) ?>" data-off="<?= e($pillOff) ?>"
                  class="<?= $pillBase ?> <?= $n === 0 ? $pillOn : $pillOff ?>">
                  <span class="relative flex items-center gap-2"><?= int_icon($ic, 15) ?> <?= e($label) ?></span>
                </button>
              <?php endforeach; ?>
            </div>
          </div>
        </div>

        <div class="relative mt-12 overflow-hidden rounded-[32px] bg-white/10 px-6 py-10 shadow-[0_40px_90px_-50px_rgba(0,0,0,.9)] sm:px-10 lg:px-14 lg:py-14"<?= reveal() ?>>
          <div aria-hidden="true" class="animate-float pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#FFFFFF]/40 blur-3xl"></div>
          <div aria-hidden="true" class="animate-float pointer-events-none absolute -bottom-28 right-0 h-80 w-80 rounded-full bg-[#FFFFFF]/30 blur-3xl [animation-delay:-6s]"></div>

          <div class="relative grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div class="order-2 lg:order-1">
            <p class="text-[11px] font-bold uppercase tracking-[.2em] text-[#FFFFFF]">How the reminder works</p>
            <h3 class="mt-3 max-w-md text-2xl font-bold leading-snug text-white sm:text-3xl">Three steps, fully automatic.</h3>
            <p class="mt-3 max-w-md text-[13px] leading-6 text-white/60">No manual follow-up. Brix saves the look and brings the shopper back on its own.</p>

            <ol class="relative mt-9">
              <span aria-hidden="true" class="bx-line absolute bottom-8 left-[27px] top-8 w-px origin-top bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF]/50 to-[#FFFFFF]/60"></span>
              <?php foreach ($steps as $i => [$ic, $title, $text]): ?>
                <li class="relative flex gap-5 pb-8 last:pb-0">
                  <span class="bx-ring relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur" style="animation-delay:<?= $i * 0.5 ?>s">
                    <?= int_icon($ic, 22) ?>
                    <span class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#FFFFFF] text-[10px] font-bold text-black"><?= $i + 1 ?></span>
                  </span>
                  <div class="pt-1">
                    <h4 class="text-base font-semibold text-white"><?= e($title) ?></h4>
                    <?php if ($text !== null): ?>
                      <p class="mt-1 text-[13px] leading-6 text-white/60"><?= e($text) ?></p>
                    <?php else: ?>
                      <p class="mt-1 text-[13px] leading-6 text-white/60" data-rem-step-text="whatsapp">The try-on image is sent automatically on WhatsApp.</p>
                      <p class="mt-1 text-[13px] leading-6 text-white/60" data-rem-step-text="email" hidden>The try-on image is sent automatically by email.</p>
                    <?php endif; ?>
                  </div>
                </li>
              <?php endforeach; ?>
            </ol>

            <div class="mt-8 flex flex-wrap gap-2">
              <?php foreach (['30-min timer', 'Uses the shopper\'s own photo', 'WhatsApp + Email'] as $chip): ?>
                <span class="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70"><?= e($chip) ?></span>
              <?php endforeach; ?>
            </div>
          </div>

          <div class="order-first lg:order-last">
            <div class="relative">
              <div aria-hidden="true" class="animate-float absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#FFFFFF]/50 to-[#FFFFFF]/40 blur-3xl"></div>
              <div class="bx-bob">
                <div class="mx-auto w-full max-w-[310px] overflow-hidden rounded-[32px] border-[5px] border-brix-ink/10 glass shadow-[0_30px_80px_-40px_rgba(0,0,0,0.5)]">
                  <div class="border-b border-brix-ink/10 px-4 py-3">
                    <div class="flex items-center justify-between text-[10px] font-semibold text-brix-muted">
                      <span>Try-on saved</span>
                      <span>30 min later</span>
                    </div>
                    <div class="mt-2 h-1 overflow-hidden rounded-full bg-brix-ink/10">
                      <div data-rem-progress class="bx-fill h-full rounded-full bg-gradient-to-r from-[#FFFFFF] to-[#8A8A8A]"></div>
                    </div>
                  </div>

                  <!-- WhatsApp -->
                  <div data-rem-panel="whatsapp" class="bg-[#EDE8DF]">
                    <div class="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
                      <span class="flex h-9 w-9 items-center justify-center rounded-full bg-white/15"><?= int_icon('MessageCircle', 18) ?></span>
                      <div>
                        <p class="text-[13px] font-semibold">Brix Try-On</p>
                        <p class="text-[10px] text-white/70">Business account</p>
                      </div>
                    </div>
                    <div class="min-h-[350px] space-y-3 p-3">
                      <p class="mx-auto w-fit rounded-md bg-black/60 px-3 py-1 text-[9px] text-brix-muted shadow-sm">Today</p>
                      <div class="bx-bubble max-w-[95%] rounded-xl rounded-tl-sm glass p-2.5 shadow-sm">
                        <div class="mt-2 overflow-hidden rounded-lg">
                          <img src="<?= e($sampleImg) ?>" alt="Try-on look sent in the reminder" class="block h-40 w-full max-w-[160px] rounded-lg object-cover object-top" />
                        </div>
                        <p class="text-[13px] mt-3 font-bold text-brix-ink">Hi Sam!! Your next favourite look is waiting!</p>
                        <p class="mt-1.5 text-[11px] leading-5 text-brix-muted">Remember the <?= e($sampleTitle) ?> you tried on? Your look is ready. Take another look and make it yours!</p>
                        <p class="mt-1.5 text-[11px] leading-5 text-brix-muted">Great looks don't wait. Grab yours before it's gone! ✨</p>
                        <p class="mt-2 rounded-lg bg-brix-pink py-2.5 text-center text-[11px] font-bold text-black">Grab your Look</p>
                        <p class="mt-2 flex items-center justify-end gap-1 text-[9px] text-brix-muted">Sent automatically <?= int_icon('CheckCheck', 12, 'text-[#53A8CF]') ?></p>
                      </div>
                    </div>
                  </div>

                  <!-- Email -->
                  <div data-rem-panel="email" hidden class="bg-white/[.06]">
                    <div class="flex items-center justify-between border-b border-brix-ink/10 glass px-4 py-3">
                      <div class="flex items-center gap-2">
                        <?= int_icon('Mail', 17, 'text-brix-ink') ?>
                        <span class="text-sm font-bold text-brix-ink">Inbox</span>
                      </div>
                      <span class="text-[10px] text-brix-muted">Email</span>
                    </div>
                    <div class="bx-bubble min-h-[350px] glass p-3">
                      <p class="text-[9px] font-semibold uppercase tracking-wider text-brix-muted">New message</p>
                      <h3 class="mt-2 text-sm font-bold leading-5 text-brix-ink">Your try-on is ready. Your look is waiting!</h3>
                      <div class="mt-3 flex items-center gap-2 border-b border-brix-ink/10 pb-3">
                        <span class="flex h-8 w-8 items-center justify-center rounded-full bg-brix-pink text-xs font-bold text-black">Z</span>
                        <div>
                          <p class="text-[11px] font-semibold text-brix-ink">ZingBot</p>
                          <p class="text-[9px] text-brix-muted">To: You</p>
                        </div>
                      </div>
                      <div class="pt-3">
                        <p class="text-[12px] font-bold text-brix-ink">Hey, your style is calling!</p>
                        <p class="mt-2 text-[11px] leading-5 text-brix-muted">Still thinking about the <?= e($sampleTitle) ?>? Your virtual try-on is ready. See how it looks on you and find your perfect fit.</p>
                        <div class="mt-3 overflow-hidden rounded-lg">
                          <img src="<?= e($sampleImg) ?>" alt="Try-on look sent in the reminder" class="block h-40 w-full max-w-[160px] rounded-lg object-cover object-top" />
                        </div>
                        <p class="mt-3 rounded-lg bg-brix-pink py-2.5 text-center text-[11px] font-bold text-black">Grab your order</p>
                        <p class="mt-3 text-center text-[9px] text-brix-muted">Sent automatically by ZingBot</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p class="mt-4 text-center text-[11px] text-white/50">Illustrative preview. The reminder uses the shopper's own try-on image.</p>
          </div>
          </div>
        </div>
      <?php container_close(); ?>
    </section>

    <!-- ============ Integrations ============ -->
    <section id="integrations" class="section-space" data-integrations>
      <?php container_open(); ?>
        <div<?= reveal() ?>>
          <?= section_heading([
              'eyebrow' => 'Integrations',
              'title' => 'Connect the tools',
              'highlight' => 'you already use.',
              'description' => 'Send every confirmed try-on lead to your WhatsApp and automation tools, and see exactly who tried what in the Leads dashboard.',
          ]) ?>
        </div>

        <div class="mt-12 overflow-hidden rounded-[24px] border border-white/10 bg-[#F5F5F5] shadow-[0_30px_80px_-50px_rgba(24,24,27,0.35)]"<?= reveal() ?>>
          <div class="flex items-center gap-2 border-b border-white/10 glass px-4 py-3">
            <span class="h-2.5 w-2.5 rounded-full bg-brix-ink/15"></span>
            <span class="h-2.5 w-2.5 rounded-full bg-brix-ink/15"></span>
            <span class="h-2.5 w-2.5 rounded-full bg-brix-ink/15"></span>
            <span class="ml-3 text-[11px] text-brix-muted">Brix Try-On · Integrations</span>
          </div>

          <div class="p-5 sm:p-8">
            <h3 class="sr-only" data-int-title data-t-integrations="Integrations" data-t-leads="Leads Dashboard">Integrations</h3>
            <p class="sr-only" data-int-desc
               data-t-integrations="Connect the tools you already use to get more from your virtual try-on."
               data-t-leads="Every shopper who left their details in the try-on, with the product they tried and their look.">Connect the tools you already use to get more from your virtual try-on.</p>

            <div class="inline-flex rounded-xl bg-white/[.05] p-1 text-sm font-semibold" role="tablist">
              <?php foreach ([['integrations', 'Integrations', null], ['leads', 'Leads', '50']] as $n => [$key, $label, $badgeTxt]): ?>
                <button type="button" role="tab" data-int-view="<?= $key ?>" aria-selected="<?= $n === 0 ? 'true' : 'false' ?>"
                  data-on="<?= e($pillOn) ?>" data-off="<?= e($pillOff) ?>"
                  class="<?= $pillBase ?> <?= $n === 0 ? $pillOn : $pillOff ?>">
                  <span class="relative flex items-center gap-2">
                    <?= e($label) ?>
                    <?php if ($badgeTxt): ?>
                      <span data-badge data-on="bg-white/[.05]" data-off="bg-white/[.05]" class="rounded-full px-2 py-0.5 text-[11px] font-semibold text-[#A3A3A3] bg-white/[.05]"><?= e($badgeTxt) ?></span>
                    <?php endif; ?>
                  </span>
                </button>
              <?php endforeach; ?>
            </div>

            <!-- Leads view -->
            <div data-int-panel="leads" hidden class="mt-6">
              <img src="<?= e($LEADS_IMG) ?>" alt="Brix Try-On leads dashboard: leads, conversion over time, acquisition channel, funnel and top tried-on products" loading="lazy" class="w-full rounded-2xl border border-brix-ink/10" />
              <p class="mt-3 text-[11px] text-brix-muted">Sample data. Representational.</p>
            </div>

            <!-- Integrations view -->
            <div data-int-panel="integrations">
              <div class="mt-12 flex items-center justify-between gap-3 border-b border-white/10">
                <div class="-mb-px flex gap-6 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist">
                  <?php foreach ($TABS as $n => $t): $active = $n === 0; ?>
                    <button type="button" role="tab" data-int-tab="<?= e($t) ?>" aria-selected="<?= $active ? 'true' : 'false' ?>"
                      class="relative flex shrink-0 items-center gap-2 pb-4 text-[15px] font-medium transition <?= $active ? 'text-[#F5F5F5] font-semibold' : 'text-[#8A8A8A] hover:text-[#F5F5F5]' ?>">
                      <span data-underline class="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-white/10<?= $active ? '' : ' hidden' ?>"></span>
                      <?= e($t) ?>
                      <span data-count class="rounded-full px-2 py-0.5 text-[11px] font-semibold <?= $active ? 'bg-white/10 text-white' : 'bg-white/[.05] text-[#A3A3A3]' ?>"><?= $count($t) ?></span>
                    </button>
                  <?php endforeach; ?>
                </div>

                <div class="relative mb-3 flex items-center">
                  <input type="search" data-int-search placeholder="Search integrations" aria-label="Search integrations" hidden
                    class="mr-2 w-44 rounded-lg border border-white/10 glass px-3 py-2 text-sm text-[#F5F5F5] outline-none focus:border-[#F5F5F5] sm:w-56" />
                  <button type="button" data-int-search-toggle aria-label="Search" class="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 glass text-[#A3A3A3] transition hover:text-[#F5F5F5]"><?= int_icon('Search', 16) ?></button>
                </div>
              </div>

              <!-- Grouped (All, no search) -->
              <div data-int-groups>
                <h4 class="mt-8 text-base font-semibold text-[#F5F5F5]">Recommended for you</h4>
                <div class="<?= $grid ?>">
                  <?php foreach ($INTEGRATIONS as $i) { if (!empty($i['recommended'])) echo $integrationCard($i); } ?>
                </div>
                <h4 class="mt-10 text-base font-semibold text-[#F5F5F5]">More integrations</h4>
                <div class="<?= $grid ?>">
                  <?php foreach ($INTEGRATIONS as $i) { if (empty($i['recommended'])) echo $integrationCard($i); } ?>
                </div>
              </div>

              <!-- Filtered -->
              <div data-int-flat hidden class="<?= $grid ?> mt-7">
                <?php foreach ($INTEGRATIONS as $i) echo $integrationCard($i, true); ?>
                <p data-int-empty hidden class="col-span-full py-10 text-center text-[13px] text-brix-muted">No integrations match your search.</p>
              </div>
            </div>
          </div>
        </div>
      <?php container_close(); ?>
    </section>

    <!-- ============ CTA ============ -->
    <section class="py-10 sm:py-12">
      <?php container_open(); ?>
        <div class="animate-gradient mx-auto max-w-3xl rounded-[32px] border border-white/15 bg-gradient-to-r from-[#D4D4D8] via-[#A3A3A3] to-[#D4D4D8] p-8 text-center shadow-[0_30px_80px_-40px_rgba(255,255,255,0.6)] sm:p-10"<?= reveal() ?>>
          <h2 class="text-3xl font-bold tracking-tight text-brix-ink">Ready to connect your tools?</h2>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <?= btn('Get Access', ['open_access' => true]) ?>
            <?= btn('Merchant controls', ['variant' => 'outline', 'href' => '/merchant-controls']) ?>
          </div>
        </div>
      <?php container_close(); ?>
    </section>

  </div>
</div>
