// [07-dic · PROGRAMMATRICE · #120] smoke dell'AUTRICE (non è il banco) per unete v0.3.4. Fa girare lo SCRIPT INTERO di unete.html su un DOM finto
// col bordo finto. La decisione del vertice delle 21:04 (pagina r.112-116):
//  N1 · la riga neutra c'è, ESATTA come la pagina (r.114, letta da lì), all'invio E alla riapertura;
//  N2 · all'invio il nuovo (propuesto) e il già-socio (id finto) vedono titolo, sotto e riga neutra IDENTICI byte per byte, anche se il bordo
//       un giorno mandasse al già-socio un esito diverso, un campo in più o un id di un'altra forma: la pagina non deve poterli separare;
//  N3 · alla riapertura, per il nuovo e per il già-socio, /member risponde `no_encontrado` (propuesto non attivo · id finto mai salvato): stessa
//       schermata «en espera», nessuna tarjeta; e nemmeno un /member strano (campo in più, ok:true con un ALTRO id) porta alla tarjeta.
// Ogni prova ha MUTANTI che la devono far diventare rossa, compreso uno che SEPARA il già-socio.
// Uso: node smoke_v034_07DIC2026.mjs [radice] [pagina del programma]
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { webcrypto } from 'crypto';
const ROOT = process.argv[2] || '.';
const PAGINA = process.argv[3] || 'C:/Users/Admin/Desktop/ECOSISTEMA_MASTER_PC/ATALAYA/9_ORGANIZZAZIONE_ATALAYA/PROGRAMMI/120_CAMPAGNE_DI_DICEMBRE_E_LA_LISTA_APERTA_P.md';
let v = 0, r = 0;
const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, x === undefined ? '' : String(JSON.stringify(x)).slice(0, 600)); } };

function mk(id) {
  const cls = new Set(), L = {};
  return { id, value: '', checked: false, disabled: false, textContent: '', innerHTML: '', href: '', style: {}, options: [], onclick: null,
    classList: { toggle(c, on) { const s = on === undefined ? !cls.has(c) : !!on; if (s) cls.add(c); else cls.delete(c); return s; }, add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) },
    addEventListener(t, f) { (L[t] = L[t] || []).push(f); }, fire(t) { (L[t] || []).forEach((f) => f({ target: this })); },
    querySelectorAll: () => [], appendChild() {}, focus() {}, blur() {}, scrollIntoView() {}, setAttribute() {} };
}
function gira(bordo, mut, pre) {
  let html = fs.readFileSync(path.join(ROOT, 'unete.html'), 'utf8').replace(/\r\n/g, '\n');
  for (const m of mut || []) { const h2 = html.split(m[0]).join(m[1]); if (h2 === html) throw new Error('mutante non applicato: ' + m[0].slice(0, 60)); html = h2; }
  const els = {};
  for (const m of html.matchAll(/<([a-zA-Z0-9]+)\b([^>]*?)\bid="([^"]+)"([^>]*)>/g)) { const e = mk(m[3]); ((m[2] + ' ' + m[4]).match(/class="([^"]*)"/) || ['', ''])[1].split(/\s+/).filter(Boolean).forEach((c) => e.classList.add(c)); els[m[3]] = e; }
  const $ = (id) => (els[id] = els[id] || mk(id));
  const chiamate = [], store = new Map(Object.entries(pre || {}));
  const fetchF = async (u, init) => {
    const body = init && init.body ? JSON.parse(init.body) : null;
    chiamate.push({ u: String(u), body });
    if (/\/salud$/.test(u)) return { status: 200, json: async () => ({ ok: true, flags: {} }) };
    const [st, j] = bordo(String(u), body);
    return { status: st, json: async () => j };
  };
  const ctx = { console: { log() {}, warn() {}, error() {} }, setTimeout, clearTimeout, AbortController, URLSearchParams, Promise, JSON, Date, Math, Array, Object, String, Number, Uint8Array, encodeURIComponent, decodeURIComponent, RegExp, Error, Set, Map,
    crypto: webcrypto, location: { search: '', href: 'https://sistema.pinsita.cl/unete.html', pathname: '/unete.html' }, fetch: fetchF,
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, x) => store.set(k, String(x)), removeItem: (k) => store.delete(k) },
    document: { getElementById: $, querySelector: () => mk('q'), querySelectorAll: () => [], createElement: () => mk('nuovo'), head: mk('head'), body: mk('body'), addEventListener() {} },
    navigator: { userAgent: 'smoke', clipboard: { writeText: async () => {} } } };
  ctx.window = Object.assign(ctx, { scrollTo() {}, addEventListener() {}, open() {}, matchMedia: () => ({ matches: false }) }); ctx.globalThis = ctx;
  const src = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
  vm.createContext(ctx); vm.runInContext(src, ctx);
  return { $, chiamate, store };
}
const aspetta = (ms) => new Promise((res) => setTimeout(res, ms));
const riempi = ($) => {
  $('fTel').value = '912345678'; $('fTel').fire('input');
  $('fNom').value = 'María José Pérez'; $('fNacD').value = '5'; $('fNacM').value = '3'; $('fNacA').value = '1990'; $('fNacA').fire('change'); $('fOk').checked = true;
};
/* quello che la persona vede: i tre testi, quale schermata, e se un link alla tarjeta è stato preparato */
const schermo = ($) => ({ tit: $('poTit').textContent, sub: $('poSub').textContent, neu: $('poNeu').textContent,
  post: !$('vPost').classList.contains('hide'), ok: !$('vOk').classList.contains('hide'), tarjeta: $('bTarjeta').href || '', okTit: $('okTit').textContent });
const uguali = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* (fonte) la riga neutra, dalla pagina r.114 */
const P = fs.readFileSync(PAGINA, 'utf8');
const mN = P.match(/la riga neutra: \*\*«(Si ya eres parte[^»]+)»\*\*/);
ok('(fonte) la riga neutra c è nella pagina (r.114)', !!mN, mN && mN[1]);
const NEUTRA = mN ? mN[1] : '?';

/* le risposte del bordo. NUOVO e GIÀ-SOCIO sono quelle vere di oggi (PG dopo l'incolla delle 17:28: la stessa forma, id m+12 hex).
   STRANO è un bordo che un giorno separasse il già-socio: esito diverso, campi in più, un id d'altra forma. La pagina deve restare cieca. */
const REG = {
  nuovo: { ok: true, esito: 'creado', id: 'm0a1b2c3d4e5f', nombre: 'María', estado: 'propuesto' },
  giaSocio: { ok: true, esito: 'creado', id: 'm9f8e7d6c5b4a', nombre: 'María', estado: 'propuesto' },
  strano: { ok: true, esito: 'alias', id: 'ALB-3856', nombre: 'María', estado: 'aceptado', alias: true, socio: true },
};
async function invio(resp, mut) {
  const g = gira((u) => (/\/miembro\/registro\//.test(u) ? [200, resp] : [200, { ok: true }]), mut);
  riempi(g.$); await g.$('bManda').onclick(); await aspetta(5);
  return schermo(g.$);
}
/* /member alla riapertura. NUOVO: propuesto non attivo ⇒ no_encontrado (member.js ③). GIÀ-SOCIO: id finto mai salvato ⇒ no_encontrado.
   STRANO-1: un campo in più che direbbe «alias». STRANO-2: ok:true ma per un ALTRO id (il socio vero dietro l'alias): mai la tarjeta. */
const MEM = {
  nuovo: (id) => ({ ok: false, error: 'no_encontrado', id }),
  giaSocio: (id) => ({ ok: false, error: 'no_encontrado', id }),
  strano1: (id) => ({ ok: false, error: 'no_encontrado', id, alias: true }),
  strano2: () => ({ ok: true, id: 'alb-3856', nombre: 'Alberto', familia: '', nivel: '', tokens: '' }),
};
async function riapri(id, memF, mut) {
  const g = gira((u) => (/\/member\//.test(u) ? [200, memF(decodeURIComponent((u.match(/[?&]id=([^&]*)/) || [])[1] || ''))] : [200, { ok: true }]), mut,
    { pinsita_member_BKS: id, pinsita_member_nombre_BKS: 'María' });
  await aspetta(10);
  return Object.assign(schermo(g.$), { lette: g.chiamate.filter((c) => /\/member\//.test(c.u)).length });
}

async function N(mut) {
  const a = await invio(REG.nuovo, mut), b = await invio(REG.giaSocio, mut), c = await invio(REG.strano, mut);
  const ra = await riapri(REG.nuovo.id, MEM.nuovo, mut), rb = await riapri(REG.giaSocio.id, MEM.giaSocio, mut);
  const rc = await riapri(REG.giaSocio.id, MEM.strano1, mut), rd = await riapri(REG.giaSocio.id, MEM.strano2, mut);
  const esiti = {
    N1_invio: a.neu === NEUTRA && a.post && !a.ok,
    N1_riapertura: ra.neu === NEUTRA && ra.post && !ra.ok && ra.lette === 1,
    N2_invio_identico: uguali(a, b) && uguali(a, c),
    N3_riapertura_identica: uguali(ra, rb) && uguali(ra, rc) && uguali(ra, rd),
    N3_nessuna_tarjeta: [ra, rb, rc, rd].every((s) => !s.ok && s.tarjeta === '' && s.okTit === ''),
  };
  return { ok: Object.values(esiti).every(Boolean), esiti, a, c, ra, rd };
}
const MUTANTI = [
  ['riga neutra solo all invio', [["$('poNeu').textContent = 'Si ya eres", "$('poNeu').textContent = !nueva ? '' : 'Si ya eres"]]],
  ['riga neutra con una parola diversa', [['sigue usando tu link de siempre', 'sigue usando tu enlace de siempre']]],
  ['riga neutra tolta', [["$('poNeu').textContent = 'Si ya eres parte de La Lista, sigue usando tu link de siempre o pídelo en el local.';", '']]],
  ['l invio SEPARA il già-socio (campo in più ⇒ tarjeta)', [["if (r && r.ok === true && r.id) {", "if (r && r.ok === true && r.alias) { ls(SK_ID, r.id); dentro(r.nombre); return; }\n  if (r && r.ok === true && r.id) {"]]],
  ['l invio SEPARA il già-socio (esito ⇒ testo della riapertura)', [['svuota(); postulado(r.nombre, true); return; }', "svuota(); postulado(r.nombre, r.esito === 'creado'); return; }"]]],
  ['la riapertura SEPARA il già-socio (campo in più ⇒ tarjeta)', [['if (j && j.ok === true && String(j.id', 'if (j && j.alias) dentro(j.nombre); else if (j && j.ok === true && String(j.id']]],
  ['la riapertura apre la tarjeta per un ALTRO id', [["if (j && j.ok === true && String(j.id || '').toLowerCase() === id.toLowerCase())", 'if (j && j.ok === true)']]],
];
let x; try { x = await N(null); } catch (e) { x = { ok: false, errore: e.message }; }
ok('N intatto', x.ok, x);
for (const [nome, mut] of MUTANTI) {
  let y; try { y = await N(mut); } catch (e) { y = { ok: null, errore: e.message }; }
  ok('mutante «' + nome + '» ucciso (e girava)', y.ok === false, y);
}
ok('ver: unete v0.3.4', /<span id="ver">unete v0\.3\.4 · 07dic · ramo<\/span>/.test(fs.readFileSync(path.join(ROOT, 'unete.html'), 'utf8')));
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
