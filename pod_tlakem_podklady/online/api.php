<?php
declare(strict_types=1);

// Místnosti pro Pod tlakem. Tah počítá prohlížeč hráče, který je na řadě (pravidla jsou jen v zdroj.html),
// server stav uloží a předá druhému. Hlídá sedadla, pořadí tahů a to, že ve stavu není nic než prostý text.
// Turnaj pro tři je jedna místnost: v 'tokeny' sedí dvojice, která zrovna hraje, třetí se dívá (sedadlo 2).
// Mezi zápasy server jen přesadí hráče, takže odkaz, chat i spojení zůstávají.
// Dotaz 'stav' server podrží, dokud se nezmění revize, nejdéle CEKANI s (ověřeno na Wedosu u games/karty).

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const TTL = 259200;      // místnost bez tahu zanikne po 3 dnech
const CEKANI = 20;
const PRYC = 45;         // po kolika sekundách bez dotazu je hráč odpojený
const MAX_MIST = 500;
const MAX_ZAZNAMU = 2000;
const DVOJICE = [[0, 1], [1, 2], [2, 0]]; // pořadí zápasů turnaje, první z dvojice rozdává
const KONTUMACE = 120;   // po kolika sekundách bez soupeře si jde vzít výhru
const FAZE = ['pick', 'first', 'deploy', 'havran', 'play', 'over'];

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

/** Revize stavu a chatu jsou první klíče souboru, aby je čekání přečetlo z pár bajtů. */
function zapis($fh, array $m): void {
    $m = ['rev' => $m['rev'], 'cr' => $m['cr'] ?? 0] + $m;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($m, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
}

/** [revize stavu, revize chatu] */
function revize(string $kod): ?array {
    $fh = @fopen(soubor($kod), 'r');
    if (!$fh) return null;
    flock($fh, LOCK_SH);
    $zacatek = (string)fread($fh, 48);
    flock($fh, LOCK_UN);
    fclose($fh);
    return preg_match('/^\{"rev":(\d+)(?:,"cr":(\d+))?/', $zacatek, $x) ? [(int)$x[1], (int)($x[2] ?? 0)] : null;
}

function sedadlo(array $m, mixed $token): int {
    foreach ($m['tokeny'] as $i => $t) if (is_string($t) && is_string($token) && hash_equals($t, $token)) return $i;
    if (isset($m['tu']) && hrac($m, $token) >= 0) return 2;
    chyba('K téhle hře nemáš přístup.', 403);
}

// --- turnaj

/** Kolikátý hráč turnaje to je, -1 = nikdo. */
function hrac(array $m, mixed $token): int {
    foreach ($m['tu']['hraci'] as $n => $h) if (is_string($token) && hash_equals($h['t'], $token)) return $n;
    return -1;
}

function prezdivka(mixed $v, array $hraci): string {
    $j = is_string($v) ? trim((string)preg_replace('/\s+/u', ' ', (string)preg_replace('/[^\p{L}\p{N} .\-]/u', '', $v))) : '';
    $j = trim((string)preg_replace('/^(.{0,14}).*$/us', '$1', $j));
    if ($j === '') chyba('Napiš přezdívku, ať se v tabulce poznáte.', 422);
    // Dva stejní by se v tabulce nedali rozeznat.
    $stejny = fn(string $x) => (bool)preg_grep('/^' . preg_quote($x, '/') . '$/iu', array_column($hraci, 'j'));
    for ($n = 2, $x = $j; $stejny($x); $n++) $x = preg_replace('/^(.{0,12}).*$/us', '$1', $j) . ' ' . $n;
    return $x;
}

/** Kdo hraje v zápase n. V dalším turnaji se pořadí posune, aby nezačínali pořád titíž. */
function dvojice(array $tu): array {
    return array_map(fn($h) => ($h + $tu['kolo']) % 3, DVOJICE[$tu['n']]);
}

/** Posadí dvojici ke stolu a nechá prvního rozdat. */
function posad(array $m): array {
    foreach (dvojice($m['tu']) as $i => $h) $m['tokeny'][$i] = $m['tu']['hraci'][$h]['t'];
    $m['stav'] = null;
    $m['posl'] = '';
    unset($m['zaznam']);
    $m['rev']++;
    return $m;
}

/** Vítěz podle stejného pravidla jako vitez() v zdroj.html: 0, 1, 2 = remíza. */
function vitez(array $s): int {
    $w = [];
    foreach ([0, 1] as $i) if ((int)($s['P'][$i]['pts'] ?? 0) >= 6 || (empty($s['P'][1 - $i]['m']) && empty($s['P'][1 - $i]['hg']))) $w[] = $i;
    return count($w) === 1 ? $w[0] : 2;
}

/** Co o turnaji vidí hráči. v = výsledky [hráč, hráč, vítěz 0/1/2, body, body, 1 = kontumace]. */
function turnaj(string $kod, array $m, mixed $token): array {
    $tu = $m['tu'];
    $ted = time();
    clearstatcache();
    $od = fn(int $h) => $ted - (int)@filemtime(soubor($kod, "p$h"));
    $plno = count($tu['hraci']) === 3;
    $par = $plno ? dvojice($tu) : [];
    $ja = hrac($m, $token);
    $souper = in_array($ja, $par, true) ? $par[$par[0] === $ja ? 1 : 0] : -1;
    return ['jm' => array_column($tu['hraci'], 'j'), 'ja' => $ja, 'plno' => $plno, 'n' => $tu['n'], 'kolo' => $tu['kolo'], 'par' => $par, 'v' => $tu['v'],
        'hotovo' => count($tu['v']) > $tu['n'], 'on' => array_map(fn($h) => $od($h) <= PRYC, array_keys($tu['hraci'])),
        'kont' => $souper >= 0 && count($tu['v']) === $tu['n'] && $od($souper) > KONTUMACE];
}

/** Divák nevidí karty v ruce, balíčky ani výběr CGJ, jen kolik jich je. Příští soupeř by se jinak díval do karet. */
function proDivaka(?array $s): ?array {
    if ($s === null) return null;
    foreach ([0, 1] as $i) {
        foreach (['hand', 'd', 'vyb'] as $k) if (is_array($s['P'][$i][$k] ?? null)) $s['P'][$i][$k] = array_fill(0, count($s['P'][$i][$k]), 'R1');
        unset($s['P'][$i]['b'], $s['P'][$i]['h']);
    }
    return $s;
}

/** Klient vkládá texty ze stavu do stránky, takže soupeř nesmí poslat uvozovky ani značky. */
function cisty(mixed $v): bool {
    if (is_array($v)) {
        foreach ($v as $x) if (!cisty($x)) return false;
        return true;
    }
    return !is_string($v) || preg_match('/^[\p{L}\p{N} .,:!()+\-−%]{0,80}$/uD', $v) === 1;
}

/** Jeden mech do záznamu: trup, pára, díly a hrdinové. */
function mechZaznam(mixed $m): ?array {
    if (!is_array($m)) return null;
    $d = [];
    foreach (is_array($m['parts'] ?? null) ? $m['parts'] : [] as $x) $d[] = ($x['k'] ?? '') . ':' . (int)($x['hp'] ?? 0);
    foreach (is_array($m['heroes'] ?? null) ? $m['heroes'] : [] as $x) $d[] = (string)$x;
    return ['k' => $m['k'] ?? '', 'hp' => (int)($m['hp'] ?? 0), 'st' => (int)($m['st'] ?? 0), 'd' => $d];
}

/** Připíše tah do zaznamy/. Bez jmen, IP adres, kódu místnosti a karet v ruce. Chyba záznamu nesmí zastavit hru. */
function zaznam(string $jmeno, ?array $pred, array $s): void {
    try {
        $f = __DIR__ . "/zaznamy/$jmeno.jsonl";
        if (!file_exists($f) ? count(glob(__DIR__ . '/zaznamy/*.jsonl') ?: []) >= MAX_ZAZNAMU : filesize($f) > 400000) return;
        // Klient posílá posledních pár hlášek od nejnovější, zapisují se jen ty nové.
        $l = array_values(array_filter(is_array($s['log'] ?? null) ? $s['log'] : [], 'is_string'));
        $stare = $pred['log'] ?? [];
        for ($n = 0; $n < count($l); $n++) if (array_slice($l, $n) === array_slice($stare, 0, count($l) - $n)) break;
        $x = ['c' => time(), 'k' => (int)($s['turn'] ?? 0), 't' => $s['t'], 'f' => $s['phase'], 'l' => array_slice($l, 0, $n), 'm' => [], 'b' => [], 'hg' => []];
        // Složení balíčku jde do záznamu jednou, kvůli vyváženosti dílů.
        if ($s['phase'] === 'first') foreach ([0, 1] as $i) $x['bl'][] = array_slice(array_values(array_filter(is_array($s['P'][$i]['b'] ?? null) ? $s['P'][$i]['b'] : [], 'is_string')), 0, 10);
        foreach ([0, 1] as $i) {
            $p = $s['P'][$i];
            $x['m'][] = mechZaznam($p['m'] ?? null);
            $x['b'][] = (int)($p['pts'] ?? 0);
            $x['hg'][] = array_slice(array_values(is_array($p['hg'] ?? null) ? $p['hg'] : []), 0, 3);
        }
        @file_put_contents($f, json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX);
    } catch (Throwable) {
    }
}

$akce = $in['akce'] ?? '';

if ($akce === 'zaloz' || $akce === 'turnaj') {
    $prvni = $akce === 'turnaj' ? prezdivka($in['jm'] ?? null, []) : '';
    $soubory = glob("$dir/*.json") ?: [];
    foreach ($soubory as $n => $f) {
        if (time() - (int)filemtime($f) <= TTL) continue;
        foreach (glob(substr($f, 0, -4) . '*') ?: [] as $x) @unlink($x);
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
    $m = ['rev' => 0, 'tokeny' => [$token, null], 'posl' => '', 'stav' => null];
    if ($prvni !== '') {
        $m['tokeny'] = [null, null];
        $m['tu'] = ['hraci' => [['t' => $token, 'j' => $prvni]], 'n' => 0, 'kolo' => 0, 'v' => []];
    }
    zapis($fh, $m);
    odpovez(['ok' => true, 'kod' => $kod, 'token' => $token]);
}

$kod = $in['kod'] ?? '';
if (!is_string($kod) || !preg_match('/^[A-Z2-9]{6}$/D', $kod)) chyba('Odkaz na hru není celý.', 404);

if ($akce === 'pripoj') {
    [$fh, $m] = otevri($kod);
    if (isset($m['tu'])) {
        if (count($m['tu']['hraci']) >= 3) chyba('V tomhle turnaji už jsou tři hráči.', 403);
        $token = bin2hex(random_bytes(16));
        $m['tu']['hraci'][] = ['t' => $token, 'j' => prezdivka($in['jm'] ?? null, $m['tu']['hraci'])];
        touch(soubor($kod, 'p' . (count($m['tu']['hraci']) - 1)));
        if (count($m['tu']['hraci']) === 3) $m = posad($m);
        else $m['rev']++;
        zapis($fh, $m);
        odpovez(['ok' => true, 'token' => $token]);
    }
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
    touch(soubor($kod, isset($m['tu']) ? 'p' . hrac($m, $in['token']) : (string)$i));
    $rev = (int)($in['rev'] ?? -1);
    // Stránka otevřená před přidáním chatu posílá dotaz bez cr.
    $cr = is_int($in['cr'] ?? null) ? $in['cr'] : null;
    set_time_limit(CEKANI + 20);
    $konec = microtime(true) + CEKANI;
    while (($r = revize($kod)) && $r[0] === $rev && ($cr === null || $r[1] === $cr) && microtime(true) < $konec) usleep(250000);
    [, $m] = otevri($kod);
    // Během čekání mohl začít další zápas, hráč pak sedí jinde.
    $i = sedadlo($m, $in['token'] ?? null);
    if (isset($m['tu'])) {
        $tu = turnaj($kod, $m, $in['token']);
        $souper = $i < 2 && $tu['plno'] ? $tu['par'][1 - $i] : -1;
        $data = ['ok' => true, 'i' => $i, 'rev' => $m['rev'], 'plno' => $tu['plno'], 'online' => $souper < 0 || $tu['on'][$souper], 'tu' => $tu];
        if ($m['rev'] !== $rev) $data['stav'] = $i === 2 ? proDivaka($m['stav']) : $m['stav'];
        if ($cr !== null && ($m['cr'] ?? 0) !== $cr) $data += ['cr' => $m['cr'] ?? 0, 'chat' => $m['chat'] ?? []];
        odpovez($data);
    }
    clearstatcache();
    $videl = (int)@filemtime(soubor($kod, (string)(1 - $i)));
    $data = ['ok' => true, 'i' => $i, 'rev' => $m['rev'], 'plno' => $m['tokeny'][1] !== null, 'online' => time() - $videl <= PRYC];
    if ($m['rev'] !== $rev) $data['stav'] = $m['stav'];
    if ($cr !== null && ($m['cr'] ?? 0) !== $cr) $data += ['cr' => $m['cr'] ?? 0, 'chat' => $m['chat'] ?? []];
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
    if ($i === 2) chyba('Tenhle zápas jen sleduješ.', 403);
    $odp = fn(array $m) => ['ok' => true, 'rev' => $m['rev']] + (isset($m['tu']) ? ['tu' => turnaj($kod, $m, $in['token'])] : []);
    // Opakované odeslání po výpadku: tah už je zapsaný, jen se ztratila odpověď.
    if ($m['posl'] === $id) odpovez($odp($m));
    if ($m['rev'] !== ($in['rev'] ?? null)) chyba('Mezitím se hra změnila.', 409);
    $smi = $m['stav'] === null ? $i === 0 : ($m['stav']['phase'] === 'over' || $m['stav']['t'] === $i);
    if (!$smi || $m['tokeny'][1] === null) chyba('Teď nejsi na tahu.', 403);
    $pred = $m['stav'];
    if (isset($m['tu'])) {
        $hotovo = count($m['tu']['v']) > $m['tu']['n'];
        // Dohraný zápas se nedá přehrát znovu, další začíná akcí 'dalsi'.
        if ($hotovo && $s['phase'] !== 'over') chyba('Tenhle zápas už skončil.', 409);
        if (!$hotovo && $s['phase'] === 'over') $m['tu']['v'][] = [...dvojice($m['tu']), vitez($s), min(99, (int)($s['P'][0]['pts'] ?? 0)), min(99, (int)($s['P'][1]['pts'] ?? 0)), 0];
    }
    // Každá partie i odveta má vlastní záznam.
    if (!isset($m['zaznam']) || ($s['phase'] === 'pick' && ($pred['phase'] ?? '') === 'over')) {
        $m['zaznam'] = gmdate('Ymd-His') . '-' . bin2hex(random_bytes(3));
        $pred = null;
    }
    $m['stav'] = $s;
    $m['posl'] = $id;
    $m['rev']++;
    zapis($fh, $m);
    zaznam($m['zaznam'], $pred, $s);
    odpovez($odp($m));
}

// Další zápas, po třetím nový turnaj. Klient posílá, který zápas skončil, takže dvojí kliknutí nic nepřeskočí.
if ($akce === 'dalsi') {
    [$fh, $m] = otevri($kod);
    if (!isset($m['tu']) || hrac($m, $in['token'] ?? null) < 0) chyba('K téhle hře nemáš přístup.', 403);
    $tu = &$m['tu'];
    if (($in['n'] ?? null) !== $tu['n'] || ($in['kolo'] ?? null) !== $tu['kolo']) odpovez(['ok' => true]);
    if (count($tu['v']) <= $tu['n']) chyba('Zápas se ještě hraje.', 409);
    if ($tu['n'] < 2) $tu['n']++;
    else { $tu['n'] = 0; $tu['kolo']++; $tu['v'] = []; }
    unset($tu);
    zapis($fh, posad($m));
    odpovez(['ok' => true]);
}

// Soupeř zmizel: kdo u stolu zůstal, bere výhru, aby turnaj nestál.
if ($akce === 'kontumace') {
    [$fh, $m] = otevri($kod);
    if (!isset($m['tu'])) chyba('Tohle není turnaj.', 422);
    if (!turnaj($kod, $m, $in['token'] ?? null)['kont']) chyba('Soupeř je zpátky, hrajte dál.', 409);
    $i = sedadlo($m, $in['token']);
    $m['tu']['v'][] = [...dvojice($m['tu']), $i, $i === 0 ? 6 : 0, $i === 1 ? 6 : 0, 1];
    $m['stav'] = null;
    $m['rev']++;
    zapis($fh, $m);
    odpovez(['ok' => true]);
}

if ($akce === 'chat') {
    $text = is_string($in['text'] ?? null) ? trim((string)preg_replace('/[\p{C}\s]+/u', ' ', $in['text'])) : '';
    $id = $in['id'] ?? '';
    if (!preg_match('/^.{1,200}$/uD', $text) || !is_string($id) || !preg_match('/^[a-z0-9]{1,20}$/D', $id)) chyba('Zpráva musí mít 1 až 200 znaků.', 422);
    [$fh, $m] = otevri($kod);
    $i = sedadlo($m, $in['token'] ?? null);
    if (isset($m['tu'])) $i = hrac($m, $in['token']);
    $chat = $m['chat'] ?? [];
    // Opakované odeslání po výpadku se nezapíše dvakrát. Drží se posledních 50 zpráv.
    if (!in_array($id, array_column($chat, 2), true)) {
        $m['chat'] = array_slice([...$chat, [$i, $text, $id]], -50);
        $m['cr'] = ($m['cr'] ?? 0) + 1;
        zapis($fh, $m);
    }
    odpovez(['ok' => true]);
}

chyba('Neznámá akce.');
