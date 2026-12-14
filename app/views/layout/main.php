<!doctype html>
<html lang="en" class="no-js">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?= e($page_title) ?></title>
  <?php if (!empty($page_desc)): ?><meta name="description" content="<?= e($page_desc) ?>" /><?php endif; ?>
  <link rel="icon" type="image/png" href="/assets/img/logo/brix-logo.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap" />
  <link rel="stylesheet" href="<?= e(asset('css/app.css')) ?>" />
  <script>document.documentElement.classList.remove('no-js')</script>
</head>
<body>
  <div class="ambient" aria-hidden="true"><i></i><i></i><i></i></div>
  <?php partial('layout/navbar'); ?>
  <main id="top"><?= $content ?></main>
  <?php partial('layout/footer'); ?>
  <?php partial('layout/access-modal'); ?>
  <script src="/assets/vendor/gsap.min.js" defer></script>
  <script src="/assets/vendor/ScrollTrigger.min.js" defer></script>
  <script src="<?= e(asset('js/app.js')) ?>" defer></script>
  <?php foreach (glob(__DIR__ . '/../../../public/assets/js/modules/*.js') ?: [] as $mod): ?>
  <script src="<?= e(asset('js/modules/' . basename($mod))) ?>" defer></script>
  <?php endforeach; ?>
</body>
</html>
