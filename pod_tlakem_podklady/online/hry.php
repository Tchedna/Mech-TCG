<?php
declare(strict_types=1);

// Přehled odehraných partií ze složky zaznamy/. Jen čte. Karty v ruce ani kód místnosti v záznamu nejsou.
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
const JMENA = ['__JMENA__' => '']; // doplní build.py ze zdroj.html

function h(mixed $v): string { return htmlspecialchars((string)$v, ENT_QUOTES); }
/** M1 -> Koloss, Z1:5 -> Parní kosa 5 */
function jmeno(string $k): string { [$k, $hp] = explode(':', $k . ':'); return trim((JMENA[$k] ?? '?') . ' ' . $hp); }
function cas(int $s): string { return $s >= 3600 ? intdiv($s, 3600) . ' h ' . intdiv($s % 3600, 60) . ' min' : ($s >= 60 ? intdiv($s, 60) . ' min' : $s . ' s'); }

function nacti(string $f): array {
    $r = [];
    foreach (@file($f, FILE_IGNORE_NEW_LINES) ?: [] as $l) if (is_array($x = json_decode($l, true))) $r[] = $x;
    return $r;
}

/** Souhrn partie: kdy, jak dlouho, kolik tahů, hangáry, body a výsledek (0/1 = vítěz, 2 = remíza, null = nedohráno). */
function souhrn(array $r): array {
    $p = $r[0]; $k = end($r); $v = null; $hg = [[], []];
    foreach ($r as $x) {
        foreach ([0, 1] as $i) if (count($x['hg'][$i] ?? []) > count($hg[$i])) $hg[$i] = $x['hg'][$i];
        if ($x['f'] === 'over') foreach ($x['l'] as $l) $v = match ($l) { 'Vyhrál hráč 1' => 0, 'Vyhrál hráč 2' => 1, 'Remíza' => 2, default => $v };
    }
    return ['od' => $p['c'], 'trva' => $k['c'] - $p['c'], 'naposled' => $k['c'], 'tahu' => $k['k'], 'b' => $k['b'], 'hg' => $hg, 'v' => $v];
}

date_default_timezone_set('Europe/Prague');
$dir = __DIR__ . '/zaznamy';
$z = $_GET['z'] ?? '';
$detail = is_string($z) && preg_match('/^\d{8}-\d{6}-[0-9a-f]{6}$/D', $z) ? nacti("$dir/$z.jsonl") : [];
$vysl = fn(array $s) => $s['v'] === null ? (time() - $s['naposled'] < 900 ? 'hraje se' : 'nedohráno') : ($s['v'] === 2 ? 'remíza' : 'vyhrál hráč ' . ($s['v'] + 1));
?>
<!DOCTYPE html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Pod tlakem: odehrané partie</title>
<style>
body{margin:0;padding:2.5rem clamp(1rem,5vw,5rem);background:#14110e;color:#f4ecd8;font:1.05rem/1.55 Georgia,serif}
h1{font-size:1.9rem;font-weight:400;margin:0 0 .3em}a{color:#e2bd6f}p{margin:.3em 0 1.6em;color:#cfc3a8}
.t{overflow-x:auto}table{border-collapse:collapse;font-variant-numeric:tabular-nums}
th,td{text-align:left;vertical-align:top;padding:.45em 1.6em .45em 0;border-bottom:1px solid #b89b5e44}th{font-weight:400;color:#b89b5e;white-space:nowrap}
.n{white-space:nowrap}.m{min-width:15em}
</style></head><body>
<?php if ($detail): $s = souhrn($detail); ?>
<h1>Partie z <?= date('j. n. Y H:i', $s['od']) ?></h1>
<p><?= h($vysl($s)) ?>, body <?= (int)$s['b'][0] ?> : <?= (int)$s['b'][1] ?>, <?= (int)$s['tahu'] ?> tahů, <?= cas($s['trva']) ?>. <a href="hry.php">Všechny partie</a></p>
<div class="t"><table><tr><th>Čas<th>Tah<th>Co se stalo<th>Hráč 1<th>Hráč 2</tr>
<?php foreach ($detail as $x): if (!$x['l']) continue; ?>
<tr><td class="n"><?= date('H:i:s', $x['c']) ?><td><?= (int)$x['k'] ?><td class="n"><?= implode('<br>', array_map('h', array_reverse($x['l']))) ?>
<?php foreach ([0, 1] as $i): $m = $x['m'][$i]; ?><td class="m"><?= $m ? h(jmeno($m['k'])) . ', trup ' . (int)$m['hp'] . ', pára ' . (int)$m['st'] . ($m['d'] ? '<br>' . h(implode(', ', array_map('jmeno', $m['d']))) : '') : '' ?><?php endforeach ?></tr>
<?php endforeach ?></table></div>
<?php else:
    $s = [];
    $f = glob("$dir/*.jsonl") ?: [];
    rsort($f);
    foreach (array_slice($f, 0, 300) as $x) if ($r = nacti($x)) $s[basename($x, '.jsonl')] = souhrn($r);
    $hot = array_filter($s, fn($x) => $x['v'] !== null);
    $vyhry = array_count_values(array_column($hot, 'v')); ?>
<h1>Pod tlakem: odehrané partie</h1>
<p><?= $hot ? 'Dohrané: ' . count($hot) . '. Hráč 1 vyhrál ' . ($vyhry[0] ?? 0) . '×, hráč 2 ' . ($vyhry[1] ?? 0) . '×, remíza ' . ($vyhry[2] ?? 0) . '×. Průměrně ' . round(array_sum(array_column($hot, 'tahu')) / count($hot)) . ' tahů a ' . cas(intdiv(array_sum(array_column($hot, 'trva')), count($hot))) . '.' : 'Zatím žádná dohraná partie.' ?></p>
<?php if ($s): ?><div class="t"><table><tr><th>Začátek<th>Trvala<th>Tahů<th>Výsledek<th>Body<th>Hangár hráče 1<th>Hangár hráče 2</tr>
<?php foreach ($s as $n => $x): ?>
<tr><td class="n"><a href="?z=<?= h($n) ?>"><?= date('j. n. Y H:i', $x['od']) ?></a><td class="n"><?= cas($x['trva']) ?><td><?= (int)$x['tahu'] ?><td class="n"><?= h($vysl($x)) ?><td class="n"><?= (int)$x['b'][0] ?> : <?= (int)$x['b'][1] ?>
<td><?= h(implode(', ', array_map('jmeno', $x['hg'][0]))) ?><td><?= h(implode(', ', array_map('jmeno', $x['hg'][1]))) ?></tr>
<?php endforeach ?></table></div><?php endif; endif ?>
</body></html>
