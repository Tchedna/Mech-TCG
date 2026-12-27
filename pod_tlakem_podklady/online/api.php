<?php
declare(strict_types=1);

// Místnosti pro Pod tlakem. Tah počítá prohlížeč hráče, který je na řadě (pravidla jsou jen v sablona.html),
// server stav uloží a předá druhému. Hlídá sedadla, pořadí tahů a to, že ve stavu není nic než prostý text.
// Dotaz 'stav' server podrží, dokud se nezmění revize, nejdéle CEKANI s (ověřeno na Wedosu u games/karty).

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const TTL = 259200;      // místnost bez tahu zanikne po 3 dnech
const CEKANI = 20;
const PRYC = 45;         // po kolika sekundách bez dotazu je hráč odpojený
const MAX_MIST = 500;
const FAZE = ['pick', 'first', 'deploy', 'play', 'over'];

function odpovez(array $data, int $http = 200): never {
    http_response_code($http);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function chyba(string $text, int $http = 400): never {
    odpovez(['ok' => false, 'chyba' => $text], $http);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') chyba('Použij POST.', 405);
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 32768) chyba('Požadavek je příliš velký.', 413);
$in = json_decode((string)file_get_contents('php://input'), true, 12);
if (!is_array($in)) chyba('Neplatná data.');

$dir = rtrim(sys_get_temp_dir(), '/\\') . '/podtlakem';
if (!is_dir($dir) && !@mkdir($dir, 0770, true) && !is_dir($dir)) chyba('Server nemůže založit hru.', 500);

function soubor(string $kod, string $pripona = 'json'): string {
    global $dir;
    return "$dir/$kod.$pripona";
}

/** Otevře místnost se zámkem, který drží do konce skriptu nebo do zapis(). */
function otevri(string $kod): array {
    $fh = @fopen(soubor($kod), 'r+');
    if (!$fh) chyba('Tahle hra už neexistuje.', 404);
    flock($fh, LOCK_EX);
    $m = json_decode((string)stream_get_contents($fh), true);
    if (!is_array($m)) chyba('Hra je poškozená.', 410);
    return [$fh, $m];
}

/** Revize je první klíč souboru, aby ji čekání přečetlo z pár bajtů. */
function zapis($fh, array $m): void {
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($m, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
}

function revize(string $kod): ?int {
    $fh = @fopen(soubor($kod), 'r');
    if (!$fh) return null;
    flock($fh, LOCK_SH);
    $zacatek = (string)fread($fh, 32);
    flock($fh, LOCK_UN);
    fclose($fh);
    return preg_match('/^\{"rev":(\d+)/', $zacatek, $x) ? (int)$x[1] : null;
}

function sedadlo(array $m, mixed $token): int {
    foreach ($m['tokeny'] as $i => $t) if (is_string($t) && is_string($token) && hash_equals($t, $token)) return $i;
    chyba('K téhle hře nemáš přístup.', 403);
}

/** Klient vkládá texty ze stavu do stránky, takže soupeř nesmí poslat uvozovky ani značky. */
function cisty(mixed $v): bool {
    if (is_array($v)) {
        foreach ($v as $x) if (!cisty($x)) return false;
        return true;
    }
    return !is_string($v) || preg_match('/^[\p{L}\p{N} .,:!()+\-−%]{0,80}$/uD', $v) === 1;
}

$akce = $in['akce'] ?? '';

if ($akce === 'zaloz') {
    $soubory = glob("$dir/*.json") ?: [];
    foreach ($soubory as $n => $f) {
        if (time() - (int)filemtime($f) <= TTL) continue;
        foreach (['.json', '.0', '.1'] as $p) @unlink(substr($f, 0, -5) . $p);
        unset($soubory[$n]);
    }
    if (count($soubory) >= MAX_MIST) chyba('Teď se hraje moc her najednou, zkus to později.', 503);
    $abeceda = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    do {
        $kod = '';
        for ($i = 0; $i < 6; $i++) $kod .= $abeceda[random_int(0, 31)];
        $fh = @fopen(soubor($kod), 'x');
    } while (!$fh && file_exists(soubor($kod)));
    if (!$fh) chyba('Server nemůže založit hru.', 500);
    $token = bin2hex(random_bytes(16));
    zapis($fh, ['rev' => 0, 'tokeny' => [$token, null], 'posl' => '', 'stav' => null]);
    odpovez(['ok' => true, 'kod' => $kod, 'token' => $token]);
}

$kod = $in['kod'] ?? '';
if (!is_string($kod) || !preg_match('/^[A-Z2-9]{6}$/D', $kod)) chyba('Odkaz na hru není celý.', 404);

if ($akce === 'pripoj') {
    [$fh, $m] = otevri($kod);
    if ($m['tokeny'][1] !== null) chyba('U téhle hry už sedí dva hráči.', 403);
    $m['tokeny'][1] = bin2hex(random_bytes(16));
    $m['rev']++;
    touch(soubor($kod, '1'));
    zapis($fh, $m);
    odpovez(['ok' => true, 'token' => $m['tokeny'][1]]);
}

if ($akce === 'stav') {
    [$fh, $m] = otevri($kod);
    $i = sedadlo($m, $in['token'] ?? null);
    flock($fh, LOCK_UN);
    fclose($fh);
    touch(soubor($kod, (string)$i));
    $rev = (int)($in['rev'] ?? -1);
    set_time_limit(CEKANI + 20);
    $konec = microtime(true) + CEKANI;
    while (revize($kod) === $rev && microtime(true) < $konec) usleep(250000);
    [, $m] = otevri($kod);
    clearstatcache();
    $videl = (int)@filemtime(soubor($kod, (string)(1 - $i)));
    $data = ['ok' => true, 'i' => $i, 'rev' => $m['rev'], 'plno' => $m['tokeny'][1] !== null, 'online' => time() - $videl <= PRYC];
    if ($m['rev'] !== $rev) $data['stav'] = $m['stav'];
    odpovez($data);
}

if ($akce === 'tah') {
    $s = $in['stav'] ?? null;
    $id = $in['id'] ?? '';
    if (!is_array($s) || !is_string($id) || $id === '' || !cisty($s) || !cisty($id)
        || !is_array($s['P'] ?? null) || count($s['P']) !== 2
        || !in_array($s['t'] ?? null, [0, 1], true) || !in_array($s['phase'] ?? null, FAZE, true)) chyba('Neplatný tah.', 422);
    [$fh, $m] = otevri($kod);
    $i = sedadlo($m, $in['token'] ?? null);
    // Opakované odeslání po výpadku: tah už je zapsaný, jen se ztratila odpověď.
    if ($m['posl'] === $id) odpovez(['ok' => true, 'rev' => $m['rev']]);
    if ($m['rev'] !== ($in['rev'] ?? null)) chyba('Mezitím se hra změnila.', 409);
    $smi = $m['stav'] === null ? $i === 0 : ($m['stav']['phase'] === 'over' || $m['stav']['t'] === $i);
    if (!$smi || $m['tokeny'][1] === null) chyba('Teď nejsi na tahu.', 403);
    $m['stav'] = $s;
    $m['posl'] = $id;
    $m['rev']++;
    zapis($fh, $m);
    odpovez(['ok' => true, 'rev' => $m['rev']]);
}

chyba('Neznámá akce.');
