<?php
declare(strict_types=1);

/**
 * POST /api/lead — Get Access form + newsletter.
 * 1. validates, 2. saves a local backup (storage/leads.jsonl), 3. forwards to the Google Sheet
 *    (Apps Script web app, see app/config.php), 4. optionally emails.
 */
header('Content-Type: application/json');

function lead_json(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body);
}

/** POST form-encoded to the Apps Script web app. Returns [ok, detail]. */
function lead_send_to_sheet(string $url, string $key, array $payload): array
{
    if ($key !== '') {
        $url .= (str_contains($url, '?') ? '&' : '?') . 'key=' . rawurlencode($key);
    }
    $body = http_build_query($payload);

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,   // Apps Script answers with a 302 to the result
            CURLOPT_MAXREDIRS => 5,
            CURLOPT_TIMEOUT => 20,
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded'],
        ]);
        $resp = curl_exec($ch);
        $err = curl_error($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        if ($resp === false) {
            return [false, "curl: $err"];
        }
    } else {
        $ctx = stream_context_create(['http' => [
            'method' => 'POST', 'timeout' => 20, 'ignore_errors' => true,
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n", 'content' => $body,
        ]]);
        $resp = @file_get_contents($url, false, $ctx);
        $status = 200;
        if ($resp === false) {
            return [false, 'request failed'];
        }
    }

    $json = json_decode((string) $resp, true);
    if ($status >= 400 || !is_array($json) || empty($json['ok'])) {
        return [false, "HTTP $status " . substr((string) $resp, 0, 200)];
    }
    return [true, 'ok'];
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    lead_json(405, ['ok' => false, 'error' => 'Method not allowed']);
    return;
}

$config = require __DIR__ . '/config.php';

// access = Book a demo form; contact = footer "Get in touch" (name, phone, email, message); newsletter = email only;
// roi = "Email me my ROI estimate" on the Pricing calculator (email + a one-line summary of the estimate).
$type = in_array($_POST['type'] ?? '', ['newsletter', 'contact', 'roi'], true) ? $_POST['type'] : 'access';
$fields = [
    'newsletter' => ['email'],
    'roi' => ['email'],
    'contact' => ['firstName', 'phone', 'email'],
    'access' => ['firstName', 'lastName', 'phone', 'email', 'company', 'shop'],
][$type];

$row = ['type' => $type, 'at' => date('c')];
foreach ($fields as $f) {
    $row[$f] = trim(mb_substr((string) ($_POST[$f] ?? ''), 0, 255));
}

if ($type === 'contact' || $type === 'roi') {
    $row['message'] = trim(mb_substr((string) ($_POST['message'] ?? ''), 0, 2000));
}
if ($type === 'access') {
    // Demo form extras: chosen features (whitelisted), business type, free-text message.
    $allowedFeatures = ['virtual-try-on', 'size-recommendation', 'ai-catalogue', 'mix-and-match', 'digital-twin', 'accessories'];
    $picked = $_POST['features'] ?? [];
    $row['features'] = implode(',', array_values(array_intersect($allowedFeatures, is_array($picked) ? $picked : [])));
    $allowedBusiness = ['Shopify store', 'WooCommerce store', 'Other website', 'Marketplace'];
    $business = (string) ($_POST['businessType'] ?? '');
    $row['businessType'] = in_array($business, $allowedBusiness, true) ? $business : '';
    $row['message'] = trim(mb_substr((string) ($_POST['message'] ?? ''), 0, 2000));
}

$required = [
    'newsletter' => ['email'],
    'roi' => ['email'],
    'contact' => ['firstName', 'phone', 'email'],
    'access' => ['firstName', 'lastName', 'phone', 'email', 'company'],
][$type];
foreach ($required as $f) {
    if ($row[$f] === '') {
        lead_json(422, ['ok' => false, 'error' => "Missing field: $f"]);
        return;
    }
}
if (!filter_var($row['email'], FILTER_VALIDATE_EMAIL)) {
    lead_json(422, ['ok' => false, 'error' => 'Invalid email']);
    return;
}

// 1) local backup
$dir = __DIR__ . '/../storage';
if (!is_dir($dir)) {
    @mkdir($dir, 0775, true);
}

// 2) Google Sheet (field names match the Apps Script: firstName, lastName, email, phone, company, shop, source, status, submittedAt)
$sheet = ['configured' => false, 'ok' => false];
if ($config['LEADS_SHEET_URL'] !== '') {
    $sheet['configured'] = true;
    [$ok, $detail] = lead_send_to_sheet($config['LEADS_SHEET_URL'], $config['LEADS_SHEET_KEY'], [
        'status' => 'submitted',
        'firstName' => $row['firstName'] ?? '',
        'lastName' => $row['lastName'] ?? '',
        'email' => $row['email'],
        'phone' => $row['phone'] ?? '',
        'company' => $row['company'] ?? '',
        'shop' => $row['shop'] ?? '',
        'features' => $row['features'] ?? '',
        'businessType' => $row['businessType'] ?? '',
        'message' => $row['message'] ?? '',
        'consent' => '1',
        'source' => ['newsletter' => 'Website newsletter', 'contact' => 'Website contact form', 'roi' => 'Website ROI estimate', 'access' => 'Website Book a demo'][$type],
        'submittedAt' => $row['at'],
    ]);
    $sheet['ok'] = $ok;
    if (!$ok) {
        $sheet['error'] = $detail;
    }
}
$row['sheet'] = $sheet['configured'] ? ($sheet['ok'] ? 'sent' : 'failed: ' . ($sheet['error'] ?? '')) : 'not configured';
file_put_contents($dir . '/leads.jsonl', json_encode($row, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);

// 3) optional email
if ($config['LEAD_NOTIFY_EMAIL'] !== '') {
    $body = '';
    foreach ($row as $k => $v) {
        $body .= "$k: " . str_replace(["\r", "\n"], ' ', (string) $v) . "\n";
    }
    @mail($config['LEAD_NOTIFY_EMAIL'], 'Brix Try-On: new ' . $type . ' request', $body);
}

// The visitor sees success as long as the lead was captured (sheet or local backup).
lead_json(200, ['ok' => true, 'sheet' => $sheet['ok']]);
