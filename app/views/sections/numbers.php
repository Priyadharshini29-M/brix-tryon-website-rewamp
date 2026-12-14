<?php
$stats = [
    [1, 'photo is all a shopper needs to try on a look'],
    [10, 'free try-ons every month'],
    [5, 'minutes to install and go live'],
    [3, 'plans: Free, Growth and Enterprise'],
];
?>
<section id="numbers" class="relative overflow-hidden bg-white/[.06] py-8 sm:py-10">
  <div aria-hidden="true" class="pointer-events-none absolute -left-40 -top-24 h-[460px] w-[460px] rounded-full border border-[#FFFFFF]/10"></div>
  <div aria-hidden="true" class="pointer-events-none absolute -left-60 -top-44 h-[680px] w-[680px] rounded-full border border-[#FFFFFF]/[.07]"></div>
  <div aria-hidden="true" class="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-white/10 blur-3xl"></div>
  <?php container_open(); ?>
    <div class="mx-auto max-w-2xl text-center"<?= reveal() ?>>
      <p class="text-[11px] font-medium uppercase tracking-[.35em] text-[#FFFFFF]">Brix-Tryon in numbers</p>
      <h2 class="mt-2 text-3xl font-medium tracking-tight text-brix-ink sm:text-4xl">What you get on day one</h2>
      <p class="mt-3 text-sm leading-7 text-brix-muted sm:text-base">The facts about the app. We will publish merchant results here once we have real ones to share.</p>
    </div>

    <div class="mt-8 grid gap-8 text-center sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      <?php foreach ($stats as $i => [$value, $label]): ?>
        <div class="flex flex-col items-center"<?= reveal($i * 0.15) ?>>
          <p class="bg-gradient-to-b from-[#FFFFFF] to-[#8A8A8A] bg-clip-text text-5xl font-extrabold leading-none text-transparent sm:text-6xl">
            <span class="inline-block tabular-nums" data-count-to="<?= (int) $value ?>"><?= (int) $value ?></span>
          </p>
          <p class="mt-3 max-w-[16rem] text-[13px] leading-6 text-brix-muted"><?= e($label) ?></p>
        </div>
      <?php endforeach; ?>
    </div>
  <?php container_close(); ?>
</section>
