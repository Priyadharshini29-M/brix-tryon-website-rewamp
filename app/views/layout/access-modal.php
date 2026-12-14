<?php
$benefits = ['Free plan with 10 try-ons a month', 'Live on your Shopify store in minutes', 'No app for shoppers, no account', 'Leads captured on every try-on'];
$labelCls = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[.12em] text-[#A3A3A3]';
$inputCls = 'w-full rounded-xl border border-[#F5F5F5]/12 bg-[#F5F5F5]/[.03] px-4 py-3 text-sm font-medium text-[#F5F5F5] outline-none transition placeholder:font-normal placeholder:text-[#A3A3A3]/50 focus:border-[#FFFFFF] focus:bg-white focus:ring-4 focus:ring-[#FFFFFF]/10';
$field = function (string $label, string $name, string $type, string $ph, bool $req = true, string $extra = '') use ($labelCls, $inputCls) {
    return '<div class="' . $extra . '"><label for="access-' . $name . '" class="' . $labelCls . '">' . e($label) . '</label><input id="access-' . $name . '" name="' . $name . '" type="' . $type . '" placeholder="' . e($ph) . '"' . ($req ? ' required' : '') . ' class="' . $inputCls . '" /></div>';
};
?>
<div data-access-modal hidden class="fixed inset-0 z-50 flex items-end justify-center bg-[#F5F5F5]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
  <div role="dialog" aria-modal="true" aria-labelledby="access-title" class="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] glass shadow-2xl sm:rounded-[28px] md:max-h-[90vh] md:flex-row">

    <button type="button" data-access-close aria-label="Close" class="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F5]/5 text-[#F5F5F5] transition hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF]"><?= icon('X', 17) ?></button>

    <!-- Brand panel -->
    <aside class="relative shrink-0 overflow-hidden bg-gradient-to-br from-white/15 via-white/[.04] to-white/10 px-6 py-6 md:flex md:w-[38%] md:flex-col md:px-8 md:py-9">
      <div aria-hidden="true" class="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl"></div>
      <img src="/assets/img/logo/brix-logo.png" alt="Brix Try On" class="relative brightness-0 invert h-9 w-auto self-start object-contain md:h-11" />

      <h3 class="relative mt-4 pr-10 text-lg font-bold leading-snug text-[#F5F5F5] md:mt-8 md:pr-0 md:text-[26px] md:leading-tight">Let shoppers try it on, before they buy.</h3>

      <ul class="relative mt-6 hidden space-y-3.5 md:block">
        <?php foreach ($benefits as $b): ?>
          <li class="flex items-start gap-3 text-sm leading-5 text-[#F5F5F5]"><span class="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF] text-black"><?= icon('Check', 12, '', 3) ?></span><?= e($b) ?></li>
        <?php endforeach; ?>
      </ul>

      <div class="relative mt-auto hidden items-start gap-3 rounded-2xl bg-white/10 p-4 text-xs leading-5 text-[#F5F5F5] md:mt-8 md:flex">
        <?= icon('Lock', 15, 'mt-0.5 shrink-0 text-[#FFFFFF]') ?>
        <p>Your details are only used to contact you about Brix-Tryon.</p>
      </div>
    </aside>

    <!-- Form panel -->
    <div class="min-h-0 flex-1 overflow-y-auto px-6 py-7 md:px-10 md:py-10">
      <div data-access-done hidden class="flex min-h-[340px] flex-col items-center justify-center text-center">
        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFFFFF]/10 text-[#FFFFFF]"><?= icon('CheckCircle2', 34) ?></span>
        <h3 class="mt-5 text-2xl font-bold text-[#F5F5F5]">Access Granted</h3>
        <p class="mt-3 max-w-sm text-[13px] leading-7 text-[#A3A3A3]">Thanks. A member of our team will follow up with you shortly.</p>
        <?= btn('Close', ['variant' => 'outline', 'class' => 'mt-6', 'attrs' => ['data-access-close' => true]]) ?>
      </div>

      <form data-access-form>
        <input type="hidden" name="type" value="access" />
        <p class="text-[11px] font-bold uppercase tracking-[.18em] text-[#FFFFFF]">Get access</p>
        <h3 id="access-title" class="mt-2 pr-10 text-2xl font-bold leading-tight text-[#F5F5F5] md:text-[28px]">Get started with Brix-Tryon</h3>
        <p class="mt-2 max-w-md text-[13px] leading-6 text-[#A3A3A3]">Share your details and our team will contact you shortly to get your store set up.</p>

        <div class="mt-6 grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <?= $field('First name', 'firstName', 'text', 'Jane') ?>
          <?= $field('Last name', 'lastName', 'text', 'Doe') ?>
          <?= $field('Phone number', 'phone', 'tel', '+91 98765 43210') ?>
          <?= $field('Email', 'email', 'email', 'jane@yourstore.com') ?>
          <?= $field('Company name', 'company', 'text', 'Your store name', true, 'sm:col-span-2') ?>
          <?= $field('Shop URL (optional)', 'shop', 'url', 'https://yourstore.com', false, 'sm:col-span-2') ?>
        </div>

        <p data-access-error hidden class="mt-4 rounded-lg bg-[#FFFFFF]/10 px-3 py-2 text-[13px] font-medium text-[#FFFFFF]">Something went wrong. Please try again.</p>

        <button type="submit" class="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-6 py-3.5 text-sm font-semibold text-black shadow-[0_14px_30px_-14px_rgba(255,255,255,.8)] transition-all duration-300 hover:bg-[#D4D4D8]">Get Access <?= icon('ArrowRight', 16) ?></button>
        <p class="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#A3A3A3] md:hidden"><?= icon('Lock', 12, 'text-[#FFFFFF]') ?> Your details are only used to contact you about Brix-Tryon.</p>
      </form>
    </div>
  </div>
</div>
