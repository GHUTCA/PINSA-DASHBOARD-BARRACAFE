// banco_ale_html_2088d45_09DIC2026.mjs · #123 P3 · PROGRAMMATRICE (banco), seconda testa · mer 09-dic-2026 · GIRO 2
// Oggetto: ale.html v0.1.1 al commit 2088d45 (cura del rosso del giro 1 su 2a151ea). Batteria del giro 1 intera + i casi del delta
// 2a151ea..2088d45 (chiave demo separata · guardata solo su guasto di rete/bordo · errore escapato una volta · barra disattivata) + mutanti del delta.
// Ramo prog123-ale-html. Il banco NON ricopia il codice: lo estrae con `git show` e lo fa girare
// in un DOM VERO (Chrome headless via CDP), con un bordo FINTO locale. Nessuna chiamata al bordo vivo: --host-resolver-rules manda ogni
// nome che non sia 127.0.0.1 a NOTFOUND, e il finto pinsita_auth.js riscrive BORDE → origin/borde (registrando ogni chiamata).
// La firma è la stringa finta 'FIRMA_FINTA_DEL_BANCO', non un segreto.
// L'elenco degli id veri si legge da src/luz.js del bordo VIVO (5d87ac7b, P2 spedito), worktree pinsita-borde-wt-prog123.
// Uso:  node banco_ale_html_2a151ea_09DIC2026.mjs                → codice intatto (git show 2a151ea:ale.html)
//       node banco_ale_html_2a151ea_09DIC2026.mjs --src=<file>   → un'altra copia (un mutante)
//       node banco_ale_html_2a151ea_09DIC2026.mjs --mutanti      → intatto + mutanti su copie nello scratch
// Exit: 0 verde · 1 rosso · 2 non ha potuto guardare.
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

const SHA = '2088d45';
const WT = 'C:/Users/Admin/Desktop/ECOSISTEMA_MASTER_PC/_REPOS/PINSA-wt-123';
const BORDE_WT = 'C:/Users/Admin/Desktop/ECOSISTEMA_MASTER_PC/_REPOS/pinsita-borde-wt-prog123';
const BORDE_SHA = '5d87ac7b';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BORDE_VIVO = 'https://pinsita-borde.alberto-agostini.workers.dev';
const SCR = fs.mkdtempSync(path.join(os.tmpdir(), 'banco_ale_'));

const argSrc = (process.argv.find((a) => a.startsWith('--src=')) || '').slice(6);
const MUT = process.argv.includes('--mutanti');

function muori(msg) { console.error('NON HO POTUTO GUARDARE: ' + msg); process.exit(2); }

// ── le fonti ──
let INTATTO;
try { INTATTO = execFileSync('git', ['-C', WT, 'show', SHA + ':ale.html'], { encoding: 'utf8', maxBuffer: 1 << 24 }); } catch (e) { muori('git show ' + SHA); }
let LUZ_IDS;
try {
  const luzSrc = execFileSync('git', ['-C', BORDE_WT, 'show', BORDE_SHA + ':src/luz.js'], { encoding: 'utf8' });
  const mod = await import('data:text/javascript;base64,' + Buffer.from(luzSrc).toString('base64'));
  LUZ_IDS = Object.keys(mod.LUZ_PREGUNTAS);
  if (LUZ_IDS.length < 20) muori('LUZ_PREGUNTAS troppo corto');
} catch (e) { muori('luz.js ' + e.message); }

// ── il bordo finto e il server della pagina ──
let PAGINA = INTATTO;
let CASO = null;          // { ses, firma, borde(q) → {status, body, delay, hang, destroy} }
let CHIAMATE = [];        // ciò che il server ha visto su /borde
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/ale.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(PAGINA); }
  if (u.pathname === '/blank.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<!doctype html><title>b</title>'); }
  if (u.pathname === '/shared/pinsita_auth.js') {
    const c = CASO || {};
    const js = `(function(){
      var SES = ${JSON.stringify(c.ses === undefined ? { user: 'banco', role: 'GG', local: '*' } : c.ses)};
      var FIRMA = ${JSON.stringify(c.firma === undefined ? 'FIRMA_FINTA_DEL_BANCO' : c.firma)};
      window.__calls = []; window.__init = 0;
      window.PinsitaAuth = { sesion: function(){ return SES; }, firma: function(){ return FIRMA; }, init: function(){ window.__init++; } };
      var F = window.fetch.bind(window);
      window.fetch = function(url, opt){
        window.__calls.push(String(url));
        var s = String(url);
        if (s.indexOf(${JSON.stringify(BORDE_VIVO)}) === 0) s = location.origin + '/borde' + s.slice(${BORDE_VIVO.length});
        else if (s.indexOf(location.origin) !== 0) return Promise.reject(new TypeError('banco: rete esterna bloccata'));
        return F(s, opt);
      };
    })();`;
    res.writeHead(200, { 'content-type': 'application/javascript' }); return res.end(js);
  }
  if (u.pathname.startsWith('/borde/')) {
    CHIAMATE.push({ path: u.pathname.slice(6), loc: u.searchParams.get('loc'), q: u.searchParams.get('q'), firma: req.headers['x-firma'] || '' });
    const r = (CASO && CASO.borde) ? CASO.borde(u.searchParams.get('q')) : { status: 500, body: { ok: false, error: 'banco_sin_caso' } };
    if (r.destroy) { req.socket.destroy(); return; }
    if (r.hang) { const t = setTimeout(() => { try { req.socket.destroy(); } catch (e) {} }, 30000); req.on('close', () => clearTimeout(t)); return; }
    setTimeout(() => { res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(JSON.stringify(r.body)); }, r.delay || 5);
    return;
  }
  res.writeHead(404); res.end('');
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const ORIG = 'http://127.0.0.1:' + srv.address().port;

// ── Chrome headless + CDP ──
if (!fs.existsSync(CHROME)) muori('chrome assente');
const UDD = path.join(SCR, 'udd');
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + UDD, '--no-first-run', '--no-default-browser-check',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
let port = 0;
for (let i = 0; i < 100 && !port; i++) { await new Promise((r) => setTimeout(r, 100)); try { port = Number(fs.readFileSync(path.join(UDD, 'DevToolsActivePort'), 'utf8').split('\n')[0]); } catch (e) {} }
if (!port) { chrome.kill(); muori('chrome non ha aperto la porta CDP'); }
const lista = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const pagina = lista.find((t) => t.type === 'page');
const ws = new WebSocket(pagina.webSocketDebuggerUrl);
await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
let idc = 0; const attese = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && attese.has(d.id)) { attese.get(d.id)(d); attese.delete(d.id); } };
const cdp = (method, params = {}) => new Promise((ok) => { const id = ++idc; attese.set(id, ok); ws.send(JSON.stringify({ id, method, params })); });
async function ev(expr) {
  const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result && r.result.exceptionDetails) throw new Error('eval: ' + (r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description || r.result.exceptionDetails.text));
  return r.result && r.result.result ? r.result.result.value : undefined;
}
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
async function vai(url) {
  await cdp('Page.navigate', { url });
  for (let i = 0; i < 100; i++) { await dorme(50); try { if (await ev('document.readyState') === 'complete' && await ev('location.href') === url) return; } catch (e) {} }
  throw new Error('navigazione ' + url);
}
async function attendi(expr, ms = 4000) { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(expr)) return true; await dorme(50); } return false; }

// prepara: storage pulito (+ preset), caso, pagina
async function apri(caso, { query = '', preset = null, pulisci = true } = {}) {
  CASO = caso; CHIAMATE = [];
  await vai(ORIG + '/blank.html');
  if (pulisci) await ev('localStorage.clear()');
  if (preset) await ev(`(function(){ var p = ${JSON.stringify(preset)}; for (var k in p) localStorage.setItem('ale_luz_v1:BKS:' + k, JSON.stringify({ res: p[k].res, t: Date.now() - p[k].min * 60000 })); })()`);
  await vai(ORIG + '/ale.html' + query);
}
const ultima = `(function(){ var b = document.querySelectorAll('#chat .luz'); b = b[b.length - 1]; return b ? { txt: b.innerText, html: b.innerHTML, t: (b.querySelector('.t')||{}).textContent, sello: (b.querySelector('.sello')||{}).textContent, edad: (b.querySelector('.edad')||{}).textContent || '', viejo: !!b.querySelector('.edad.viejo') } : null; })()`;
const tocca = (id) => `document.querySelector('[data-id="${id}"]').click()`;

// ── le affermazioni ──
const OK200 = (pregunta, extra) => ({ status: 200, body: Object.assign({ ok: true, local: 'BKS', pregunta, n_luz: 1, fuente: null, datos_al: null, motivo: null, falta: null, valor: null, leido_ts: Date.now() }, extra) });
const ERR = (status, code) => ({ status, body: { ok: false, error: code } });
const XSS = '<img src=x onerror="window.__pwn=1">';

async function batteria() {
  const esiti = [];
  const prova = (id, nome, cond, det = '') => { esiti.push({ id, nome, ok: !!cond, det }); };
  const caso = async (id, nome, fn) => { try { await fn(); } catch (e) { esiti.push({ id, nome: nome + ' (eccezione)', ok: false, det: e.message }); } };

  // (1) nessuna cifra fuori dal texto · escape
  await caso('1', 'verificado: si vede texto, mai valor', async () => {
    const texto = 'Ayer (08-12) vendimos $1.111.111 en 7 pagos, más $22.222 de propina.';
    await apri({ borde: () => OK200('venta_ayer', { estado: 'verificado', texto, fuente: 'pagos_vigentes', datos_al: '2026-12-09T20:15:00-03:00', valor: { venta: 98765432, pagos: 4321, propina: 55555 } }) });
    await ev(tocca('venta_ayer')); await attendi(`document.querySelector('#chat .luz .t')`);
    const u = await ev(ultima);
    prova('1', '.t == texto del bordo', u && u.t === texto, u && u.t);
    prova('1', 'nessuna cifra di valor nella bolla', u && !/98765432|98\.765\.432|4321|4\.321|55555|55\.555/.test(u.txt), u && u.txt);
    const fuoriT = u ? (u.sello + ' ' + u.t).match(/\d[\d.]*/g) || [] : ['x'];
    prova('1', 'ogni numero di sello+texto è nel texto', fuoriT.every((n) => texto.includes(n)), fuoriT.join(','));
  });
  await caso('1', 'verificado senza texto ma con valor: nessuna cifra', async () => {
    await apri({ borde: () => OK200('venta_ayer', { estado: 'verificado', valor: { venta: 777777 } }) });
    await ev(tocca('venta_ayer')); await attendi(`document.querySelector('#chat .luz .sello')`);
    const u = await ev(ultima);
    prova('1', 'texto assente ⇒ niente 777777', u && !/777\.?777/.test(u.txt), u && u.txt);
  });
  await caso('1', 'escape di texto, fuente, motivo', async () => {
    await apri({ borde: () => OK200('efectivo_caja', { estado: 'por_confirmar', texto: 'T' + XSS, fuente: 'F' + XSS, motivo: 'M' + XSS }) });
    await ev(tocca('efectivo_caja')); await attendi(`document.querySelector('#chat .luz .t')`); await dorme(300);
    const u = await ev(ultima);
    prova('1', 'nessun <img> nella chat', await ev(`document.querySelectorAll('#chat img').length`) === 0);
    prova('1', 'onerror non eseguito', await ev(`window.__pwn === undefined`));
    prova('1', 'texto letterale', u && u.t === 'T' + XSS, u && u.t);
    prova('1', 'fuente letterale', u && u.txt.includes('Fuente: F' + XSS), u && u.txt);
    prova('1', 'motivo letterale nel sello', u && u.sello === 'Por confirmar: M' + XSS, u && u.sello);
  });
  await caso('1b', 'demo non sporca la memoria vera', async () => {
    await apri({}, { query: '?demo=1' });
    await ev(tocca('venta_ayer')); await dorme(300);
    await apri({ borde: () => ({ destroy: true }) }, { pulisci: false });
    await ev(tocca('venta_ayer')); await attendi(`/no pude|No pude/.test(document.getElementById('chat').innerText)`);
    const u = await ev(ultima);
    prova('1b', 'dopo una visita ?demo=1, il vero non mostra la cifra d\'esempio', u && !/1\.234\.567/.test(u.txt), u && u.txt.replace(/\n/g, ' | '));
  });

  await caso('1b', 'demo non legge né tocca la memoria vera', async () => {
    const vera = { res: { ok: true, pregunta: 'venta_ayer', estado: 'verificado', texto: 'VERA $9.999' }, min: 20 };
    await apri({}, { query: '?demo=1', preset: { venta_ayer: vera } });
    const tile = await ev(`document.querySelector('[data-id="venta_ayer"] small').textContent`);
    prova('1b', 'in demo la tessera non dice «leída» della memoria vera', !/leída/.test(tile), tile);
    await ev(tocca('venta_ayer')); await dorme(300);
    const u = await ev(ultima);
    prova('1b', 'in demo la bolla non mostra la risposta vera guardata', u && !/VERA|9\.999/.test(u.txt), u && u.txt);
    const k = await ev(`({ vera: JSON.parse(localStorage.getItem('ale_luz_v1:BKS:venta_ayer')).res.texto, demo: Object.keys(localStorage).filter(x => x.indexOf('ale_luz_v1:') !== 0).length })`);
    prova('1b', 'la chiave vera resta intatta dopo la demo', k.vera === 'VERA $9.999', JSON.stringify(k));
  });

  // (2) stati ed errori
  await caso('2', 'codice d\'errore con &<>: escapato una volta, nessun elemento', async () => {
    await apri({ borde: () => ERR(502, 'x&y<b>z</b>') });
    await ev(tocca('venta_ayer')); await attendi(`document.querySelector('#chat .luz .sello')`);
    const u = await ev(ultima);
    prova('2', 'errore letterale «(x&y<b>z</b>)», niente &amp; e niente <b>', u && u.t === 'No pude preguntar (x&y<b>z</b>). Vuelve a intentar en un minuto.' && (await ev(`document.querySelectorAll('#chat b').length`)) === 0, u && u.t);
  });
  const stati = [
    ['verificado', OK200('venta_ayer', { estado: 'verificado', texto: 'X1' }), (u) => u.sello === 'Verificado' && u.t === 'X1'],
    ['por_confirmar', OK200('venta_ayer', { estado: 'por_confirmar', motivo: 'falta Y', texto: 'X2' }), (u) => u.sello === 'Por confirmar: falta Y' && u.t === 'X2'],
    ['no_esta', OK200('plata_banco', { estado: 'no_esta', falta: 'las cartolas', texto: 'No está en el sistema todavía: falta las cartolas.' }), (u) => u.sello === 'No está en el sistema' && /falta las cartolas/.test(u.t)],
    ['estado ignoto', OK200('venta_ayer', { estado: 'boh', texto: 'X3' }), (u) => u.sello === 'Sin respuesta'],
    ['401 firma_requerida', ERR(401, 'firma_requerida'), (u) => /sesión no trae la firma/.test(u.t)],
    ['401 firma_vencida', ERR(401, 'firma_vencida'), (u) => /sesión no trae la firma/.test(u.t)],
    ['401 senza json', { status: 401, body: 'x' }, (u) => /sesión no trae la firma/.test(u.t)],
    ['403 cargo_no_autorizado', ERR(403, 'cargo_no_autorizado'), (u) => /acceso no incluye/.test(u.t)],
    ['403 local_fuera_de_alcance', ERR(403, 'local_fuera_de_alcance'), (u) => /acceso no incluye/.test(u.t)],
    ['404 leva_spenta', ERR(404, 'leva_spenta'), (u) => /aún no está encendida/.test(u.t)],
    ['400 pregunta_invalida', ERR(400, 'pregunta_invalida'), (u) => /vacía o es muy larga/.test(u.t)],
    ['502 pg_forma', ERR(502, 'pg_forma'), (u) => /otra forma/.test(u.t)],
    ['502 pg_no_responde', ERR(502, 'pg_no_responde'), (u) => /No pude preguntar \(pg_no_responde\)/.test(u.t)],
    ['senza rete', { destroy: true }, (u) => /No pude preguntar \(sin_red\)/.test(u.t)],
  ];
  for (const [nome, risp, chk] of stati) {
    await caso('2', nome, async () => {
      await apri({ borde: () => risp });
      await ev(tocca('venta_ayer')); await attendi(`document.querySelector('#chat .luz .sello')`);
      const u = await ev(ultima);
      prova('2', nome, u && chk(u) && u.sello && !/Leyendo/.test(u.txt), u && (u.sello + ' / ' + u.t));
    });
  }
  await caso('2', 'no_entiendo con ejemplos', async () => {
    await apri({ borde: (q) => q === '¿Qué vendimos ayer?' ? OK200('venta_ayer', { estado: 'verificado', texto: 'VIA EJEMPLO' })
      : OK200(null, { estado: 'no_entiendo', texto: 'No entiendo la pregunta. Puedo responder cosas como: ¿Qué vendimos ayer? · ¿Cuánto le debemos a <proveedor>?', ejemplos: ['¿Qué vendimos ayer?', '¿Cómo vamos contra la meta del mes?', '¿Cuánto le debemos a <proveedor>?'] }) });
    await ev(`document.getElementById('q').value = 'blabla'; document.getElementById('f').requestSubmit()`);
    await attendi(`document.querySelector('#chat .luz .sello')`);
    const u = await ev(ultima);
    prova('2', 'no_entiendo: sello', u && u.sello === 'No te entendí', u && u.sello);
    const ej = await ev(`[...document.querySelectorAll('#chat .luz .ej button')].map(b => b.dataset.q)`);
    prova('2', 'no_entiendo: 2 esempi toccabili, niente <proveedor>', JSON.stringify(ej) === JSON.stringify(['¿Qué vendimos ayer?', '¿Cómo vamos contra la meta del mes?']), JSON.stringify(ej));
    prova('2', 'no_entiendo: la frase non si guarda', await ev(`Object.keys(localStorage).filter(k => k.indexOf('ale_luz_v1:') === 0).length`) === 0);
    await ev(`document.querySelector('#chat .luz .ej button').click()`); await attendi(`/VIA EJEMPLO/.test(document.getElementById('chat').innerText)`);
    prova('2', 'no_entiendo: toccare un esempio lo chiede al bordo', CHIAMATE.length === 2 && CHIAMATE[1].q === '¿Qué vendimos ayer?', JSON.stringify(CHIAMATE.map((c) => c.q)));
  });
  await caso('2', 'timeout 12 s, ai due lati', async () => {
    await apri({ borde: () => ({ hang: true }) });
    const t0 = Date.now();
    await ev(tocca('venta_ayer'));
    await dorme(10500);
    const a10 = await ev(ultima);
    prova('2', 'timeout: a 10,5 s ancora «Leyendo…»', a10 && /Leyendo/.test(a10.txt), a10 && a10.txt);
    const ok = await attendi(`/tardó_demasiado/.test(document.getElementById('chat').innerText)`, 4000);
    const u = await ev(ultima);
    prova('2', 'timeout: entro 14,5 s «No pude preguntar (tardó_demasiado)»', ok && /No pude preguntar \(tardó_demasiado\)/.test(u.t), (Date.now() - t0) + ' ms · ' + (u && u.t));
  });
  await caso('2', 'sessione senza firma: nessuna chiamata, messaggio di sessione', async () => {
    await apri({ firma: '', borde: () => OK200('venta_ayer', { estado: 'verificado', texto: 'NO' }) });
    await ev(tocca('venta_ayer')); await attendi(`document.querySelector('#chat .luz .sello')`);
    const u = await ev(ultima);
    prova('2', 'senza firma ⇒ messaggio sessione, 0 chiamate', u && /sesión no trae la firma/.test(u.t) && CHIAMATE.length === 0, u && u.t);
  });

  // (3) N1/N4
  const PREV = { venta_ayer: { res: { ok: true, pregunta: 'venta_ayer', estado: 'verificado', texto: 'VIEJA $3.333', fuente: 'pagos_vigentes' }, min: 45 } };
  await caso('3', 'guardata subito, poi la nuova', async () => {
    await apri({ borde: () => Object.assign(OK200('venta_ayer', { estado: 'verificado', texto: 'NUEVA $4.444' }), { delay: 1500 }) }, { preset: PREV });
    const tile = await ev(`document.querySelector('[data-id="venta_ayer"] small').textContent`);
    prova('3', 'la tessera dice «leída hace 45 min»', /leída hace 45 min/.test(tile), tile);
    const subito = await ev(`(function(){ ${tocca('venta_ayer')}; return ${ultima}; })()`);
    prova('3', 'subito: la guardata con la sua età', subito && subito.t === 'VIEJA $3.333' && /Guardada hace 45 min · actualizando/.test(subito.edad) && subito.viejo, subito && (subito.t + ' / ' + subito.edad));
    await attendi(`/NUEVA/.test(document.getElementById('chat').innerText)`);
    const dopo = await ev(ultima);
    prova('3', 'dopo: la nuova, senza «Guardada»', dopo && dopo.t === 'NUEVA $4.444' && !/Guardada/.test(dopo.txt), dopo && dopo.txt);
    const g = await ev(`JSON.parse(localStorage.getItem('ale_luz_v1:BKS:venta_ayer')).res.texto`);
    prova('3', 'la nuova si guarda', g === 'NUEVA $4.444', g);
  });
  await caso('3', 'giovane (10 min) non è «vieja»', async () => {
    await apri({ borde: () => Object.assign(OK200('venta_ayer', { estado: 'verificado', texto: 'N' }), { delay: 800 }) }, { preset: { venta_ayer: { res: PREV.venta_ayer.res, min: 10 } } });
    const s = await ev(`(function(){ ${tocca('venta_ayer')}; return ${ultima}; })()`);
    prova('3', '10 min: guardata senza la classe viejo', s && /hace 10 min/.test(s.edad) && !s.viejo, s && s.edad);
  });
  await caso('3', 'testo libero: niente guardata', async () => {
    await apri({ borde: () => Object.assign(OK200('venta_ayer', { estado: 'verificado', texto: 'N' }), { delay: 800 }) }, { preset: PREV });
    const s = await ev(`(function(){ document.getElementById('q').value = 'venta_ayer'; document.getElementById('f').requestSubmit(); return ${ultima}; })()`);
    prova('3', 'chat scritta: «Leyendo…», non la guardata', s && /Leyendo/.test(s.txt) && !/VIEJA/.test(s.txt), s && s.txt);
  });
  for (const [nome, risp] of [['senza rete', { destroy: true }], ['502 pg_no_responde', ERR(502, 'pg_no_responde')], ['500 senza json', { status: 500, body: 'x' }], ['503 senza error', { status: 503, body: { ok: false } }]]) {
    await caso('3', 'rete giù ⇒ resta la guardata · ' + nome, async () => {
      await apri({ borde: () => risp }, { preset: PREV });
      await ev(tocca('venta_ayer')); await attendi(`/no pude actualizar/.test(document.getElementById('chat').innerText)`);
      const u = await ev(ultima);
      prova('3', nome + ': guardata + «no pude actualizar»', u && u.t === 'VIEJA $3.333' && /Guardada hace 45 min · no pude actualizar/.test(u.edad), u && (u.t + ' / ' + u.edad));
    });
  }
  for (const [nome, risp, re] of [['401 firma_requerida', ERR(401, 'firma_requerida'), /sesión/], ['401 firma_vencida', ERR(401, 'firma_vencida'), /sesión/], ['403 cargo_no_autorizado', ERR(403, 'cargo_no_autorizado'), /acceso no incluye/],
    ['403 local_fuera_de_alcance', ERR(403, 'local_fuera_de_alcance'), /acceso no incluye/], ['404 leva_spenta', ERR(404, 'leva_spenta'), /aún no está encendida/],
    ['404 ruta_desconocida', ERR(404, 'ruta_desconocida'), /No pude preguntar \(ruta_desconocida\)/], ['400 local_invalido', ERR(400, 'local_invalido'), /No pude preguntar \(local_invalido\)/],
    ['400 pregunta_invalida', ERR(400, 'pregunta_invalida'), /vacía o es muy larga/], ['502 pg_forma', ERR(502, 'pg_forma'), /otra forma/]]) {
    await caso('3', 'niente guardata su ' + nome, async () => {
      await apri({ borde: () => risp }, { preset: PREV });
      await ev(tocca('venta_ayer')); await attendi(`document.querySelectorAll('#chat .luz .sello').length && !/actualizando/.test(document.getElementById('chat').innerText)`);
      const u = await ev(ultima);
      prova('3', nome + ': errore, la guardata NON si mostra', u && re.test(u.t) && !/VIEJA/.test(u.txt) && !/3\.333/.test(u.txt), u && u.txt.replace(/\n/g, ' | '));
    });
  }

  await caso('3', 'timeout con guardata ⇒ resta la guardata', async () => {
    await apri({ borde: () => ({ hang: true }) }, { preset: PREV });
    await ev(tocca('venta_ayer'));
    await dorme(10500);
    const a = await ev(ultima);
    prova('3', 'timeout: a 10,5 s la guardata con «actualizando»', a && a.t === 'VIEJA $3.333' && /actualizando/.test(a.edad), a && a.edad);
    const ok = await attendi(`/no pude actualizar/.test(document.getElementById('chat').innerText)`, 4000);
    const u = await ev(ultima);
    prova('3', 'timeout: entro 14,5 s guardata + «no pude actualizar»', ok && u.t === 'VIEJA $3.333', u && (u.t + ' / ' + u.edad));
  });

  // (4) cargo
  for (const [rol, entra] of [['MESERO', false], ['JL', false], ['', false], ['SOCIO', true], ['GG', true], ['gg', true]]) {
    await caso('4', 'cargo ' + (rol || 'vuoto'), async () => {
      await apri({ ses: { user: 'banco', role: rol, local: 'BKS' }, borde: () => OK200('venta_ayer', { estado: 'verificado', texto: 'N' }) });
      const r = await ev(`({ n: document.querySelectorAll('.tile').length, nota: (document.querySelector('#app .note')||{}).textContent || '', barra: document.querySelector('.barra').classList.contains('hidden'), dis: [...document.querySelectorAll('.barra input, .barra button')].map(x => x.disabled) })`);
      if (entra) prova('4', rol + ' entra: 16 tessere, barra visibile e attiva', r.n === 16 && !r.barra && !r.nota && r.dis.every((d) => !d), JSON.stringify(r));
      else prova('4', (rol || 'vuoto') + ' fuori: input e bottoni della barra disattivati', r.dis.length === 3 && r.dis.every((d) => d), JSON.stringify(r.dis));
      if (!entra) {
        await ev(`document.querySelectorAll('button').forEach(b => b.click())`); await dorme(300);
        prova('4', (rol || 'vuoto') + ' fuori: «sólo para los socios», 0 tessere, barra nascosta, 0 chiamate', /sólo para los socios/.test(r.nota) && r.n === 0 && r.barra && CHIAMATE.length === 0 && (await ev('window.__calls.length')) === 0, JSON.stringify(r) + ' chiamate=' + CHIAMATE.length);
      }
    });
  }
  await caso('4', 'senza sessione: login, nessuna tessera', async () => {
    await apri({ ses: null });
    const r = await ev(`({ n: document.querySelectorAll('.tile').length, init: window.__init })`);
    prova('4', 'sessione null ⇒ PinsitaAuth.init, 0 tessere, 0 chiamate', r.n === 0 && r.init === 1 && CHIAMATE.length === 0, JSON.stringify(r));
  });

  // (5) le 16 tessere
  await caso('5', 'le 16 tessere mandano id veri', async () => {
    await apri({ borde: (q) => OK200(q, { estado: 'verificado', texto: 'ok ' + q }) });
    const ids = await ev(`[...document.querySelectorAll('.tile')].map(b => b.dataset.id)`);
    prova('5', '16 tessere, id distinti', ids.length === 16 && new Set(ids).size === 16, ids.length);
    const fuori = ids.filter((i) => !LUZ_IDS.includes(i));
    prova('5', 'ogni id è in LUZ_PREGUNTAS (' + BORDE_SHA + ')', fuori.length === 0, fuori.join(','));
    for (const id of ids) { await ev(tocca(id)); await attendi(`/ok ${id}/.test(document.getElementById('chat').innerText)`, 2000); }
    const mandati = CHIAMATE.map((c) => c.q);
    prova('5', 'il bordo riceve q = id esatto, una volta per tessera', JSON.stringify(mandati) === JSON.stringify(ids), JSON.stringify(mandati));
    prova('5', 'ogni chiamata porta loc=BKS e X-Firma', CHIAMATE.every((c) => c.loc === 'BKS' && c.firma === 'FIRMA_FINTA_DEL_BANCO' && c.path === '/socios/luz'));
    prova('5', 'debito (26) in elenco, ma nessuna tessera di debito per persona', ids.includes('deuda_total_proveedores') && !ids.includes('debe_persona'));
  });

  // (6) demo
  await caso('6', '?demo=1 non chiama mai la rete', async () => {
    await apri({ borde: () => OK200('venta_ayer', { estado: 'verificado', texto: 'RETE' }) }, { query: '?demo=1' });
    const ids = await ev(`[...document.querySelectorAll('.tile')].map(b => b.dataset.id)`);
    for (const id of ids) await ev(tocca(id));
    await ev(`document.getElementById('q').value = '¿Qué vendimos ayer?'; document.getElementById('f').requestSubmit()`);
    await dorme(600);
    const r = await ev(`({ calls: window.__calls.length, aviso: document.getElementById('aviso').textContent, quien: document.getElementById('quien').textContent, rete: /RETE/.test(document.getElementById('chat').innerText), bolle: document.querySelectorAll('#chat .luz').length })`);
    prova('6', 'demo: 0 chiamate (pagina e server), 17 bolle, aviso DEMO', r.calls === 0 && CHIAMATE.length === 0 && !r.rete && r.bolle === 17 && /DEMO/.test(r.aviso) && r.quien === 'DEMO', JSON.stringify(r) + ' server=' + CHIAMATE.length);
  });
  return esiti;
}

async function giro(src, etichetta) {
  PAGINA = src;
  const e = await batteria();
  const rossi = e.filter((x) => !x.ok);
  return { e, rossi, idsRossi: [...new Set(rossi.map((x) => x.id))].sort() };
}

const impronta = (s) => crypto.createHash('sha1').update(s).digest('hex');
let codiceUscita = 0;
try {
  if (!MUT) {
    const src = argSrc ? fs.readFileSync(argSrc, 'utf8') : INTATTO;
    const st = argSrc ? fs.statSync(argSrc) : null;
    console.log(`oggetto: ${argSrc || 'git show ' + SHA + ':ale.html'} · ${Buffer.byteLength(src)} byte · mtime ${st ? st.mtime.toISOString() : '(commit ' + SHA + ')'} · sha1 ${impronta(src)}`);
    const r = await giro(src);
    for (const x of r.e) console.log((x.ok ? '  ok   ' : '  ROSSO') + ` [${x.id}] ${x.nome}` + (x.ok ? '' : '  ⇒ ' + x.det));
    console.log(`verdi ${r.e.length - r.rossi.length} · rossi ${r.rossi.length} · affermazioni rosse: ${r.idsRossi.join(',') || '-'}`);
    codiceUscita = r.rossi.length ? 1 : 0;
  } else {
    // le mutazioni: ancora che compare UNA volta sola, poi la riga rotta. Morto = rosso su un'affermazione che sull'intatto era verde.
    const MUTANTI = [
      ['M1 esc tolto dal texto', `'<div class="t">' + esc(res.texto || '') + '</div>'`, `'<div class="t">' + (res.texto || '') + '</div>'`],
      ['M2 guardata anche su 401/403/leva', `if (prev && /^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c))`, `if (prev)`],
      ['M3 controllo del cargo tolto', `if (!DEMO && CARGOS.indexOf(rol) < 0)`, `if (false)`],
      ['M4 demo chiama la rete', `if (DEMO) { var r = DEMO_R[q];`, `if (false) { var r = DEMO_R[q];`],
      ['M5 id di tessera sbagliato', `['turno_hoy', '¿Quién está en turno hoy?']`, `['turno_de_hoy', '¿Quién está en turno hoy?']`],
      ['M6 timeout tolto', `var tm = setTimeout(function(){ if (ctl) ctl.abort(); }, 12000);`, `var tm = null;`],
      ['M7 esc tolto da fuente', `pie.push('Fuente: ' + esc(res.fuente))`, `pie.push('Fuente: ' + res.fuente)`],
      ['M8 esc tolto da motivo', `': ' + esc(res.motivo) : ''`, `': ' + res.motivo : ''`],
      ['M9 N1 tolto (niente guardata)', `if (prev) pinta(el, prev.res, prev.t, 'actualizando…');`, `if (false) pinta(el, prev.res, prev.t, 'actualizando…');`],
      ['M10 rete giù: niente «no pude actualizar»', `if (prev && /^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c)) { pinta(el, prev.res, prev.t, 'no pude actualizar'); return; }`, `if (false) { return; }`],
      // ── il delta 2a151ea..2088d45 ──
      ['D1 chiave demo = chiave vera', `var GUARDA = (DEMO ? 'ale_luz_demo:' : 'ale_luz_v1:') + LOC + ':';`, `var GUARDA = 'ale_luz_v1:' + LOC + ':';`],
      ['D2 chiave vera = chiave demo (la vera non si ritrova)', `var GUARDA = (DEMO ? 'ale_luz_demo:' : 'ale_luz_v1:') + LOC + ':';`, `var GUARDA = 'ale_luz_demo:' + LOC + ':';`],
      ['D3 guardata su ruta_desconocida e local_invalido', `/^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c)`, `/^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d|ruta_desconocida|local_invalido)$/.test(c)`],
      ['D4 guardata su pg_forma e pregunta_invalida', `/^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c)`, `/^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d|pg_forma|pregunta_invalida)$/.test(c)`],
      ['D5 regola vecchia (elenco dei no)', `/^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c)`, `!/^firma|^http_40[13]$|cargo_no|local_fuera|leva_spenta/.test(c)`],
      ['D6 niente guardata su timeout', `/^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c)`, `/^(sin_red|pg_no_responde|http_5\\d\\d)$/.test(c)`],
      ['D7 niente guardata su http_5xx', `/^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c)`, `/^(sin_red|tardó_demasiado|pg_no_responde)$/.test(c)`],
      ['D8 niente guardata su sin_red', `/^(sin_red|tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c)`, `/^(tardó_demasiado|pg_no_responde|http_5\\d\\d)$/.test(c)`],
      ['D9 errore escapato due volte', `return 'No pude preguntar (' + (c || 'sin red') + ')`, `return 'No pude preguntar (' + esc(c || 'sin red') + ')`],
      ['D10 barra non disattivata', `br.querySelectorAll('input,button').forEach(function(x){ x.disabled = true; });`, ``],
      ['M11 403 detto come 401', `if (c === 'cargo_no_autorizado' || c === 'local_fuera_de_alcance' || c === 'http_403')`, `if (c === 'http_999')`],
      ['M12 leva_spenta detta come errore generico', `if (c === 'leva_spenta' || c === 'http_404')`, `if (c === 'http_999')`],
      ['M13 cifra di valor nella bolla', `'<div class="t">' + esc(res.texto || '') + '</div>'`, `'<div class="t">' + esc(res.texto || '') + esc(JSON.stringify(res.valor || '')) + '</div>'`],
      ['M14 timeout a 30 s', `}, 12000);`, `}, 30000);`],
    ];
    const base = await giro(INTATTO);
    console.log(`intatto: verdi ${base.e.length - base.rossi.length} · rossi ${base.rossi.length} (${base.idsRossi.join(',') || '-'})`);
    let visti = 0, nonApp = 0, amb = 0; const vivi = [];
    for (const [nome, ancora, rotta] of MUTANTI) {
      const n = INTATTO.split(ancora).length - 1;
      if (n === 0) { nonApp++; console.log(`  NON APPLICATA ${nome}`); continue; }
      if (n > 1) { amb++; console.log(`  AMBIGUA (${n}) ${nome}`); continue; }
      const mut = INTATTO.replace(ancora, () => rotta);
      fs.writeFileSync(path.join(SCR, 'mut.html'), mut);
      const r = await giro(mut);
      const nuovi = r.rossi.filter((x) => !base.rossi.some((b) => b.nome === x.nome));
      if (nuovi.length) { visti++; console.log(`  MORTO ${nome} ⇐ ${nuovi.slice(0, 2).map((x) => '[' + x.id + '] ' + x.nome).join(' ; ')}`); }
      else { vivi.push(nome); console.log(`  VIVO  ${nome}`); }
    }
    console.log(`mutazioni ${visti} viste / ${MUTANTI.length} tentate (NON APPLICATE: ${nonApp} · AMBIGUE: ${amb})${vivi.length ? ' · VIVI: ' + vivi.join(' ; ') : ''}`);
    codiceUscita = (vivi.length || nonApp || amb) ? 1 : (base.rossi.length ? 1 : 0);
  }
} catch (e) { console.error('NON HO POTUTO GUARDARE: ' + e.stack); codiceUscita = 2; }
try { ws.close(); } catch (e) {}
chrome.kill(); srv.close();
setTimeout(() => process.exit(codiceUscita), 300);

// VERDETTO GIRO 2 (mer 09-dic 21:22, Get-Date):
// 🟢 · banco_ale_html_2088d45_09DIC2026.mjs · 72 verdi · 0 rossi · mutazioni 24 viste / 24 tentate (NON APPLICATE: 0 · AMBIGUE: 0;
//   di cui 10 sul delta 2a151ea..2088d45) · contro 2088d45 = ramo prog123-ale-html, NON spedito (id="ver" «ale v0.1.1») · 17528 byte · (commit) ·
//   sha1 08ae3caeb50176b5edc2c5a812d5e51fe6982e71 · mer 09-dic 21:22
