// Hra přes internet. Po každé akci pošle hráč na tahu celý stav na server (api.php), druhý na něj čeká.
// Navazuje na zdroj.html: sdílí P, t, turn, phase, log, tg, first, opened a přepisuje render().
(() => {
const lobby = document.getElementById('lo'), hlaska = document.getElementById('hl');
const kresli = render;
let kod = new URLSearchParams(location.search).get('m') || '', token = '';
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
function titulek() { ch.hidden = !lobby.hidden || me == null || !!bot; document.title = (me != null && lobby.hidden && phase != 'over' && moje() ? '● Jsi na tahu – ' : '') + 'Pod tlakem' }

render = () => {
  kresli(); if (ticho) return; titulek();
  if (me == null || bot) return;
  const o = otisk();
  if (o != posl) { posl = o; znovu = true; bezi ??= odesli().finally(() => { bezi = null }) }
};

async function odesli() {
  while (znovu) {
    znovu = false;
    const data = { akce: 'tah', kod, token, rev, id: Math.random().toString(36).slice(2), stav: JSON.parse(JSON.stringify(stav())) };
    for (let n = 0; ; n++) {
      const r = await volej(data);
      if (r.ok) { rev = r.rev; if (n) hlas(''); break }
      // Server má jiný stav než já: zahodit svůj a nechat si poslat platný.
      if (r.trvala) { znovu = false; rev = -1; break }
      hlas('Spojení vypadlo, zkouším to znovu.');
      await cekej(Math.min(15000, 1000 * 2 ** n));
    }
  }
}

function prijmi(r) {
  const prvni = rev < 0, mechove = P.map(p => p.m?.k);
  rev = r.rev; me = r.i;
  if (!r.stav) {
    if (me == 0 && r.plno) { lobby.hidden = true; first = Math.random() < .5 ? 0 : 1; init() }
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
  const prvni = cr == 0 && rev < 0, novych = r.cr - cr; cr = r.cr;
  chl.replaceChildren(...r.chat.map(([i, text]) => {
    const p = document.createElement('p'), b = document.createElement('b');
    b.textContent = i == r.i ? 'Ty: ' : 'Soupeř: '; p.className = i == r.i ? 'ja' : ''; p.append(b, text); return p;
  }));
  chl.scrollTop = chl.scrollHeight;
  const cizi = r.chat.slice(-novych).filter(z => z[0] != r.i);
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
  if (co == 'cekam') lobby.querySelector('#odkaz').value = location.origin + location.pathname + '?m=' + kod;
}

Profil.prouzek(); Profil.sync();
lobby.querySelector('#zaloz').onclick = async e => {
  e.target.disabled = true;
  const r = await volej({ akce: 'zaloz' });
  e.target.disabled = false;
  if (!r.ok) return ukaz('uvod chyba', r.chyba);
  kod = r.kod; token = r.token; rev = -1; ulozToken();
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
lobby.querySelector('#kopiruj').onclick = async e => {
  const o = lobby.querySelector('#odkaz'); o.select();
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
else ukaz('pozvanka');
})();
