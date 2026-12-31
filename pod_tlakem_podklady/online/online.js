// Hra přes internet. Po každé akci pošle hráč na tahu celý stav na server (api.php), druhý na něj čeká.
// Navazuje na zdroj.html: sdílí P, t, turn, phase, log, tg, first, opened a přepisuje render().
(() => {
const lobby = document.getElementById('lo'), hlaska = document.getElementById('hl');
const kresli = render;
const adresa = new URLSearchParams(location.search);
let jeTurnaj = !adresa.get('m') && !!adresa.get('t'), kod = adresa.get('m') || adresa.get('t') || '', token = '';
hraje = () => me != null && lobby.hidden;
let rev = -1, cr = 0, posl = '', bezi = null, znovu = false;

const cekej = ms => new Promise(r => setTimeout(r, ms));
const stav = () => ({ P, t, turn, phase, log: log.slice(0, 8), tg, first, opened, ev });
// Zaměření cíle ani odehraná animace líznutí nestojí za dotaz na server.
const otisk = () => JSON.stringify(stav(), (k, v) => k == 'tg' || k == 'fresh' ? undefined : v);
const klic = () => 'podtlakem:' + kod;
const ulozToken = () => { try { localStorage.setItem(klic(), token) } catch (e) {} };
const nactiToken = () => { try { return localStorage.getItem(klic()) || '' } catch (e) { return '' } };

/** trvala: true = server odmítl a opakování nepomůže; jinak jde o výpadek spojení. */
async function volej(data, limit = 15000) {
  const c = new AbortController(), casovac = setTimeout(() => c.abort(), limit);
  try {
    const r = await fetch('api.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: c.signal });
    const j = JSON.parse(await r.text());
    return j.ok ? j : { ...j, trvala: r.status < 500, http: r.status };
  } catch (e) { return { ok: false, chyba: 'Server neodpovídá, zkus to znovu.' } } finally { clearTimeout(casovac) }
}

function hlas(text) { hlaska.textContent = text; hlaska.hidden = !text }
function titulek() { ch.hidden = !lobby.hidden || me == null || !!bot; document.title = (me != null && !divak && lobby.hidden && phase != 'over' && moje() ? '● Jsi na tahu – ' : '') + 'Pod tlakem' }

render = () => {
  kresli(); if (ticho) return; titulek();
  if (me == null || bot || divak) return;
  const o = otisk();
  if (o != posl) { posl = o; znovu = true; bezi ??= odesli().finally(() => { bezi = null }) }
};

async function odesli() {
  while (znovu) {
    znovu = false;
    const data = { akce: 'tah', kod, token, rev, id: Math.random().toString(36).slice(2), stav: JSON.parse(JSON.stringify(stav())) };
    for (let n = 0; ; n++) {
      const r = await volej(data);
      if (r.ok) { rev = r.rev; nastavTurnaj(r.tu); if (n) hlas(''); break }
      // Server má jiný stav než já: zahodit svůj a nechat si poslat platný.
      if (r.trvala) { znovu = false; rev = -1; break }
      hlas('Spojení vypadlo, zkouším to znovu.');
      await cekej(Math.min(15000, 1000 * 2 ** n));
    }
  }
}

function prijmi(r) {
  const prvni = rev < 0, mechove = P.map(p => p.m?.k);
  // Další zápas mohl spustit někdo jiný dřív, než si vítěz otevřel booster. Dostane ho teď.
  const booster = !prvni && r.tu && !r.stav && mamBooster();
  rev = r.rev; divak = r.i == 2; me = divak ? 0 : r.i; nastavTurnaj(r.tu);
  if (booster) { opened = true; otevri(me) }
  if (!r.stav && r.tu && (!r.tu.plno || r.tu.hotovo)) { phase = 'rozdava'; return ukaz(r.tu.plno ? 'tmezi' : 'tcekam') }
  if (!r.stav) {
    phase = 'rozdava';
    if (me == 0 && !divak && r.plno) { lobby.hidden = true; first = Math.random() < .5 ? 0 : 1; init() }
    else ukaz(me == 0 ? 'cekam' : 'rozdava');
    return;
  }
  ({ P, t, turn, phase, log, tg, first, opened, ev = null } = r.stav);
  // Po načtení stránky se starý výstřel nepřehrává.
  sel = null; if (prvni) videno = ev?.n;
  else if (P.some((p, i) => p.m && p.m.k != mechove[i])) pozadi();
  posl = otisk(); lobby.hidden = true; kresli(); titulek();
}

async function poslouchej() {
  for (let chyb = 0; ;) {
    if (bezi) await bezi;
    const r = await volej({ akce: 'stav', kod, token, rev, cr }, 40000);
    if (!r.ok) {
      if (r.trvala) { me = null; hlas(''); ukaz('chyba', r.chyba); titulek(); return }
      hlas('Spojení vypadlo, zkouším to znovu.');
      await cekej(Math.min(15000, 1000 * 2 ** ++chyb));
      continue;
    }
    chyb = 0;
    nastavTurnaj(r.tu);
    if (r.chat) prijmiChat(r);
    // Během odesílání může přijít ozvěna mého vlastního tahu, ta by vrátila stůl zpátky.
    if (bezi) continue;
    if (r.rev > rev) prijmi(r);
    hlas(r.plno && !r.online ? 'Soupeř je odpojený.' : '');
    await cekej(200);
  }
}

const ch = document.getElementById('ch'), [bublina, chb, chp] = ch.children, chl = chp.firstChild, chi = document.getElementById('chi');
let videne = 0, casBubliny;

/** Texty jdou do stránky jen přes textContent, takže zpráva nemůže nést značky ani skript. */
function prijmiChat(r) {
  const prvni = cr == 0 && rev < 0, novych = r.cr - cr, ja = r.tu ? r.tu.ja : r.i; cr = r.cr;
  chl.replaceChildren(...r.chat.map(([i, text]) => {
    const p = document.createElement('p'), b = document.createElement('b');
    b.textContent = i == ja ? 'Ty: ' : r.tu ? r.tu.jm[i] + ': ' : 'Soupeř: '; p.className = i == ja ? 'ja' : ''; p.append(b, text); return p;
  }));
  chl.scrollTop = chl.scrollHeight;
  const cizi = r.chat.slice(-novych).filter(z => z[0] != ja);
  if (prvni || !chp.hidden || !cizi.length) return;
  videne += cizi.length; chb.textContent = `Chat (${videne})`; chb.className = 'nove';
  bublina.textContent = cizi.at(-1)[1]; bublina.hidden = false;
  clearTimeout(casBubliny); casBubliny = setTimeout(() => { bublina.hidden = true }, 7000);
}

function prepniChat(otevrit) {
  chp.hidden = !otevrit; chb.setAttribute('aria-expanded', otevrit);
  if (!otevrit) return chi.blur();
  videne = 0; chb.textContent = 'Chat'; chb.className = ''; bublina.hidden = true;
  chl.scrollTop = chl.scrollHeight; chi.focus();
}
chb.onclick = () => prepniChat(chp.hidden);
document.getElementById('chf').onsubmit = async e => {
  e.preventDefault();
  const text = chi.value.trim(); if (!text) return prepniChat(false);
  const data = { akce: 'chat', kod, token, text, id: Math.random().toString(36).slice(2) };
  chi.value = '';
  let r = await volej(data); if (!r.ok && !r.trvala) r = await volej(data);
  if (!r.ok) { chi.value ||= text; hlas('Zpráva se neodeslala, zkus to znovu.') }
};
addEventListener('keydown', e => {
  if (ch.hidden) return;
  if (e.key == 'Escape' && !chp.hidden) prepniChat(false);
  else if (e.key == 'Enter' && chp.hidden && !/^(INPUT|BUTTON)$/.test(document.activeElement.tagName)) { e.preventDefault(); prepniChat(true) }
});

function ukaz(co, text) {
  lobby.hidden = false;
  for (const e of lobby.querySelectorAll('[data-kdy]')) e.hidden = !co.split(' ').some(x => e.dataset.kdy.split(' ').includes(x));
  if (text) lobby.querySelector('#chyba').textContent = text;
  if (co == 'tcekam') lobby.querySelector('#todkaz').value = location.origin + location.pathname + '?t=' + kod;
  if (co == 'cekam') lobby.querySelector('#odkaz').value = location.origin + location.pathname + '?m=' + kod;
}

// --- turnaj pro tři: jedna místnost, server v ní přesazuje hráče mezi zápasy (api.php)
const pruh = document.getElementById('tu'), tub = document.getElementById('tub'), tup = document.getElementById('tup');
const J = i => Profil.esc(turnaj.jm[i]);
let videnyKonec = '', casTabulky;

/** Pořadí: výhra 2, remíza 1, pak rozdíl skóre a skóre. Úplná shoda = společné místo. */
function poradi(tu) {
  const h = tu.jm.map((_, i) => ({ i, b: 0, v: 0, r: 0, dal: 0, dostal: 0, z: 0 }));
  for (const [a, b, w, x, y] of tu.v) {
    for (const [ja, on, moje, jeho, s] of [[a, b, x, y, 0], [b, a, y, x, 1]]) {
      const q = h[ja]; q.z++; q.dal += moje; q.dostal += jeho;
      if (w == 2) { q.r++; q.b++ } else if (w == s) { q.v++; q.b += 2 }
    }
  }
  const klic = q => [q.b, q.dal - q.dostal, q.dal], porovnej = (p, q) => klic(q).map((x, n) => x - klic(p)[n]).find(x => x) || 0;
  h.sort(porovnej);
  h.forEach((q, n) => { q.m = n && !porovnej(h[n - 1], q) ? h[n - 1].m : n + 1 });
  return h;
}

const dvojice = (n, kolo) => [[0, 1], [1, 2], [2, 0]][n].map(h => (h + kolo) % 3);
const posledni = () => turnaj.hotovo && turnaj.n == 2;

function tabulka() {
  const h = poradi(turnaj), prvni = h.filter(q => q.m == 1);
  const zapasy = [0, 1, 2].map(n => {
    const [a, b] = dvojice(n, turnaj.kolo), v = turnaj.v[n];
    return `<li${n == turnaj.n && !turnaj.hotovo ? ' class="ted"' : ''}>${J(a)} – ${J(b)}: ${v ? `${v[3]} : ${v[4]}${v[5] ? ' (soupeř odešel)' : v[2] < 2 && v[3] == v[4] ? `, vítěz ${J(v[2] ? b : a)}` : ''}` : n == turnaj.n ? 'hraje se' : 'čeká'}</li>`;
  }).join('');
  return `${posledni() ? `<h2>${prvni.length > 1 ? 'Nerozhodně: ' + prvni.map(q => J(q.i)).join(' a\u00a0') : 'Vítěz turnaje: ' + J(prvni[0].i)}</h2>` : ''}
<table class="tt"><tr><th>Pořadí<th>Hráč<th>Výhry${turnaj.v.some(v => v[2] == 2) ? '<th>Remízy' : ''}<th>Skóre</tr>${h.map(q => `<tr${q.i == turnaj.ja ? ' class="ja"' : ''}><td>${turnaj.v.length ? q.m + '.' : '–'}<td>${J(q.i)}${turnaj.on[q.i] || q.i == turnaj.ja ? '' : ' (odpojený)'}<td>${q.v}${turnaj.v.some(v => v[2] == 2) ? `<td>${q.r}` : ''}<td>${q.dal} : ${q.dostal}`).join('')}</table>
<ul class="tz">${zapasy}</ul>${mamBooster() ? '<button data-t="booster">Otevřít booster za výhru</button> ' : ''}${turnaj.hotovo ? tlDalsi() : ''}${turnaj.kont ? '<p>Soupeř je přes dvě minuty pryč.</p><button data-t="kontumace">Vzít si výhru</button>' : ''}`;
}

const mamBooster = () => phase == 'over' && me != null && !divak && !opened && vitez() == me;

function tlDalsi(kratce) {
  if (posledni()) return `<button data-t="dalsi">${kratce ? 'Nový turnaj' : 'Hrát nový turnaj'}</button>`;
  const [a, b] = dvojice(turnaj.n + 1, turnaj.kolo);
  return `<button data-t="dalsi">Další zápas${kratce ? '' : `: ${J(a)} – ${J(b)}`}</button>`;
}

function otevriTabulku(ano) { if (ano) tup.innerHTML = tabulka(); tup.hidden = !ano; tub.setAttribute('aria-expanded', ano) }

function nastavTurnaj(tu) {
  if (!tu) return;
  const par = tu.plno ? tu.par : [0, 0], pred = JSON.stringify(turnaj);
  turnaj = { ...tu, sedi: par.map(h => tu.jm[h]), tlacitko: () => turnaj.hotovo ? tlDalsi(true) : '' };
  if (pred == JSON.stringify(turnaj)) return;
  document.body.classList.add('sturnajem');
  chi.placeholder = 'Napiš ostatním'; chi.setAttribute('aria-label', 'Zpráva ostatním');
  lobby.querySelector('#trozdava').hidden = !tu.kont;
  const kdo = tu.jm.map((_, i) => i == tu.ja ? J(i) + ' (ty)' : J(i));
  lobby.querySelector('#tkdo').innerHTML = `Turnaj pro tři, zatím ${tu.jm.length} ze\u00a03: <b>${kdo.join(', ')}</b>`;
  if (!tu.plno) return;
  pruh.hidden = false;
  tub.innerHTML = posledni() ? `Turnaj skončil: ${poradi(tu).map(q => `${q.m}.\u00a0${J(q.i)}`).join(' · ')}`
    : `${!par.includes(tu.ja) && !tu.hotovo ? 'Koukáš' : 'Turnaj'}, zápas ${tu.n + 1}/3: <b>${J(par[0])} – ${J(par[1])}</b>`;
  tup.innerHTML = tabulka();
  lobby.querySelector('#tmezi').innerHTML = tabulka();
  // Po konci zápasu se tabulka ukáže sama, až doběhne nápis s výsledkem.
  const konec = tu.hotovo ? tu.kolo + '/' + tu.n : '';
  if (konec != videnyKonec) {
    videnyKonec = konec; clearTimeout(casTabulky);
    if (konec) casTabulky = setTimeout(() => otevriTabulku(true), 4500); else otevriTabulku(false);
  } else if (tu.kont) otevriTabulku(true);
}

tub.onclick = () => { clearTimeout(casTabulky); otevriTabulku(tup.hidden) };
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-t]'); if (!b || !turnaj || b.disabled) return;
  if (b.dataset.t == 'booster') { b.remove(); if (mamBooster()) vyhra(); return }
  b.disabled = true;
  const r = await volej({ akce: b.dataset.t, kod, token, n: turnaj.n, kolo: turnaj.kolo });
  b.disabled = false; if (!r.ok) hlas(r.chyba);
});
lobby.querySelector('#trozdava').dataset.t = 'kontumace';

function chtejJmeno() {
  lobby.querySelector('#tuvod').textContent = kod ? 'Zvou tě na turnaj pro tři. Každý hraje s\u00a0každým, a\u00a0kdo je zrovna volný, kouká.' : 'Každý hraje s\u00a0každým, a\u00a0kdo je zrovna volný, kouká na ostatní u\u00a0sebe.';
  lobby.querySelector('#tjdi').textContent = kod ? 'Vstoupit do turnaje' : 'Založit turnaj';
  const j = lobby.querySelector('#tjm'); j.value ||= Profil.data().jm; ukaz('jmeno'); j.focus();
}
lobby.querySelector('#chciturnaj').onclick = chtejJmeno;
lobby.querySelector('#tform').onsubmit = async e => {
  e.preventDefault();
  const b = lobby.querySelector('#tjdi'), jm = lobby.querySelector('#tjm').value.trim(); if (!jm) return;
  b.disabled = true;
  const r = await volej(kod ? { akce: 'pripoj', kod, jm } : { akce: 'turnaj', jm });
  b.disabled = false;
  if (!r.ok) return ukaz(r.http == 403 || r.http == 404 ? 'uvod chyba' : 'jmeno chyba', r.chyba);
  if (!Profil.data().jm) Profil._.zmen({ t: 'jm', j: jm });
  jeTurnaj = true; kod = r.kod || kod; token = r.token; rev = -1; ulozToken();
  history.replaceState(null, '', '?t=' + kod);
  poslouchej();
};

Profil.prouzek(); Profil.sync();
lobby.querySelector('#zaloz').onclick = async e => {
  e.target.disabled = true;
  const r = await volej({ akce: 'zaloz' });
  e.target.disabled = false;
  if (!r.ok) return ukaz('uvod chyba', r.chyba);
  jeTurnaj = false; kod = r.kod; token = r.token; rev = -1; ulozToken();
  history.replaceState(null, '', '?m=' + kod);
  poslouchej();
};
lobby.querySelector('#prijmi').onclick = async e => {
  e.target.disabled = true;
  const r = await volej({ akce: 'pripoj', kod });
  e.target.disabled = false;
  if (!r.ok) return ukaz(r.trvala ? 'uvod chyba' : 'pozvanka chyba', r.chyba);
  token = r.token; ulozToken(); poslouchej();
};
for (const [tl, pole] of [['#kopiruj', '#odkaz'], ['#tkopiruj', '#todkaz']]) lobby.querySelector(tl).onclick = async e => {
  const o = lobby.querySelector(pole); o.select();
  try { await navigator.clipboard.writeText(o.value) } catch (x) { document.execCommand('copy') }
  e.target.textContent = 'Zkopírováno';
  setTimeout(() => { e.target.textContent = 'Kopírovat odkaz' }, 2000);
};

const vzdor = lobby.querySelector('#vzdor'); vzdor.checked = chceVzdor();
vzdor.onchange = () => { try { localStorage.setItem('podtlakem:vzdor', vzdor.checked ? 1 : 0) } catch (e) {} P[0].vz = vzdor.checked ? 1 : 0 };
for (const b of lobby.querySelectorAll('[data-bot]')) b.onclick = () => { lobby.hidden = true; Bot.start(b.dataset.bot) };

const rozehrana = Bot.partie(), pokr = lobby.querySelector('#pokracuj');
if (rozehrana?.bot) {
  pokr.hidden = false;
  pokr.textContent = `Pokračovat v partii: ${Bot.UROVNE[rozehrana.bot].n}, stav ${rozehrana.s.P[0].pts} : ${rozehrana.s.P[1].pts}`;
  pokr.onclick = () => { lobby.hidden = true; Bot.pokracuj() };
}

if (!kod) ukaz('uvod');
else if (token = nactiToken()) poslouchej();
else if (jeTurnaj) chtejJmeno();
else ukaz('pozvanka');
})();
