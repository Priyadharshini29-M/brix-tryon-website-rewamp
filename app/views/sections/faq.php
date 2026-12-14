<?php
$items = [
    ['What is virtual try-on for Shopify?', 'Virtual try-on lets shoppers see a product on themselves. They upload or take a photo on your product page and Brix-Tryon shows them wearing it, so they can decide with more confidence.'],
    ['How does Brix-Tryon work?', 'Shoppers click Try On This Look on your product page, accept the privacy notice and upload or take a photo. Brix-Tryon generates a photo of them wearing the product. They enter an email and phone number to unlock the full-size result, then add to cart, buy now, save the image or share it on WhatsApp.'],
    ['How does virtual try-on help conversion?', 'Shoppers who can see a garment on themselves have less to guess about fit and look, so they feel more sure about adding it to the cart. Brix-Tryon also captures an email and phone number for follow-up, and the Analytics page shows try-ons, cart rate and purchase rate so you can measure the effect on your own store.'],
    ['Do shoppers need an account or an app?', 'No. Shoppers click Try On This Look on your product page, accept the privacy notice and upload or take a photo. There is nothing to install and no account to create.'],
    ["Is the shopper's photo stored?", 'A consent notice appears before upload, and the photo is not stored after processing.'],
    ['What does the free plan include?', '10 try-ons a month, the try-on button on your product pages, button and pop-up styling to match your theme, and try-on and add-to-cart analytics.'],
    ['How much does Brix-Tryon cost?', 'Free is $0 with 10 try-ons a month. Growth is $19 a month (or $190 a year, saving 17%) with 150 try-ons a month and starts with a 7-day free trial. Enterprise has custom pricing for high-volume stores and brands with several stores.'],
    ['What happens if I go over my try-on limit?', 'On Growth you can buy extra try-ons whenever you need them, at $0.09 each. The Free plan has 10 try-ons a month; upgrade to Growth to keep try-on running after that. Enterprise volume is sized to your store.'],
    ['Which products does Brix-Tryon support?', 'Brix-Tryon is built for fashion and apparel: dresses, tops, jackets, suits and more. You can enable try-on by collection or by product.'],
    ['Can I customise how the try-on button looks?', 'Yes. In Widget Settings you can set button text, colours, radius, size, padding and fonts separately for desktop and mobile, with a live preview.'],
];
$items = array_map(fn($i) => ['question' => $i[0], 'answer' => $i[1]], $items);
$half = (int) ceil(count($items) / 2);
$columns = [array_slice($items, 0, $half), array_slice($items, $half)];
?>
<section id="faq" class="section-space bg-white/[.05]">
  <?php container_open(); ?>
    <?= section_heading(['title' => 'Questions,', 'highlight' => 'answered']) ?>
    <div class="mx-auto mt-5 h-px w-27 bg-brix-pink"></div>
  <?php container_close(); ?>

  <div class="mx-auto mt-12 grid w-full max-w-[1500px] items-start gap-x-6 gap-y-4 px-5 sm:px-8 md:grid-cols-2 lg:px-12">
    <?php foreach ($columns as $col): ?>
      <?= accordion($col) ?>
    <?php endforeach; ?>
  </div>
</section>
