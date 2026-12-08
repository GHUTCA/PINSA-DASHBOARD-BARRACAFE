// [07-dic · PROGRAMMATRICE · #120] smoke dell'AUTRICE (non è il banco) per postulaciones v0.1.3: dopo «Aceptar» la riga mostra QR · link ·
// «Copiar» · WhatsApp (VERTICE 21:05; contratto del bordo `983056a`, blocco «LISTA · il link dopo Aceptar · bordo · 21:18»).
// Fa girare lo SCRIPT INTERO della pagina (con shared/qr_pinsita.js vero) su un DOM finto, col bordo finto. Le prove:
//  A1 aceptado con wa: QR (svg vero del link), link, «Copiar» copia il link, WhatsApp apre `wa` così com'è
//  A2 aceptado SENZA wa: QR, link, «Copiar», nessun bottone WhatsApp
//  A3 rechazado, anche se il bordo per errore mandasse link/wa: nessun blocco, nessun link nella pagina (il toast di sempre)
//  A4 risposta persa: 3 tentativi 503, la riga torna; il nuovo tocco riusa lo STESSO uid, arriva `uguale` col link ⇒ il blocco
//  A5 `uguale` senza link · aceptado senza link (bordo di prima) · un link d'altra forma ⇒ il toast di sempre, nessun blocco
//  A6 privacy: il link non va mai in localStorage né in console; «Listo» toglie il blocco; «Salir» lo cancella
// Uso: node smoke_postulaciones_v013_07DIC2026.mjs [radice]
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { webcrypto } from 'crypto';
const ROOT = process.argv[2] || '.';
let v = 0, r = 0;
const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, x === undefined ? '' : String(JSON.stringify(x)).slice(0, 600)); } };

function mk(id) {
  const cls = new Set(), L = {};
  return { id, value: '', checked: false, disabled: false, textContent: '', innerHTML: '', href: '', style: {}, L,
    classList: { toggle(c, on) { const s = on === undefined ? !cls.has(c) : !!on; if (s) cls.add(c); else cls.delete(c); return s; }, add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) },
    addEventListener(t, f) { (L[t] = L[t] || []).push(f); }, querySelectorAll: () => [], appendChild() {}, focus() {}, setAttribute() {} };
}
const QR_SRC = fs.readFileSync(path.join(ROOT, 'shared/qr_pinsita.js'), 'utf8');
function gira(bordo, mut) {
  let html = fs.readFileSync(path.join(ROOT, 'postulaciones.html'), 'utf8').replace(/\r\n/g, '\n');
  for (const m of mut || []) { const h2 = html.split(m[0]).join(m[1]); if (h2 === html) throw new Error('mutante non applicato: ' + m[0].slice(0, 70)); html = h2; }
  const els = {};
  for (const m of html.matchAll(/<([a-zA-Z0-9]+)\b([^>]*?)\bid="([^"]+)"([^>]*)>/g)) { const e = mk(m[3]); ((m[2] + ' ' + m[4]).match(/class="([^"]*)"/) || ['', ''])[1].split(/\s+/).filter(Boolean).forEach((c) => e.classList.add(c)); els[m[3]] = e; }
  const $ = (id) => (els[id] = els[id] || mk(id));
  const traccia = { chiamate: [], ls: [], console: [], aperti: [], copiati: [] };
  const fetchF = async (u, init) => {
    const body = init && init.body ? JSON.parse(init.body) : null;
    traccia.chiamate.push(body);
    const [st, j] = bordo(body);
    return { status: st, json: async () => j };
  };
  const cons = {}; for (const k of ['log', 'warn', 'error', 'info', 'debug']) cons[k] = (...a) => traccia.console.push(a.map(String).join(' '));
  const ctx = { console: cons, setTimeout: (f) => setTimeout(f, 0), clearTimeout, AbortController, URLSearchParams, Promise, JSON, Date, Math, Array, Object, String, Number, Uint8Array, encodeURIComponent, decodeURIComponent, RegExp, Error, Set, Map, isNaN,
    crypto: webcrypto, location: { search: '', href: 'https://sistema.pinsita.cl/postulaciones.html', pathname: '/postulaciones.html' }, fetch: fetchF,
    localStorage: { getItem: () => null, setItem: (k, x) => traccia.ls.push([k, x]), removeItem() {} },
    sessionStorage: { getItem: () => null, setItem: (k, x) => traccia.ls.push([k, x]), removeItem() {} },
    document: { getElementById: $, querySelector: () => mk('q'), querySelectorAll: () => [], createElement: () => mk('nuovo'), head: mk('head'), body: mk('body'), addEventListener() {} },
    navigator: { userAgent: 'smoke', clipboard: { writeText: async (t) => { traccia.copiati.push(t); } } } };
  ctx.window = Object.assign(ctx, { scrollTo() {}, addEventListener() {}, open: (u, t, f) => traccia.aperti.push([u, t, f]), matchMedia: () => ({ matches: false }) }); ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(QR_SRC + '\n;globalThis.qrcode = qrcode;', ctx);
  const src = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
  vm.runInContext(src + '\n;globalThis.__ST = ST; globalThis.__decide = decide;', ctx);
  /* un clic nella lista: il listener delegato riceve un bersaglio con closest() */
  const clic = (idCard, attr, val) => {
    const card = { getAttribute: (a) => (a === 'data-id' ? idCard : null) };
    const btn = { getAttribute: (a) => (a === attr ? val : null), closest: (s) => (s === '.card' ? card : null) };
    const target = { closest: (s) => (s === 'button[' + attr + ']' ? btn : null) };
    ($('lFilas').L.click || []).forEach((f) => f({ target }));
  };
  return { $, ctx, traccia, clic };
}
const aspetta = (ms) => new Promise((res) => setTimeout(res, ms));
const LINK = (id) => 'https://menu.pinsita.cl/menu.html?l=BKS&member=' + id;
const TARJ = (id) => 'https://sistema.pinsita.cl/mi_tarjeta.html?loc=bks&member=' + id;
const WA = (id) => 'https://wa.me/56911111111?text=' + encodeURIComponent('¡Bienvenido a La Lista de Backstage! Con este link ves la carta con tu precio: ' + LINK(id) + '\nY esta es tu tarjeta, para mostrarla en la puerta: ' + TARJ(id));
const FILE = [{ id: 'mp0000000001', nombre: 'Camila Rojas', edad: 27, creado_en: '2026-12-07T20:00:00Z', via: 'auto', celular_fin: '412', estado: 'propuesto' },
  { id: 'mp0000000002', nombre: 'Diego Fuentes', edad: 34, creado_en: '2026-12-07T19:00:00Z', via: 'host', celular_fin: '087', estado: 'propuesto' }];
/* il bordo finto: `decide(b)` dà la risposta della decisione; la lista è sempre FILE */
const bordoCon = (decide) => (b) => (b.op === 'lista' ? [200, { ok: true, postulaciones: FILE }] : decide(b));
async function entra(g) { g.$('ePin').value = '1234'; g.$('bEntra').onclick(); await aspetta(5); }
const hecha = (g, id) => g.ctx.__ST.filas.find((f) => f.hecha && f.id === id);
const HTML = (g) => g.$('lFilas').innerHTML;

async function A1(mut) {
  const id = FILE[0].id;
  const g = gira(bordoCon((b) => [200, { ok: true, esito: 'aceptado', id, link: LINK(id), tarjeta: TARJ(id), wa: WA(id) }]), mut);
  await entra(g); await g.ctx.__decide(id, 'aceptado'); await aspetta(20);
  const h = HTML(g);
  g.clic(id, 'data-h', 'copiar'); await aspetta(5);
  g.clic(id, 'data-h', 'wa'); await aspetta(5);
  const qrOk = /<div class="qr"><svg[\s\S]*?<\/svg><\/div>/.test(h);
  const esito = !!hecha(g, id) && qrOk && h.includes('<div class="link">' + LINK(id).replace(/&/g, '&amp;') + '</div>') && h.includes('data-h="copiar"') && h.includes('data-h="wa"')
    && g.traccia.copiati.length === 1 && g.traccia.copiati[0] === LINK(id) && g.traccia.aperti.length === 1 && g.traccia.aperti[0][0] === WA(id) && g.traccia.aperti[0][2] === 'noopener'
    && h.includes('Diego Fuentes') && g.$('lCuenta').textContent === '1 postulación por decidir';
  return { ok: esito, qrOk, copiati: g.traccia.copiati, aperti: g.traccia.aperti.length, conta: g.$('lCuenta').textContent };
}
async function A2(mut) {
  const id = FILE[0].id;
  const g = gira(bordoCon((b) => [200, { ok: true, esito: 'aceptado', id, link: LINK(id), tarjeta: TARJ(id) }]), mut);
  await entra(g); await g.ctx.__decide(id, 'aceptado'); await aspetta(20);
  const h = HTML(g); g.clic(id, 'data-h', 'wa'); await aspetta(5);
  const esito = !!hecha(g, id) && /<div class="qr"><svg/.test(h) && h.includes('data-h="copiar"') && !h.includes('data-h="wa"') && !/WhatsApp/.test(h) && g.traccia.aperti.length === 0;
  return { ok: esito, wa: h.includes('data-h="wa"'), aperti: g.traccia.aperti.length };
}
async function A3(mut) {
  const id = FILE[0].id;
  const g = gira(bordoCon((b) => [200, { ok: true, esito: 'rechazado', id, link: LINK(id), tarjeta: TARJ(id), wa: WA(id) }]), mut);
  await entra(g); await g.ctx.__decide(id, 'rechazado'); await aspetta(20);
  const h = HTML(g);
  const esito = !hecha(g, id) && !h.includes('menu.pinsita.cl') && !h.includes('class="qr"') && !h.includes('data-h=') && g.$('toast').textContent === 'Rechazada: Camila Rojas';
  /* e un «sí» toccato ma un esito `rechazado` dal bordo: nemmeno lì */
  const g2 = gira(bordoCon((b) => [200, { ok: true, esito: 'rechazado', id, link: LINK(id), wa: WA(id) }]), mut);
  await entra(g2); await g2.ctx.__decide(id, 'aceptado'); await aspetta(20);
  const esito2 = !hecha(g2, id) && !HTML(g2).includes('menu.pinsita.cl');
  return { ok: esito && esito2, esito, esito2, toast: g.$('toast').textContent };
}
async function A4(mut) {
  const id = FILE[0].id; let n = 0;
  const g = gira(bordoCon((b) => (++n <= 3 ? [503, { ok: false, error: 'pg_no_responde' }] : [200, { ok: true, esito: 'uguale', id, link: LINK(id), tarjeta: TARJ(id), wa: WA(id) }])), mut);
  await entra(g); await g.ctx.__decide(id, 'aceptado'); await aspetta(20);
  const tornata = g.ctx.__ST.filas.find((f) => f.id === id && !f.hecha);
  const dopo3 = { tornata: !!tornata, err: tornata && tornata.err };
  await g.ctx.__decide(id, 'aceptado'); await aspetta(20);
  const uids = g.traccia.chiamate.filter((c) => c && c.op === 'decide').map((c) => c.uid);
  const esito = dopo3.tornata && dopo3.err === 'El sistema no respondió. Toca otra vez.' && uids.length === 4 && new Set(uids).size === 1 && !!hecha(g, id) && /<div class="qr"><svg/.test(HTML(g));
  return { ok: esito, dopo3, uids: uids.length, diversi: new Set(uids).size };
}
async function A5(mut) {
  const id = FILE[0].id; const casi = [
    { ok: true, esito: 'uguale', id },
    { ok: true, esito: 'aceptado', id },
    { ok: true, esito: 'aceptado', id, link: 'javascript:alert(1)', wa: 'javascript:alert(2)' },
    { ok: true, esito: 'aceptado', id, link: 'https://altro.example/menu.html?l=BKS&member=' + id },
  ];
  const visti = [];
  for (const c of casi) {
    const g = gira(bordoCon(() => [200, c]), mut);
    await entra(g); await g.ctx.__decide(id, 'aceptado'); await aspetta(20);
    visti.push(!hecha(g, id) && !HTML(g).includes('data-h=') && g.$('toast').textContent === 'Aceptada: Camila Rojas');
  }
  return { ok: visti.every(Boolean), visti };
}
async function A6(mut) {
  const id = FILE[0].id;
  const g = gira(bordoCon((b) => [200, { ok: true, esito: 'aceptado', id, link: LINK(id), tarjeta: TARJ(id), wa: WA(id) }]), mut);
  await entra(g); await g.ctx.__decide(id, 'aceptado'); await aspetta(20);
  g.clic(id, 'data-h', 'copiar'); await aspetta(5);
  const nessunLs = g.traccia.ls.length === 0;
  const nessunaConsole = !g.traccia.console.some((t) => /member=|menu\.pinsita|wa\.me/.test(t));
  g.clic(id, 'data-h', 'listo'); await aspetta(5);
  const tolto = !hecha(g, id) && !HTML(g).includes('menu.pinsita.cl');
  const g2 = gira(bordoCon((b) => [200, { ok: true, esito: 'aceptado', id, link: LINK(id), tarjeta: TARJ(id) }]), mut);
  await entra(g2); await g2.ctx.__decide(id, 'aceptado'); await aspetta(20);
  g2.$('bSalir').onclick(); await aspetta(5);
  const salir = !g2.ctx.__ST.filas.length && !g2.$('lFilas').innerHTML.includes('menu.pinsita.cl');
  return { ok: nessunLs && nessunaConsole && tolto && salir, nessunLs, nessunaConsole, tolto, salir, ls: g.traccia.ls, console: g.traccia.console };
}
const PROVE = { A1, A2, A3, A4, A5, A6 };
const MUTANTI = [
  ['A1', 'QR assente', [['pinta(); dibujaQr(hecha);', 'pinta();']]],
  ['A1', '«Copiar» copia la tarjeta', [['navigator.clipboard.writeText(f.link)', 'navigator.clipboard.writeText(f.tarjeta)']]],
  ['A2', 'WhatsApp mostrato senza wa', [["(f.wa ? '<button class=\"vb filo\" data-h=\"wa\">Mandárselo por WhatsApp</button>' : '')", "'<button class=\"vb filo\" data-h=\"wa\">Mandárselo por WhatsApp</button>'"]]],
  ['A3', 'link mostrato su rechazado', [["if (decision === 'aceptado' && (r.esito === 'aceptado' || r.esito === 'uguale') && LINK_OK.test(link))", 'if (LINK_OK.test(link))']]],
  ['A4', 'il ritento con `uguale` non mostra il blocco', [[" || r.esito === 'uguale') && LINK_OK", ') && LINK_OK']]],
  ['A4', 'il nuovo tocco conia un uid nuovo', [["const uid = fila.uid && fila.uidDec === decision ? fila.uid : nuovoUid();", 'const uid = nuovoUid();']]],
  ['A5', 'link senza controllo di forma', [["LINK_OK.test(link)) {", 'link) {']]],
  ['A6', 'il link in localStorage', [['ST.filas.splice(Math.min(i, ST.filas.length), 0, hecha);', "try { localStorage.setItem('ult_link', link); } catch (e) {} ST.filas.splice(Math.min(i, ST.filas.length), 0, hecha);"]]],
  ['A6', 'il link in console', [['pinta(); dibujaQr(hecha);', "console.log('[postulaciones] link', link); pinta(); dibujaQr(hecha);"]]],
];
for (const [n, fn] of Object.entries(PROVE)) {
  let x; try { x = await fn(null); } catch (e) { x = { ok: false, errore: e.message }; }
  ok(n + ' intatto', x.ok, x);
}
for (const [n, nome, mut] of MUTANTI) {
  let y; try { y = await PROVE[n](mut); } catch (e) { y = { ok: null, errore: e.message }; }
  ok(n + ' · mutante «' + nome + '» ucciso (e girava)', y.ok === false, y);
}
const H = fs.readFileSync(path.join(ROOT, 'postulaciones.html'), 'utf8');
ok('ver: postulaciones v0.1.3', /<span id="ver">postulaciones v0\.1\.3 · 07dic · ramo<\/span>/.test(H));
ok('il QR usa la libreria di lista_enrolar', /s\.src = 'shared\/qr_pinsita\.js'/.test(H) && /lista_enrolar|shared/.test(H));
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
