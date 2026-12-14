<?php
declare(strict_types=1);

// php -S: let the built-in server serve real files (assets, dist bundle) itself.
if (PHP_SAPI === 'cli-server') {
    $file = __DIR__ . rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));
    if (is_file($file) && realpath($file) !== __FILE__) {
        return false;
    }
}

$path = rtrim(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/', '/') ?: '/';

// Lead capture / newsletter endpoint (unchanged).
if ($path === '/api/lead') {
    require __DIR__ . '/../app/lead.php';
    exit;
}

// Old pages now live as sections of /solutions.
$moved = ['/merchant-controls' => '/solutions#merchant-controls', '/examples' => '/solutions#gallery'];
if (isset($moved[$path])) {
    header('Location: ' . $moved[$path], true, 301);
    exit;
}

// path => [<title>, <meta description>]. Routing itself happens client-side (React Router).
$routes = [
    '/' => ['Brix Try-On | AI virtual try-on for Shopify fashion stores', 'Shoppers see your clothes on themselves from one photo, leave their WhatsApp or email to keep the look, and get a reminder 30 minutes later. Free on Shopify.'],
    '/solutions' => ['Solutions | Brix Try-On', 'Virtual try-on with lead capture, size recommendation, mix & match, AI catalogue images and the 3D digital twin for fashion brands.'],
    '/pricing' => ['Pricing & ROI | Brix Try-On', 'Start free, then pay per try-on credit in USD. Estimate what virtual try-on would return for your store with the ROI calculator.'],
    '/integrations' => ['Integrations | Brix Try-On', 'Send try-on leads to Klaviyo, Brevo, Interakt, WATI, AiSensy, Zapier, Make or webhooks. Live on Shopify; WooCommerce and a standalone app next.'],
    '/demo' => ['Book a 15-minute demo | Brix Try-On', 'See virtual try-on and lead capture on your own products in 15 minutes.'],
    '/terms-of-service' => ['Terms of Use | Brix Try-On', 'Terms of Use for Brix Try-On.'],
    '/privacy-policy' => ['Privacy Policy | Brix Try-On', 'Privacy Policy for Brix Try-On.'],
];

$index = __DIR__ . '/dist/index.html';
if (!is_file($index)) {
    http_response_code(503);
    header('Content-Type: text/plain; charset=utf-8');
    echo "The site has not been built yet. Run `npm install && npm run build`.";
    exit;
}

if (isset($routes[$path])) {
    [$title, $desc] = $routes[$path];
    $page = $path === '/' ? 'home' : ltrim($path, '/');
} else {
    http_response_code(404); // the SPA renders its own 404 view
    [$title, $desc] = ['Page not found | Brix Try-On', ''];
    $page = '404';
}

// Prefer the prerendered copy of the page (scripts/prerender.mjs): it paints before the JavaScript arrives.
// Falls back to the empty shell, which React renders from scratch.
$prerendered = __DIR__ . '/dist/pages/' . $page . '.html';
$html = (string) file_get_contents(is_file($prerendered) ? $prerendered : $index);
$html = preg_replace('#<title>.*?</title>#s', '<title>' . htmlspecialchars($title, ENT_QUOTES) . '</title>', $html, 1);
$html = preg_replace('#<meta name="description" content="[^"]*"\s*/?>#', '<meta name="description" content="' . htmlspecialchars($desc, ENT_QUOTES) . '" />', $html, 1);

header('Content-Type: text/html; charset=utf-8');
echo $html;
