// [16-dic · PROGRAMMATRICE · #125 · CANJE] smoke dell'autrice del vetro «Canje» del JL (jl v0.6.103, sopra la v0.6.102 di 9c07e74).
// Estrae dal file vero il blocco CX e jlSpRiga e li fa girare con gli stub; non è il banco (lo fa programmatrice-banco).
// node smoke_canje_vetro_16DIC2026.mjs
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const BASE = '9c07e74';
const html = readFileSync(new URL('./jl.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const base = execFileSync('git', ['show', BASE + ':jl.html'], { cwd: new URL('.', import.meta.url), maxBuffer: 64 * 1024 * 1024 }).toString('utf8').replace(/\r\n/g, '\n');
let verdi = 0, rossi = 0;
const ok = (c, t, x) => { if (c) verdi++; else { rossi++; console.log('ROSSO ·', t, x === undefined ? '' : JSON.stringify(x)); } };

const taglia = (src, da, a) => { const i = src.indexOf(da), j = src.indexOf(a, i); return i >= 0 && j > i ? src.slice(i, j) : ''; };
const bloccoCX = taglia(html, '/* ═══ [16-dic · v0.6.103 · PROGRAMMATRICE #125 · CANJE', '/* ═══ [28-nov notte · v0.6.41');   // col suo commento di testa
const spNuovo = taglia(html, 'function jlSpRiga(x) {', 'async function jlSpResto(m)');
const spBase = taglia(base, 'function jlSpRiga(x) {', 'async function jlSpResto(m)');
const helpers = taglia(html, 'function esc(s) {', 'function pesos(n) {') + taglia(html, 'function pesos(n) {', '\n') + '\n'
  + taglia(html, 'function salFlag(k) {', '\n') + '\n' + taglia(html, 'function salLocale(k) {', '\n') + '\n'
  + taglia(html, 'var JL_SP_MOT = ', '\n') + '\n' + taglia(html, 'function slPasHora(ts) {', '\n') + '\n' + taglia(html, 'function jlSpOn() {', '\n') + '\n';
ok(bloccoCX.length > 3000 && spNuovo.length > 500 && spBase.length > 500 && helpers.indexOf('salLocale') > 0, 'blocchi trovati');

function mondo(o) {
  const log = { post: [], leggi: 0, pinta: 0 };
  const ctx = {
    DEMO: !!o.demo, SAL: Object.assign({ sin_pago_borde_on: o.sp === false ? '' : '1' }, o.canje == null ? {} : { canje_on: o.canje }),
    LOC_PG: { BKS: 'BKS', RIESCO: 'RSC' }, CFG: { LOCAL: o.local || 'BKS', BORDE: 'https://borde.test', T: 'tok' },
    SES: { pin: o.pin === false ? '' : '9999', codigo: '1234', user: 'JL1' }, JL_VER: 'jl v0.6.103',
    SP: { m: '', mot: '', uid: {}, mm: {}, vuelo: false, msg: '', resto: null, restoSt: '' }, CJ: { msg: '' },
    MESAS: o.mesas || [{ m: '74', st: 'atendido', tot: 20900 }],
    jlSpMesa: (m) => (ctx.MESAS.find((x) => String(x.m) === String(m)) || null),
    jlPinta: () => { log.pinta++; }, jlLeggi: () => { log.leggi++; }, jlDisp: () => 'dev-1',
    cjUid: (pre) => pre + '-' + (++log.n || (log.n = 1)),
    document: { getElementById: () => null },
    AbortController, setTimeout: (f, ms) => 0, clearTimeout: () => {},
    fetch: async (url, init) => { log.post.push({ url, body: JSON.parse(init.body) }); const r = o.risposte.shift(); if (r instanceof Error) throw r; return { json: async () => r }; },
    Array, String, Number, Math, JSON, Date, Object, RegExp,
  };
  vm.createContext(ctx);
  vm.runInContext(helpers + '\n' + bloccoCX + '\n' + spNuovo, ctx);
  return { ctx, log };
}
const x74 = { m: '74', st: 'atendido', tot: 20900 };

// ① LEVA SPENTA (e i suoi falsi): jlSpRiga uguale alla v0.6.102 byte per byte, nessun bottone «Canje»
{
  const cB = vm.createContext({ SAL: { sin_pago_borde_on: '1' }, LOC_PG: { BKS: 'BKS' }, CFG: { LOCAL: 'BKS' }, DEMO: false, SES: { pin: '9999', codigo: '1234' },
    SP: { m: '', mot: '', uid: {}, mm: {}, vuelo: false, msg: '', resto: null, restoSt: '' }, String, Number, Math });
  vm.runInContext(helpers + '\n' + spBase, cB);
  for (const v of [undefined, '', '0', 'FALSE', 'RSC']) {
    const W = mondo({ canje: v, risposte: [] });
    const a = W.ctx.jlSpRiga(x74), b = cB.jlSpRiga(x74);
    ok(a === b && a.indexOf('Canje') < 0, '① canje_on ' + JSON.stringify(v) + ' ⇒ riga identica alla v0.6.102, senza «Canje»');
    // anche con la scheda del sin pago aperta
    W.ctx.SP.m = '74'; cB.SP.m = '74';
    ok(W.ctx.jlSpRiga(x74) === cB.jlSpRiga(x74), '① canje_on ' + JSON.stringify(v) + ' ⇒ scheda sin pago identica');
    cB.SP.m = '';
  }
  // il chiamante: a leva spenta la condizione è quella di ieri
  ok(html.indexOf("(jlTurnoBordo() ? ((jlSpOn() || jlCxOn()) ? jlSpRiga(x) + '</div>' :") > 0, '① il chiamante disegna la riga anche col solo canje acceso');
  ok(mondo({ canje: '1', pin: false, risposte: [] }).ctx.jlCxOn() === false && mondo({ canje: '1', demo: true, risposte: [] }).ctx.jlCxOn() === false, '① senza PIN o in DEMO ⇒ spento');
}
// ② LEVA ACCESA: il bottone accanto a «Cerrar sin pago», anche se il sin pago è spento; la scheda
{
  const W = mondo({ canje: 'BKS', risposte: [] });
  const r = W.ctx.jlSpRiga(x74);
  ok(r.indexOf('data-a="spAbre"') > 0 && r.indexOf('data-a="cxAbre" data-k="74">Canje</button>') > r.indexOf('spAbre'), '② «Canje» accanto a «Cerrar sin pago»');
  const W2 = mondo({ canje: '1', sp: false, risposte: [] });
  const r2 = W2.ctx.jlSpRiga(x74);
  ok(r2.indexOf('disabled>Cerrar sin pago') > 0 && r2.indexOf('cxAbre') > 0, '② sin pago spento: il suo bottone spento e «Canje» acceso');
  ok(mondo({ canje: 'BKS', local: 'RIESCO', risposte: [] }).ctx.jlSpRiga(x74).indexOf('cxAbre') < 0, '② la leva di un altro locale ⇒ niente');
  W.ctx.cxAbre('74');
  const s = W.ctx.jlSpRiga(x74);
  ok(s.indexOf('¿Con quién?') > 0 && s.indexOf('¿A cambio de qué?') > 0 && s.indexOf('Cerrar como canje · $20.900') > 0, '② la scheda: due domande e il bottone col monto');
  ok(/id="cxSiB"[^>]* disabled/.test(s), '② bottone spento finché mancano i campi');
  ok(W.ctx.SP.m === '', '② aprire il canje chiude il sin pago');
}
// ③ cxManca: i limiti del bordo
{
  const { ctx } = mondo({ canje: '1', risposte: [] });
  ok(ctx.cxManca('J', 'ocho car') !== '' && ctx.cxManca('Jo', 'ocho car') === '' && ctx.cxManca('Jo', 'siete c') !== '', '③ 2 e 8 esatti');
  ok(ctx.cxManca('x'.repeat(80), 'y'.repeat(200)) === '' && ctx.cxManca('x'.repeat(81), 'y'.repeat(8)) !== '' && ctx.cxManca('Jo', 'y'.repeat(201)) !== '', '③ 80 e 200 esatti, 81 e 201 no');
  ok(ctx.cxManca('  J  ', '   ocho car   ') !== '' && ctx.cxTesto(' a \n b ') === 'a b', '③ si misura dopo il trim');
}
// ④ il tocco: il corpo, l'uid, il sì
{
  const W = mondo({ canje: '1', risposte: [{ ok: true, borde: true, mesa: '74', come: 'canje', consumo: 20900, pedidos: 2, con_quien: 'DJ invitado', por: 'JL1', ts_hecho: Date.parse('2026-12-17T02:40:00Z') }] });
  W.ctx.cxAbre('74'); W.ctx.CX.cq = 'DJ invitado'; W.ctx.CX.ac = 'Set de dos horas el viernes';
  await W.ctx.cxManda('74');
  const p = W.log.post[0];
  ok(W.log.post.length === 1 && p.url === 'https://borde.test/pedido-staff/BKS?t=tok', '④ /pedido-staff col token', p && p.url);
  ok(p.body.action === 'cerrarCanje' && p.body.mesa === '74' && p.body.pin_jl === '9999' && p.body.con_quien === 'DJ invitado' && p.body.a_cambio_de === 'Set de dos horas el viernes'
    && /^CJX-74-/.test(p.body.uid_gesto) && p.body.app === 'jl' && p.body.cli_ver === 'jl v0.6.103', '④ il corpo', p.body);
  ok(W.ctx.CX.m === '' && !W.ctx.CX.uid['74'] && W.log.leggi === 1 && /^✓ Mesa 74 cerrada como canje · \$20\.900 · con DJ invitado$/.test(W.ctx.CJ.msg), '④ sì: scheda chiusa, rilettura, messaggio', W.ctx.CJ.msg);
}
// ⑤ il ritento: stesso uid, stessi campi (anche se nel frattempo la scheda cambia), poi un no definitivo chiude il gesto
{
  const W = mondo({ canje: '1', risposte: [new Error('rete'), null, { ok: false, borde: true, definitivo: true, error: 'pago_parcial', mensaje: 'Esta mesa ya tiene un pago: el canje es solo para una mesa sin pagos. Ciérrala desde Cobrar.' }] });
  W.ctx.cxAbre('74'); W.ctx.CX.cq = 'DJ invitado'; W.ctx.CX.ac = 'Set de dos horas el viernes';
  await W.ctx.cxManda('74');
  ok(/No sé si se cerró/.test(W.ctx.CX.msg) && !!W.ctx.CX.uid['74'], '⑤ rete caduta ⇒ «No sé», l\'uid resta');
  ok(/disabled/.test(W.ctx.jlSpRiga(x74).match(/<input id="cxCq"[^>]*>/)[0]) && W.ctx.jlSpRiga(x74).indexOf('Es el mismo canje de antes') > 0, '⑤ i campi bloccati finché non c\'è esito');
  W.ctx.cxScrive('cxCq', 'altro');
  W.ctx.CX.cq = 'altro testo forzato';
  await W.ctx.cxManda('74');
  ok(W.log.post.length === 2 && W.log.post[1].body.uid_gesto === W.log.post[0].body.uid_gesto && W.log.post[1].body.con_quien === 'DJ invitado', '⑤ ritento: stesso uid e stessi campi');
  await W.ctx.cxManda('74');
  ok(W.log.post[2].body.uid_gesto === W.log.post[0].body.uid_gesto, '⑤ terzo tocco: stesso uid');
  ok(W.ctx.CX.msg === '✋ Esta mesa ya tiene un pago: el canje es solo para una mesa sin pagos. Ciérrala desde Cobrar.' && !W.ctx.CX.uid['74'], '⑤ no definitivo: il mensaje del bordo, il gesto si chiude');
}
// ⑥ i rifiuti senza mensaje: la frase di qui; il PIN bloccato
{
  const { ctx } = mondo({ canje: '1', risposte: [] });
  ok(ctx.cxFrase({ ok: false, error: 'sin_consumo' }) === '✋ Esta mesa no tiene consumo abierto.', '⑥ sin_consumo');
  ok(ctx.cxFrase({ ok: false, error: 'pin_jl_bloqueado', faltan_s: 120 }) === '✋ PIN bloqueado · espera 2 min', '⑥ PIN bloqueado');
  ok(ctx.cxFrase({ ok: false, error: 'qualcosa' }).indexOf('No se pudo cerrar (qualcosa)') > 0, '⑥ errore ignoto: il codice fra parentesi');
  ok(['leva_spenta', 'uid_gesto_missing', 'sin_conto', 'ya_cerrado', 'cuenta_cambiada', 'pago_parcial', 'sin_consumo', 'con_quien_missing', 'a_cambio_de_corto', 'mover_en_curso', 'storage_illeggibile']
    .every((k) => typeof ctx.CX_FRASI[k] === 'string'), '⑥ una frase per ogni rifiuto del disegno');
}
// ⑦ senza campi non parte niente; la mesa sparita
{
  const W = mondo({ canje: '1', risposte: [] });
  W.ctx.cxAbre('74'); W.ctx.CX.cq = 'J'; W.ctx.CX.ac = 'corto';
  await W.ctx.cxManda('74');
  ok(W.log.post.length === 0 && /con quién/.test(W.ctx.CX.msg), '⑦ campi corti ⇒ niente rete');
  const W2 = mondo({ canje: '1', mesas: [], risposte: [] });
  W2.ctx.cxAbre('74'); W2.ctx.CX.cq = 'DJ'; W2.ctx.CX.ac = 'Set de dos horas';
  await W2.ctx.cxManda('74');
  ok(W2.log.post.length === 0 && /Ya no veo la mesa 74/.test(W2.ctx.CX.msg), '⑦ mesa non più aperta ⇒ niente rete');
}
// ⑨ [giro 2 · O1, vertice 17:36] la mesa già chiusa a canje da un altro gesto: ya_cerrado col fatto VERO, mai il con_quien scritto qui
{
  const TS = Date.parse('2026-12-17T02:40:00Z');   // 23:40 a Santiago (UTC-3 in dicembre)
  const W = mondo({ canje: '1', risposte: [{ ok: false, borde: true, definitivo: true, error: 'ya_cerrado', come: 'canje', mesa: '74', conto_id: 'c1', con_quien: 'DJ invitado', por: 'JL1', actor: 'jl:JL1', ts_hecho: TS,
    mensaje: 'Esta mesa ya se cerró como canje · con DJ invitado · por JL1.' }] });
  W.ctx.cxAbre('74'); W.ctx.CX.cq = 'Otro nombre'; W.ctx.CX.ac = 'Otra cosa distinta';
  await W.ctx.cxManda('74');
  ok(W.ctx.CJ.msg === '✋ Mesa 74: Ya cerrada como canje · con DJ invitado · por JL1 a las 23:40', '⑨ il messaggio col fatto vero', W.ctx.CJ.msg);
  ok(W.ctx.CJ.msg.indexOf('Otro nombre') < 0 && W.ctx.CX.m === '' && !W.ctx.CX.uid['74'] && W.log.leggi === 1, '⑨ mai il con_quien di qui; scheda chiusa, gesto chiuso, sala riletta');
  const { ctx } = mondo({ canje: '1', risposte: [] });
  ok(ctx.cxYaCanje({ error: 'ya_cerrado', come: 'canje' }) === 'Ya cerrada como canje', '⑨ senza fatto: solo «Ya cerrada como canje», niente inventato');
  ok(ctx.cxYaCanje({ error: 'ya_cerrado', come: 'canje', con_quien: 'X1', ts_hecho: TS }) === 'Ya cerrada como canje · con X1 · a las 23:40', '⑨ senza por: «· a las»');
  ok(ctx.cxYaCanje({ error: 'ya_cerrado', come: 'pagado' }) === '' && ctx.cxFrase({ ok: false, error: 'ya_cerrado', come: 'pagado', mensaje: 'M' }) === '✋ M', '⑨ ya_cerrado di un altro modo: la frase di prima');
  // il sì senza con_quien dal bordo: niente «con»
  const W2 = mondo({ canje: '1', risposte: [{ ok: true, borde: true, mesa: '74', come: 'canje', consumo: 20900 }] });
  W2.ctx.cxAbre('74'); W2.ctx.CX.cq = 'DJ invitado'; W2.ctx.CX.ac = 'Set de dos horas el viernes';
  await W2.ctx.cxManda('74');
  ok(W2.ctx.CJ.msg === '✓ Mesa 74 cerrada como canje · $20.900', '⑨ il sì senza con_quien del bordo non mostra quello di qui', W2.ctx.CJ.msg);
}
// ⑧ il file: versione, tocchi, input, nessun fetch fuori dal tocco
ok(html.indexOf('<span class="ver" id="ver">jl v0.6.103</span>') > 0 && html.indexOf("return 'jl v0.6.103'; })();") > 0, '⑧ versione v0.6.103');
ok(html.indexOf("else if (a === 'cxSi') { cxManda(el.getAttribute('data-k')); }") > 0 && html.indexOf("if (t.id === 'cxCq' || t.id === 'cxAc') { cxScrive(t.id, t.value); return; }") > 0, '⑧ tocchi e input agganciati');
ok((bloccoCX.match(/fetch\(/g) || []).length === 1 && bloccoCX.indexOf('async function cxManda') < bloccoCX.indexOf('fetch('), '⑧ una sola rete, dentro il tocco');
// fuori dai pezzi del canje il file è la v0.6.102
const togli = (src) => src.replace(bloccoCX, '').replace(spNuovo, '').replace(/jl v0\.6\.10[23]/g, 'jl v')
  .replace("(jlTurnoBordo() ? ((jlSpOn() || jlCxOn()) ? jlSpRiga(x)", "(jlTurnoBordo() ? (jlSpOn() ? jlSpRiga(x)")
  .replace("  else if (a === 'cxAbre') { cxAbre(el.getAttribute('data-k')); }   // [v0.6.103 · #125 CANJE]\n  else if (a === 'cxNo') { cxNo(); }\n  else if (a === 'cxSi') { cxManda(el.getAttribute('data-k')); }\n", '')
  .replace("else if (a === 'spAbre') { CX.m = ''; SP.m", "else if (a === 'spAbre') { SP.m")
  .replace("  if (t.id === 'cxCq' || t.id === 'cxAc') { cxScrive(t.id, t.value); return; }   // [v0.6.103 · #125 CANJE] i due campi vivono in CX, non nel DOM\n", '');
{ const A = togli(html), Bx = base.replace(spBase, '').replace(/jl v0\.6\.10[23]/g, 'jl v'); let i = 0; while (i < A.length && A[i] === Bx[i]) i++;
  ok(A === Bx, '⑧ togliendo i pezzi del canje torna la v0.6.102', A === Bx ? '' : [A.slice(i - 40, i + 80), Bx.slice(i - 40, i + 80)]); }

console.log((rossi ? '🔴' : '🟢') + ' smoke canje vetro · ' + verdi + ' verdi · ' + rossi + ' rossi');
process.exitCode = rossi ? 1 : 0;
