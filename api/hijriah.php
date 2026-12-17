<?php
declare(strict_types=1);

const SIHAT_CALENDAR_URL = 'https://sihat.kemenag.go.id/kalender-hijriah';
const SIHAT_SOURCE_URL = 'https://sihat.kemenag.go.id/kalender-hijriah';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function gregorianJdn(DateTimeImmutable $date): int
{
    $day = (int)$date->format('j');
    $month = (int)$date->format('n');
    $year = (int)$date->format('Y');
    $a = intdiv(14 - $month, 12);
    $y = $year + 4800 - $a;
    $m = $month + 12 * $a - 3;
    return $day + intdiv(153 * $m + 2, 5) + 365 * $y + intdiv($y, 4) - intdiv($y, 100) + intdiv($y, 400) - 32045;
}

function tabularHijriEstimate(DateTimeImmutable $date): array
{
    $jdn = gregorianJdn($date);
    $year = (int)floor((30 * ($jdn - 1948439) + 10646) / 10631);
    $month = min(12, (int)ceil(($jdn - (29 + islamicToJdn($year, 1, 1))) / 29.5) + 1);
    $month = max(1, $month);
    while ($month > 1 && islamicToJdn($year, $month, 1) > $jdn) $month--;
    while ($month < 12 && islamicToJdn($year, $month + 1, 1) <= $jdn) $month++;
    return ['day' => $jdn - islamicToJdn($year, $month, 1) + 1, 'month' => $month, 'year' => $year];
}

function islamicToJdn(int $year, int $month, int $day): int
{
    return $day + (int)ceil(29.5 * ($month - 1)) + ($year - 1) * 354 + intdiv(3 + 11 * $year, 30) + 1948439 - 1;
}

function fetchSihatCalendar(int $month, int $year, DateTimeImmutable $target, float $deadline): ?string
{
    $queryVariants = [
        ['bulan' => $month, 'tahun' => $year],
        ['month' => $month, 'year' => $year],
    ];

    foreach ($queryVariants as $query) {
        $remaining = $deadline - microtime(true);
        if ($remaining <= 0.1) break;
        $url = SIHAT_CALENDAR_URL . '?' . http_build_query($query);
        $curl = curl_init($url);
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_CONNECTTIMEOUT_MS => (int)(min(2000, $remaining * 1000)),
            CURLOPT_TIMEOUT_MS => (int)(min(3500, $remaining * 1000)),
            CURLOPT_USERAGENT => 'KalenderJawaDigital/1.0 (Hijri date lookup)',
            CURLOPT_HTTPHEADER => ['Accept: text/html,application/xhtml+xml'],
        ]);
        $body = curl_exec($curl);
        $status = (int)curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $contentType = (string)curl_getinfo($curl, CURLINFO_CONTENT_TYPE);
        curl_close($curl);

        if (is_string($body) && $status === 200 && str_contains(strtolower($contentType), 'text/html') && parseHijriDate($body, $target) !== null) {
            return $body;
        }
    }

    return null;
}

function normalizeDigits(string $text): string
{
    return strtr($text, [
        '٠'=>'0','١'=>'1','٢'=>'2','٣'=>'3','٤'=>'4','٥'=>'5','٦'=>'6','٧'=>'7','٨'=>'8','٩'=>'9',
        '۰'=>'0','۱'=>'1','۲'=>'2','۳'=>'3','۴'=>'4','۵'=>'5','۶'=>'6','۷'=>'7','۸'=>'8','۹'=>'9',
    ]);
}

function parseHijriDate(string $html, DateTimeImmutable $target): ?array
{
    $monthNames = 'Muharam|Muharram|Safar|Rabiulawal|Rabiulakhir|Jumadilawal|Jumadilakhir|Rajab|Syakban|Sya’ban|Sya\'ban|Ramadan|Rabi\s*al-Awwal|Rabi\s*al-Thani|Syawal|Shawwal|Zulkaidah|Dzulqa’dah|Dzulqa\'dah|Zulhijah|Dzulhijjah';
    $targetLabel = $target->format('j') . ' ' . [
        1=>'Januari',2=>'Februari',3=>'Maret',4=>'April',5=>'Mei',6=>'Juni',
        7=>'Juli',8=>'Agustus',9=>'September',10=>'Oktober',11=>'November',12=>'Desember'
    ][(int)$target->format('n')] . ' ' . $target->format('Y');

    $dom = new DOMDocument();
    $previous = libxml_use_internal_errors(true);
    $loaded = $dom->loadHTML('<?xml encoding="utf-8" ?>' . $html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
    libxml_clear_errors();
    libxml_use_internal_errors($previous);
    if (!$loaded) return null;

    $xpath = new DOMXPath($dom);
    $nodes = $xpath->query('//td | //*[@role="gridcell"] | //*[@class]');
    $candidates = [];
    if ($nodes) {
        foreach ($nodes as $node) {
            $text = normalizeDigits(preg_replace('/\s+/u', ' ', trim($node->textContent)) ?? '');
            if (mb_strlen($text, 'UTF-8') <= 700 && mb_stripos($text, $targetLabel, 0, 'UTF-8') !== false) {
                $candidates[] = $text;
            }
        }
    }
    usort($candidates, fn(string $a, string $b): int => mb_strlen($a, 'UTF-8') <=> mb_strlen($b, 'UTF-8'));

    foreach ($candidates as $text) {
        $patterns = [
            '/(\d{1,2})\s+(' . $monthNames . ')\s+(\d{4})\s*H?\b.{0,180}?' . preg_quote($targetLabel, '/') . '/iu',
            '/' . preg_quote($targetLabel, '/') . '.{0,180}?(\d{1,2})\s+(' . $monthNames . ')\s+(\d{4})\s*H?\b/iu',
        ];
        foreach ($patterns as $index => $pattern) {
            if (!preg_match($pattern, $text, $match)) continue;
            if ($index === 0) {
                [$hijriDay, $hijriMonth, $hijriYear] = [(int)$match[1], $match[2], (int)$match[3]];
            } else {
                [$hijriDay, $hijriMonth, $hijriYear] = [(int)$match[1], $match[2], (int)$match[3]];
            }
            if ($hijriDay < 1 || $hijriDay > 30 || $hijriYear < 1300 || $hijriYear > 1600) continue;
            return ['day' => $hijriDay, 'month' => normalizeHijriMonth($hijriMonth), 'year' => $hijriYear];
        }
    }

    // Some SIHAT renderings put the Gregorian and Hijri labels in adjacent elements.
    $allText = normalizeDigits(preg_replace('/\s+/u', ' ', trim($dom->textContent)) ?? '');
    $position = mb_stripos($allText, $targetLabel, 0, 'UTF-8');
    if ($position !== false) {
        $context = mb_substr($allText, max(0, $position - 180), 420, 'UTF-8');
        if (preg_match('/(\d{1,2})\s+(' . $monthNames . ')\s+(\d{4})\s*H?\b/iu', $context, $match)) {
            $hijriDay = (int)$match[1];
            $hijriYear = (int)$match[3];
            if ($hijriDay >= 1 && $hijriDay <= 30 && $hijriYear >= 1300 && $hijriYear <= 1600) {
                return ['day' => $hijriDay, 'month' => normalizeHijriMonth($match[2]), 'year' => $hijriYear];
            }
        }
    }
    return null;
}

function normalizeHijriMonth(string $month): string
{
    $key = mb_strtolower(str_replace(['’', '\''], '', $month), 'UTF-8');
    $aliases = [
        'muharram'=>'Muharam','muharam'=>'Muharam','safar'=>'Safar',
        'rabiulawal'=>'Rabiulawal','rabi al-awwal'=>'Rabiulawal','rabiulakhir'=>'Rabiulakhir','rabi al-thani'=>'Rabiulakhir',
        'jumadilawal'=>'Jumadilawal','jumadilakhir'=>'Jumadilakhir','rajab'=>'Rajab','syakban'=>'Syakban','sya ban'=>'Syakban',
        'ramadan'=>'Ramadan','syawal'=>'Syawal','shawwal'=>'Syawal','zulkaidah'=>'Zulkaidah','dzulqa dah'=>'Zulkaidah',
        'zulhijah'=>'Zulhijah','dzulhijjah'=>'Zulhijah',
    ];
    return $aliases[$key] ?? $month;
}

function monthCandidates(array $estimate): array
{
    $candidates = [];
    foreach ([-1, 0, 1] as $offset) {
        $month = $estimate['month'] + $offset;
        $year = $estimate['year'];
        if ($month < 1) { $month = 12; $year--; }
        if ($month > 12) { $month = 1; $year++; }
        $candidates[$year . '-' . $month] = ['month' => $month, 'year' => $year];
    }
    return array_values($candidates);
}

$rawDate = $_GET['date'] ?? '';
if (!is_string($rawDate) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $rawDate)) {
    respond(400, ['ok' => false, 'error' => 'invalid_date', 'message' => 'Gunakan format tanggal YYYY-MM-DD.']);
}

$date = DateTimeImmutable::createFromFormat('!Y-m-d', $rawDate);
$dateErrors = DateTimeImmutable::getLastErrors();
if (!$date || ($dateErrors !== false && ($dateErrors['warning_count'] > 0 || $dateErrors['error_count'] > 0)) || $date->format('Y-m-d') !== $rawDate) {
    respond(400, ['ok' => false, 'error' => 'invalid_date', 'message' => 'Tanggal Masehi tidak valid.']);
}

if (!function_exists('curl_init') || !class_exists(DOMDocument::class) || !function_exists('mb_strlen')) {
    respond(502, ['ok' => false, 'error' => 'server_dependency_missing']);
}

$estimate = tabularHijriEstimate($date);
$upstreamDeadline = microtime(true) + 9.0;
foreach (monthCandidates($estimate) as $candidate) {
    $html = fetchSihatCalendar($candidate['month'], $candidate['year'], $date, $upstreamDeadline);
    if ($html === null) continue;
    $hijri = parseHijriDate($html, $date);
    if ($hijri === null) continue;

    respond(200, [
        'ok' => true,
        'date' => $rawDate,
        'day' => $hijri['day'],
        'month' => $hijri['month'],
        'year' => $hijri['year'],
        'label' => $hijri['day'] . ' ' . $hijri['month'] . ' ' . $hijri['year'] . ' H',
        'source' => 'Kalender Hijriah Indonesia · Ditjen Bimas Islam, Kementerian Agama RI',
        'sourceUrl' => SIHAT_SOURCE_URL,
    ]);
}

respond(502, ['ok' => false, 'error' => 'sihat_unavailable', 'message' => 'Data tanggal tidak ditemukan pada kalender SIHAT.']);
