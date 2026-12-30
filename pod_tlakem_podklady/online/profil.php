<?php
declare(strict_types=1);

// Profily hráčů Pod tlakem, kteří si vytvořili přenosový kód. Obsah počítá prohlížeč (data/profil.js), server ho jen drží.
// Kód je jediný klíč k profilu. Na disku je jen jeho otisk, takže ze souborů kód zjistit nejde.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const MAX_PROFILU = 5000;
const NOVYCH_ZA_HODINU = 60;
const MAX_BAJTU = 524288;
const ZIVOTNOST = 63072000; // profil, na který dva roky nikdo nesáhl, zanikne

function odpovez(array $data, int $http = 200): never {
    http_response_code($http);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function chyba(string $text, int $http = 400): never {
    odpovez(['ok' => false, 'chyba' => $text], $http);
}

/** Jen čísla a prostý text bez uvozovek a značek, stejně jako u stavu hry. */
function cisty(mixed $v): bool {
    if (is_array($v)) {
        foreach ($v as $k => $x) if (!preg_match('/^[A-Za-z0-9]{1,20}$/D', (string)$k) || !cisty($x)) return false;
        return true;
    }
    return is_int($v) || (is_string($v) && preg_match('/^[\p{L}\p{N} .\-]{0,40}$/uD', $v) === 1);
}

/** Bez těchhle polí by profil v prohlížeči nešel otevřít. */
function profil(mixed $d): array {
    if (!is_array($d) || ($d['v'] ?? null) !== 1 || !is_int($d['xp'] ?? null) || !is_string($d['pid'] ?? null) || !cisty($d)) chyba('Neplatný profil.', 422);
    foreach (['s', 'm', 'h', 'b', 'so', 'r', 'se', 'mj', 'bal', 'posl', 'sb', 'ops'] as $k) if (!is_array($d[$k] ?? null)) chyba('Neplatný profil.', 422);
    // Prázdný objekt by se z PHP vrátil jako pole.
    foreach (['s', 'm', 'h', 'b', 'so', 'mj'] as $k) $d[$k] = (object)$d[$k];
    return $d;
}

function zapis($fh, int $rev, array $data): void {
    $s = json_encode(['rev' => $rev, 'data' => $data], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    ftruncate($fh, 0);
    rewind($fh);
    if (fwrite($fh, $s) !== strlen($s)) chyba('Profil se nepodařilo uložit.', 500);
    fflush($fh);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') chyba('Použij POST.', 405);
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_BAJTU) chyba('Profil je příliš velký.', 413);
$in = json_decode((string)file_get_contents('php://input'), true, 12);
if (!is_array($in)) chyba('Neplatná data.');

$dir = __DIR__ . '/profily';
if (!is_file("$dir/.htaccess")) chyba('Ukládání profilů teď nejde.', 503);
$akce = $in['akce'] ?? '';

if ($akce === 'zaloz') {
    $d = profil($in['data'] ?? null);
    $pocet = $nove = 0;
    foreach (glob("$dir/*.json") ?: [] as $f) {
        $stari = time() - (int)filemtime($f);
        if ($stari > ZIVOTNOST) { @unlink($f); continue; }
        $pocet++;
    }
    // Založení se počítají zvlášť, čas souboru se mění každým uložením.
    $fz = fopen("$dir/zalozeno.txt", 'c+');
    flock($fz, LOCK_EX);
    $casy = array_filter(explode("\n", (string)stream_get_contents($fz)), fn($c) => (int)$c > time() - 3600);
    if ($pocet >= MAX_PROFILU || count($casy) >= NOVYCH_ZA_HODINU) chyba('Teď vzniká moc profilů najednou, zkus to později.', 503);
    $abeceda = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $kod = '';
    for ($i = 0; $i < 16; $i++) $kod .= $abeceda[random_int(0, 31)];
    $fh = @fopen("$dir/" . hash('sha256', $kod) . '.json', 'x');
    if (!$fh) chyba('Profil se nepodařilo uložit.', 500);
    flock($fh, LOCK_EX);
    zapis($fh, 1, $d);
    $casy[] = (string)time();
    ftruncate($fz, 0);
    rewind($fz);
    fwrite($fz, implode("\n", $casy));
    odpovez(['ok' => true, 'kod' => $kod, 'rev' => 1]);
}

$kod = $in['kod'] ?? '';
if (!is_string($kod) || !preg_match('/^[A-Z2-9]{16}$/D', $kod)) chyba('Kód není celý.', 422);
$soubor = "$dir/" . hash('sha256', $kod) . '.json';
$fh = @fopen($soubor, 'r+');
if (!$fh) chyba('Profil s tímhle kódem neexistuje.', 404);
flock($fh, LOCK_EX);
$m = json_decode((string)stream_get_contents($fh), true);
if (!is_array($m) || !is_int($m['rev'] ?? null)) chyba('Profil na serveru je poškozený.', 500);

if ($akce === 'nacti') {
    touch($soubor);
    odpovez(['ok' => true, 'rev' => $m['rev']] + ($m['rev'] === ($in['rev'] ?? null) ? [] : ['data' => profil($m['data'])]));
}

if ($akce === 'uloz') {
    $d = profil($in['data'] ?? null);
    if ($m['rev'] !== ($in['rev'] ?? null)) chyba('Profil se mezitím změnil.', 409);
    zapis($fh, $m['rev'] + 1, $d);
    odpovez(['ok' => true, 'rev' => $m['rev'] + 1]);
}

if ($akce === 'smaz') {
    unlink($soubor);
    odpovez(['ok' => true]);
}

chyba('Neznámá akce.');
