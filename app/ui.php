<?php
declare(strict_types=1);

/**
 * UI "components" (PHP ports of src/components/ui/*.jsx).
 * Functions that wrap content come as *_open()/*_close() pairs.
 * Any $label / $html argument is trusted HTML (so icons can be embedded); escape user text with e().
 */

function attrs_string(array $attrs): string
{
    $out = '';
    foreach ($attrs as $k => $v) {
        if ($v === false || $v === null) {
            continue;
        }
        $out .= $v === true ? ' ' . e($k) : ' ' . e($k) . '="' . e($v) . '"';
    }
    return $out;
}

function container_open(string $class = ''): void
{
    echo '<div class="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 ' . e($class) . '">';
}
function container_close(): void
{
    echo '</div>';
}

function badge(string $text, string $color = 'pink', string $class = ''): string
{
    $colors = [
        'pink' => 'glass-pill text-white',
        'blue' => 'bg-[#FFFFFF]/10 text-[#FFFFFF]',
        'yellow' => 'bg-[#FFFFFF]/20 text-[#F5F5F5]',
        'dark' => 'bg-white/10 text-white',
        'light' => 'bg-white/10 text-brix-yellow',
    ];
    return '<span class="inline-flex rounded-full px-4 py-2 text-xs font-semibold ' . ($colors[$color] ?? $colors['pink']) . ' ' . e($class) . '">' . $text . '</span>';
}

/**
 * Button / link-button.
 * $o: variant (primary|pink|secondary|outline|dark|white), size (sm|md|lg), class, href, attrs[], open_access (bool),
 *     external (bool: target=_blank rel=noreferrer), type (button|submit)
 */
function btn(string $label, array $o = []): string
{
    $variants = [
        'primary' => 'bg-[#FFFFFF] text-black hover:bg-[#D4D4D8]',
        'pink' => 'bg-[#FFFFFF] text-black hover:bg-[#D4D4D8]',
        'secondary' => 'bg-[#FFFFFF] text-black hover:bg-[#D4D4D8]',
        'outline' => 'border border-[#F5F5F5]/20 text-[#F5F5F5] hover:bg-[#F5F5F5]/5',
        'dark' => 'bg-white/10 text-white hover:bg-[#27272A]',
        'white' => 'glass text-[#F5F5F5] hover:bg-black/60',
    ];
    $sizes = ['sm' => 'px-4 py-2 text-sm', 'md' => 'px-6 py-3 text-sm', 'lg' => 'px-8 py-4 text-base'];
    $cls = 'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 '
        . ($variants[$o['variant'] ?? 'primary'] ?? $variants['primary']) . ' '
        . ($sizes[$o['size'] ?? 'md'] ?? $sizes['md']) . ' ' . ($o['class'] ?? '');
    $attrs = $o['attrs'] ?? [];
    if (!empty($o['open_access'])) {
        $attrs['data-open-access'] = true;
    }
    if (!empty($o['external'])) {
        $attrs['target'] = '_blank';
        $attrs['rel'] = 'noreferrer';
    }
    if (!empty($o['href'])) {
        return '<a href="' . e($o['href']) . '" class="' . e($cls) . '"' . attrs_string($attrs) . '>' . $label . '</a>';
    }
    return '<button type="' . e($o['type'] ?? 'button') . '" class="' . e($cls) . '"' . attrs_string($attrs) . '>' . $label . '</button>';
}

/**
 * Section heading. $o: eyebrow|badge, title, highlight, suffix, description, align (center|left), light (bool),
 * tag (h1|h2..), keep_together (bool), title_class
 */
function section_heading(array $o): string
{
    $pill = $o['eyebrow'] ?? $o['badge'] ?? null;
    $light = !empty($o['light']);
    $tag = $o['tag'] ?? 'h2';
    $align = ($o['align'] ?? 'center') === 'center' ? 'mx-auto text-center' : 'text-left';
    $titleClass = $o['title_class'] ?? 'text-3xl leading-tight sm:text-4xl lg:text-5xl';
    $two = !empty($o['two_lines']);
    $html = '<div class="' . ($two ? 'max-w-5xl' : 'max-w-3xl') . ' ' . $align . '"' . ($o['attrs'] ?? '') . '>';
    if ($pill) {
        $html .= '<div class="tracking-widest uppercase mb-5">' . badge($pill, $light ? 'light' : 'pink') . '</div>';
    }
    $html .= '<' . $tag . ' class="' . e($titleClass) . ' ' . ($light ? 'text-white' : 'text-brix-ink') . ' font-medium tracking-tight">';
    if ($two) {
        $html .= '<span class="block lg:whitespace-nowrap">' . ($o['title'] ?? '') . '</span>';
        if (!empty($o['highlight'])) {
            $html .= '<span class="block font-serif font-normal italic text-white lg:whitespace-nowrap">' . $o['highlight'] . '</span>';
        }
    } else {
    $html .= '<span' . (!empty($o['keep_together']) ? ' class="whitespace-nowrap"' : '') . '>' . ($o['title'] ?? '') . ' ';
    if (!empty($o['highlight'])) {
        $html .= '<span class="font-serif font-normal italic text-white">' . $o['highlight'] . '</span>';
    }
    $html .= '</span>';
    if (!empty($o['suffix'])) {
        $html .= ' ' . $o['suffix'];
    }
    }
    $html .= '</' . $tag . '>';
    if (!empty($o['description'])) {
        $html .= '<p class="mt-4 text-sm leading-7 sm:text-base ' . ($light ? 'text-white/60' : 'text-brix-muted') . '">' . $o['description'] . '</p>';
    }
    return $html . '</div>';
}

function card_open(string $class = '', string $attrs = ''): void
{
    echo '<div data-tilt class="rounded-[24px] glass p-6 transition-all duration-300 ' . e($class) . '"' . $attrs . '>';
}
function card_close(): void
{
    echo '</div>';
}

/** FeatureCard. $icon is a lucide name or ''. */
function feature_card(string $title, string $description, string $icon = '', string $number = ''): string
{
    ob_start();
    card_open('group relative');
    if ($number !== '') {
        echo '<span class="absolute right-5 top-4 text-xs font-bold tracking-[.2em] text-brix-ink/20">' . e($number) . '</span>';
    }
    if ($icon !== '') {
        echo '<div class="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFFFFF]/10 text-[#FFFFFF] transition group-hover:bg-[#FFFFFF] group-hover:text-black">' . icon($icon, 24) . '</div>';
    }
    echo '<h3 class="text-lg font-bold text-[#F5F5F5]">' . $title . '</h3>';
    echo '<p class="mt-3 text-[13px] leading-7 text-[#A3A3A3]">' . $description . '</p>';
    card_close();
    return (string) ob_get_clean();
}

function avatar(?string $src, string $name = '', string $size = 'md'): string
{
    $sizes = ['sm' => 'h-8 w-8 text-xs', 'md' => 'h-11 w-11 text-sm', 'lg' => 'h-14 w-14 text-lg'];
    $inner = $src
        ? '<img src="' . e($src) . '" alt="' . e($name ?: 'Avatar') . '" class="h-full w-full object-cover" />'
        : e(strtoupper(mb_substr($name, 0, 1)));
    return '<div class="' . ($sizes[$size] ?? $sizes['md']) . ' flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FFFFFF]/20 font-semibold text-[#F5F5F5]">' . $inner . '</div>';
}

function testimonial_card(string $name, string $role, string $company, string $quote, ?string $image = null): string
{
    ob_start();
    card_open();
    echo '<p class="text-base leading-7 text-[#A3A3A3]">"' . e($quote) . '"</p>';
    echo '<div class="mt-6 flex items-center gap-3">' . avatar($image, $name);
    echo '<div><h4 class="font-semibold text-[#F5F5F5]">' . e($name) . '</h4><p class="text-[11px] text-[#A3A3A3]">' . e($role) . ($company ? ' at ' . e($company) : '') . '</p></div></div>';
    card_close();
    return (string) ob_get_clean();
}

function progress_bar(float $value, string $color = 'pink'): string
{
    $colors = ['pink' => 'bg-[#FFFFFF]', 'blue' => 'bg-[#FFFFFF]', 'yellow' => 'bg-[#FFFFFF]'];
    $w = max(0, min(100, $value));
    return '<div class="h-2 w-full overflow-hidden rounded-full bg-[#F5F5F5]/10"><div class="h-full rounded-full transition-all duration-500 ' . ($colors[$color] ?? $colors['pink']) . '" style="width:' . $w . '%"></div></div>';
}

/** Text input with optional label. $o: label, class, name, type, placeholder, required, value, id, attrs[] */
function input_field(array $o = []): string
{
    $label = $o['label'] ?? '';
    $attrs = ($o['attrs'] ?? []) + array_filter([
        'name' => $o['name'] ?? null,
        'type' => $o['type'] ?? 'text',
        'placeholder' => $o['placeholder'] ?? null,
        'value' => $o['value'] ?? null,
        'id' => $o['id'] ?? null,
        'required' => !empty($o['required']) ? true : null,
    ], fn($v) => $v !== null);
    $html = '<div class="w-full">';
    if ($label !== '') {
        $html .= '<label class="mb-2 block text-sm font-medium text-[#F5F5F5]"' . (isset($attrs['id']) ? ' for="' . e($attrs['id']) . '"' : '') . '>' . e($label) . '</label>';
    }
    $html .= '<input class="w-full rounded-xl border border-[#F5F5F5]/15 glass px-4 py-3 text-sm text-[#F5F5F5] outline-none transition placeholder:text-[#A3A3A3]/60 focus:border-[#FFFFFF] focus:ring-2 focus:ring-[#FFFFFF]/10 ' . e($o['class'] ?? '') . '"' . attrs_string($attrs) . ' />';
    return $html . '</div>';
}

/** Switch toggle. JS (data-toggle) flips aria-checked and the knob, and fires a 'brix:toggle' CustomEvent. */
function toggle_switch(bool $checked = false, string $label = '', string $name = ''): string
{
    $on = $checked;
    return '<label class="flex cursor-pointer items-center gap-3">'
        . '<button type="button" role="switch" data-toggle' . ($name ? ' data-name="' . e($name) . '"' : '') . ' aria-checked="' . ($on ? 'true' : 'false') . '" class="relative h-6 w-11 rounded-full transition ' . ($on ? 'bg-[#FFFFFF]' : 'bg-[#F5F5F5]/20') . '">'
        . '<span class="absolute top-1 h-4 w-4 rounded-full glass transition ' . ($on ? 'left-6' : 'left-1') . '"></span></button>'
        . ($label ? '<span class="text-sm text-[#F5F5F5]">' . e($label) . '</span>' : '') . '</label>';
}

/** Before/after compare slider (driven by data-ba-slider in app.js). */
function before_after_slider(string $before, string $after, string $beforeLabel = 'Photo', string $afterLabel = 'Try on', string $class = 'aspect-[4/3]'): string
{
    return '<div data-ba-slider class="relative overflow-hidden rounded-[20px] ' . e($class) . '">'
        . '<img src="' . e($before) . '" alt="' . e($beforeLabel) . '" class="absolute inset-0 h-full w-full object-cover" />'
        . '<img data-ba-after src="' . e($after) . '" alt="' . e($afterLabel) . '" class="absolute inset-0 h-full w-full object-cover" style="clip-path:inset(0 50% 0 0)" />'
        . '<div data-ba-line class="pointer-events-none absolute inset-y-0 w-0.5 glass shadow" style="left:50%"></div>'
        . '<span class="absolute left-2 top-2 rounded-full bg-brix-pink px-2.5 py-1 text-[10px] font-semibold text-black">' . e($afterLabel) . '</span>'
        . '<span class="absolute right-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-brix-ink">' . e($beforeLabel) . '</span>'
        . '<input data-ba-range type="range" min="0" max="100" value="50" aria-label="Compare photo and try on" class="absolute bottom-3 left-3 right-3 w-[calc(100%-1.5rem)] accent-[#FFFFFF]" />'
        . '</div>';
}

/** Accordion. $items = [['question'=>..., 'answer'=>...], ...]. One open at a time (data-accordion in app.js). */
function accordion(array $items): string
{
    $uid = 'acc' . substr(md5(uniqid('', true)), 0, 6);
    $html = '<div class="space-y-4" data-accordion>';
    foreach ($items as $i => $item) {
        $html .= '<div data-accordion-item class="rounded-2xl border border-[#FFFFFF]/40 glass px-5 py-4 shadow-[0_10px_30px_-8px_rgba(255,255,255,0.4)]">'
            . '<button type="button" data-accordion-trigger aria-expanded="false" aria-controls="' . $uid . '-' . $i . '" class="flex w-full items-center justify-between gap-4 text-left">'
            . '<span data-accordion-title class="text-[15px] transition-colors text-[#F5F5F5]">' . e($item['question']) . '</span>'
            . '<span class="shrink-0 text-[#FFFFFF]"><span data-acc-plus>' . icon('Plus', 20) . '</span><span data-acc-minus class="hidden">' . icon('Minus', 20) . '</span></span>'
            . '</button>'
            . '<p id="' . $uid . '-' . $i . '" data-accordion-panel hidden class="mt-4 pr-8 text-[13px] leading-7 text-[#A3A3A3]">' . e($item['answer']) . '</p>'
            . '</div>';
    }
    return $html . '</div>';
}

function logo(string $class = ''): string
{
    return '<a href="/" class="inline-flex items-center ' . e($class) . '"><img src="/assets/img/logo/brix-logo.png" alt="Brix Try-On" class="h-10 w-auto object-contain brightness-0 invert" /></a>';
}

/**
 * PricingCard. $o: label, price, period, yearly, description, features[], popular, cta_label, cta_href, cta_open_access, credits
 */
function pricing_card(array $o): string
{
    $label = $o['label'];
    $popular = !empty($o['popular']);
    ob_start();
    card_open('flex flex-col overflow-hidden bg-gradient-to-b from-[#FFFFFF]/15 via-[#FFFFFF]/[.04] to-transparent ' . ($popular
        ? 'border-2 border-[#FFFFFF] shadow-[0_20px_60px_-35px_rgba(255,255,255,.5)]'
        : 'border-[#FFFFFF]/20'));
    echo '<div class="flex items-center justify-between gap-3"><span class="inline-flex w-fit rounded-full border border-[#F5F5F5]/25 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#FFFFFF]">' . e($label) . '</span>';
    if ($popular) {
        echo '<span class="rounded-full bg-[#FFFFFF] px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-black">Most Popular</span>';
    }
    echo '</div>';
    $price = $o['price'] ?? '';
    $period = $o['period'] ?? '';
    $desc = $o['description'] ?? '';
    if (in_array($label, ['Growth', 'Pro'], true)) {
        echo '<div class="mx-[-24px] mt-[-24px] bg-brix-pink px-6 py-7 text-center text-black"><p class="flex items-baseline justify-center gap-2"><span class="text-4xl font-bold">' . e($price) . '</span>'
            . ($period ? '<span class="text-sm text-white/70">' . e($period) . '</span>' : '') . '</p>'
            . ($desc ? '<p class="mt-2 text-[13px] text-white/80">' . e($desc) . '</p>' : '') . '</div>';
    }
    if (in_array($label, ['Free', 'Enterprise'], true)) {
        echo '<div class="mt-5 text-center"><p class="text-4xl font-bold text-[#F5F5F5]">' . e($price) . '</p>'
            . ($period ? '<p class="text-[13px] text-[#A3A3A3]">' . e($period) . '</p>' : '')
            . ($desc ? '<p class="mt-2 text-[13px] leading-6 text-[#A3A3A3]">' . e($desc) . '</p>' : '') . '</div>';
    }
    echo '<div class="my-6 border-b border-[#F5F5F5]/10 pb-6 text-center"><p class="flex items-baseline justify-center gap-2"><span class="text-3xl font-bold text-[#F5F5F5]">' . e($o['credits'] ?? '') . '</span><span class="text-lg font-semibold text-[#F5F5F5]">Credits</span><span class="text-sm text-[#A3A3A3]">/month</span></p></div>';
    echo '<div class="mt-2 min-h-[4.5rem]">' . (!empty($o['yearly']) ? '<p class="text-[11px] text-[#A3A3A3]">' . e($o['yearly']) . '</p>' : '')
        . ($desc ? '<p class="text-[13px] leading-6 text-[#A3A3A3]">' . e($desc) . '</p>' : '') . '</div>';
    echo btn(e($o['cta_label'] ?? ''), [
        'href' => $o['cta_href'] ?? null,
        'external' => !empty($o['cta_href']),
        'open_access' => !empty($o['cta_open_access']),
        'class' => 'mt-6 w-full',
    ]);
    echo '<ul class="mt-7 flex-1 space-y-3 border-t border-[#F5F5F5]/10 pt-6">';
    foreach ($o['features'] ?? [] as $f) {
        echo '<li class="flex gap-2 text-sm text-[#A3A3A3]"><span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF]/15 text-[#FFFFFF]">' . icon('Check', 12, '', 3) . '</span>' . e($f) . '</li>';
    }
    echo '</ul>';
    card_close();
    return (string) ob_get_clean();
}
