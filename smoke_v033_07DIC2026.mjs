// [07-dic · PROGRAMMATRICE · #120] smoke dell'AUTRICE (non è il banco) per unete v0.3.3 · lista_enrolar v0.2.13. Fa girare lo SCRIPT INTERO della pagina
// su un DOM finto (gli elementi nascono al primo getElementById), col bordo finto, e per ogni prova un MUTANTE che la deve far diventare rossa:
//  T1 · unete, dopo l'invio: il testo delle 48 ore, ESATTO come la riga «VERTICE 19:53» della pagina del programma (letto da lì, {Nombre} = il nome);
//  T2 · lista_enrolar, `ruta_apagada` dopo un invio: niente vPronto, i dati restano, «Aún no está abierto, prueba en un minuto.», «Reintentar»
//       rimanda lo STESSO uid;
//  T3 · lista_enrolar, il bottone dice «Enviar postulación» (e «Enviando…» in volo); «Agregar a La Lista» non c'è più da nessuna parte.
// Uso: node smoke_v033_07DIC2026.mjs [radice] [pagina del programma]
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { webcrypto } from 'crypto';
const ROOT = process.argv[2] || '.';
const PAGINA = process.argv[3] || 'C:/Users/Admin/Desktop/ECOSISTEMA_MASTER_PC/ATALAYA/9_ORGANIZZAZIONE_ATALAYA/PROGRAMMI/120_CAMPAGNE_DI_DICEMBRE_E_LA_LISTA_APERTA_P.md';
let v = 0, r = 0;
const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, x === undefined ? '' : String(JSON.stringify(x)).slice(0, 500)); } };

function mk(id) {
  const cls = new Set(), L = {};
  return { id, value: '', checked: false, disabled: false, textContent: '', innerHTML: '', href: '', style: {}, options: [], onclick: null,
    classList: { toggle(c, on) { const s = on === undefined ? !cls.has(c) : !!on; if (s) cls.add(c); else cls.delete(c); return s; }, add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) },
    addEventListener(t, f) { (L[t] = L[t] || []).push(f); }, fire(t) { (L[t] || []).forEach((f) => f({ target: this })); },
    querySelectorAll: () => [], appendChild() {}, focus() {}, blur() {}, scrollIntoView() {}, setAttribute() {} };
}
function gira(file, bordo, mut, search) {
  let html = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
  if (mut) { const h2 = html.split(mut[0]).join(mut[1]); if (h2 === html) throw new Error('mutante non applicato: ' + mut[0]); html = h2; }
  const els = {};
  for (const m of html.matchAll(/<([a-zA-Z0-9]+)\b([^>]*?)\bid="([^"]+)"([^>]*)>/g)) { const e = mk(m[3]); ((m[2] + ' ' + m[4]).match(/class="([^"]*)"/) || ['', ''])[1].split(/\s+/).filter(Boolean).forEach((c) => e.classList.add(c)); els[m[3]] = e; }
  const $ = (id) => (els[id] = els[id] || mk(id));
  const chiamate = [], store = new Map();
  const fetchF = async (u, init) => {
    const body = init && init.body ? JSON.parse(init.body) : null;
    chiamate.push({ u: String(u), body, bottone: els.bManda ? els.bManda.textContent : '' });
    if (/\/salud$/.test(u)) return { status: 200, json: async () => ({ ok: true, flags: {} }) };
    const [st, j] = bordo(String(u), body);
    return { status: st, json: async () => j };
  };
  const ctx = { console: { log() {}, warn() {}, error() {} }, setTimeout, clearTimeout, AbortController, URLSearchParams, Promise, JSON, Date, Math, Array, Object, String, Number, Uint8Array, encodeURIComponent, decodeURIComponent, RegExp, Error, Set, Map,
    crypto: webcrypto, location: { search: search || '', href: 'https://sistema.pinsita.cl/' + file + (search || ''), pathname: '/' + file }, fetch: fetchF,
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, x) => store.set(k, String(x)), removeItem: (k) => store.delete(k) },
    document: { getElementById: $, querySelector: () => mk('q'), querySelectorAll: () => [], createElement: () => mk('nuovo'), head: mk('head'), body: mk('body'), addEventListener() {} },
    navigator: { userAgent: 'smoke', clipboard: { writeText: async () => {} } } };
  ctx.window = Object.assign(ctx, { scrollTo() {}, addEventListener() {}, open() {}, matchMedia: () => ({ matches: false }) }); ctx.globalThis = ctx;
  const src = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
  vm.createContext(ctx); vm.runInContext(src + '\n;globalThis.__ST = ST;', ctx);
  return { $, chiamate, ctx };
}
const aspetta = (ms) => new Promise((res) => setTimeout(res, ms));
const riempi = ($) => {
  $('fTel').value = '912345678'; $('fTel').fire('input');
  $('fNom').value = 'María José Pérez'; $('fNacD').value = '5'; $('fNacM').value = '3'; $('fNacA').value = '1990'; $('fNacA').fire('change'); $('fOk').checked = true;
};

/* T1 · il testo delle 48 ore, dalla pagina */
const P = fs.readFileSync(PAGINA, 'utf8');
const m48 = P.match(/VERTICE 19:53 · Alberto sceglie A, 48 ore:\*\* \*«([^»]+)»\*/);
ok('(fonte) la riga «VERTICE 19:53» c è nella pagina e ha il segnaposto {Nombre}', !!m48 && m48[1].includes('{Nombre}'), m48 && m48[1]);
const atteso = m48 ? m48[1].replace('{Nombre}', 'María') : '?';
async function T1(mut) {
  const g = gira('unete.html', (u) => [200, { ok: true, esito: 'creado', id: 'm0a1b2c3d4e5f', nombre: 'María', estado: 'propuesto' }], mut);
  riempi(g.$); await g.$('bManda').onclick(); await aspetta(5);
  const visto = g.$('poTit').textContent + ' ' + g.$('poSub').textContent;
  return { ok: visto === atteso && !g.$('vPost').classList.contains('hide'), visto };
}
/* T2 · ruta_apagada dopo un invio */
async function T2(mut) {
  let giro = 0;
  const g = gira('lista_enrolar.html', (u) => (/\/miembro\/BKS$/.test(u) ? (++giro === 1 ? [404, { ok: false, error: 'ruta_apagada' }] : [200, { ok: true, esito: 'creado', id: 'm0a1b2c3d4e5f', nombre: 'María', estado: 'propuesto' }]) : [200, { ok: true }]), mut);
  const $ = g.$;
  $('bModo').onclick(); $('ePin').value = '1234'; await $('bEntra').onclick();
  riempi($); await $('bManda').onclick(); await aspetta(5);
  const dopo1 = { pronto: !$('vPronto').classList.contains('hide'), form: !$('vForm').classList.contains('hide'), err: $('fErr').textContent, reint: !$('bReint').classList.contains('hide'), nom: $('fNom').value, tel: $('fTel').value };
  const uid1 = (g.chiamate.find((c) => /\/miembro\/BKS$/.test(c.u)) || {}).body;
  await $('bReint').onclick(); await aspetta(5);
  const invii = g.chiamate.filter((c) => /\/miembro\/BKS$/.test(c.u));
  const esito = dopo1.pronto === false && dopo1.form === true && dopo1.err === 'Aún no está abierto, prueba en un minuto.' && dopo1.reint === true && dopo1.nom === 'María José Pérez' && dopo1.tel === '912345678'
    && invii.length === 2 && uid1 && invii[1].body.uid === uid1.uid && $('okTit').textContent === 'Queda en espera de aprobación';
  return { ok: !!esito, dopo1, uid: invii.map((c) => c.body && c.body.uid) };
}
/* T3 · «Enviar postulación» */
async function T3(mut) {
  const g = gira('lista_enrolar.html', (u) => (/\/miembro\/BKS$/.test(u) ? [503, { ok: false, error: 'pg_no_responde' }] : [200, { ok: true }]), mut);
  const $ = g.$;
  $('bModo').onclick(); $('ePin').value = '1234'; await $('bEntra').onclick();
  /* il DOM finto non legge il testo dei tag: l'etichetta d'apertura si legge dall'HTML (mutato se c'è un mutante) */
  const htmlT = fs.readFileSync(path.join(ROOT, 'lista_enrolar.html'), 'utf8').replace(/\r\n/g, '\n');
  const prima = ((mut ? htmlT.split(mut[0]).join(mut[1]) : htmlT).match(/id="bManda">([^<]*)<\/button>/) || [])[1];
  riempi($); await $('bManda').onclick(); await aspetta(5);
  const inVolo = (g.chiamate.find((c) => /\/miembro\/BKS$/.test(c.u)) || {}).bottone;
  const esito = prima === 'Enviar postulación' && inVolo === 'Enviando…' && $('bManda').textContent === 'Enviar postulación' && $('fErr').textContent === 'Sin conexión. Los datos siguen aquí: toca «Enviar postulación» otra vez.';
  return { ok: esito, prima, inVolo, dopo: $('bManda').textContent, err: $('fErr').textContent };
}
const MUTANTI = {
  T1: ['Revisamos cada postulación en las próximas 48 horas. ', 'Revisamos cada postulación en las próximas 24 horas. '],
  T2: ["if (e === 'ruta_apagada') { $('fErr').textContent = MSG.aun_no_abierto; $('bReint').classList.remove('hide'); return; }", "if (e === 'ruta_apagada') { mostra('vPronto'); return; }"],
  T3: ["$('bManda').textContent = 'Enviar postulación';\n  if (r && r.ok", "$('bManda').textContent = 'Agregar a La Lista';\n  if (r && r.ok"],
};
const MUTANTI_BIS = { T2: ["if (e === 'ruta_apagada') { $('fErr').textContent", "if (e === 'ruta_apagada') { ST.uid = nuovoUid(); $('fErr').textContent"] };
for (const [n, fn] of Object.entries({ T1, T2, T3 })) {
  let x; try { x = await fn(null); } catch (e) { x = { ok: false, errore: e.message }; }
  ok(n + ' intatto', x.ok, x);
  for (const mut of [MUTANTI[n], MUTANTI_BIS[n]].filter(Boolean)) {
    let y; try { y = await fn(mut); } catch (e) { y = { ok: null, errore: e.message }; }
    ok(n + ' · mutante «' + mut[1].slice(0, 60) + '» ucciso (e girava)', y.ok === false, y);
  }
}
/* T4 · postulaciones v0.1.2 (VERTICE 20:12): «Tu PIN», nessun «Jefe de Local»/«JL» nel testo che si legge, campo e cifre al centro */
function T4(mut) {
  let h = fs.readFileSync(path.join(ROOT, 'postulaciones.html'), 'utf8').replace(/\r\n/g, '\n');
  if (mut) { const h2 = h.split(mut[0]).join(mut[1]); if (h2 === h) return { ok: null, errore: 'mutante non applicato' }; h = h2; }
  const css = (h.match(/<style>([\s\S]*?)<\/style>/) || ['', ''])[1];
  const leggibile = h.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[\s;{}])\/\/[^\n]*/g, '$1');
  const esito = /<label class="lbl" for="ePin">Tu PIN<\/label>/.test(h) && /class="f pinbox"/.test(h) && !/jefe de local|\bJL\b/i.test(leggibile)
    && /#ePin\{[^}]*text-align:center/.test(css) && /\.pinbox\{[^}]*margin-left:auto;margin-right:auto/.test(css) && /postulaciones v0\.1\.2 · 07dic · ramo/.test(h);
  return { ok: esito };
}
for (const [mut, nome] of [[null, 'T4 intatto'], [['for="ePin">Tu PIN</label>', 'for="ePin">PIN de Jefe de Local</label>'], 'T4 · mutante «PIN de Jefe de Local» ucciso'], [['#ePin{text-align:center;', '#ePin{'], 'T4 · mutante «cifre non centrate» ucciso']]) {
  const x = T4(mut); ok(nome, mut ? x.ok === false : x.ok === true, x);
}
const E = fs.readFileSync(path.join(ROOT, 'lista_enrolar.html'), 'utf8');
ok('T3 · «Agregar a La Lista» e «Guardando» non ci sono più in lista_enrolar', !/Agregar a La Lista|Guardando/.test(E));
ok('T2 · in lista_enrolar nessun cammino porta più a vPronto (la sezione resta, muta)', !/mostra\('vPronto'\)/.test(E));
ok('ver: unete v0.3.3 · lista_enrolar v0.2.13', /unete v0\.3\.3 · 07dic · ramo/.test(fs.readFileSync(path.join(ROOT, 'unete.html'), 'utf8')) && /lista_enrolar v0\.2\.13 · 07dic · ramo/.test(E));
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
