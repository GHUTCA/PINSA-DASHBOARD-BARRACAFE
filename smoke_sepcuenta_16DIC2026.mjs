// [16-dic · PROGRAMMATRICE · #125 · #24 Separar la cuenta] smoke dell'autrice per sala_nueva v0.15.98.138 (ramo p125-separar-vetro sopra 9c07e74 = la .137).
// Porta smoke_sepcuenta_SALA_30NOV2026 (🛎, banco di 5bea0e3) sul codice di oggi e sul CAMMINO VIVO: le funzioni vere tagliate dal file, la vista vera
// (vvAplica, il pezzo che legge mesas_pagadas), il pezzo vero di snCobrarVivo dalla lettera al voucher, il bordo VERO del ramo p125-separar
// (pagoSedutaVoce + CUENTA_PAGO_RE). In più: leva spenta = la .137 (lineaPagata, chip, titolo, vista e corpo del pago, contro git show 9c07e74).
// Non è il banco: il banco lo fa programmatrice-banco (seconda testa).
// Uso: node smoke_sepcuenta_16DIC2026.mjs [sala_nueva.html] [bordo src/index.js] [--mut=N]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const MUT = Number((process.argv.find((a) => a.startsWith('--mut=')) || '--mut=0').slice(6));
const BASE = '9c07e74';   // sala_nueva v0.15.98.137
let src = fs.readFileSync(args[0] || path.join(ROOT, 'sala_nueva.html'), 'utf8').replace(/\r\n/g, '\n');
const bordoPath = args[1] || path.join(ROOT, '..', 'pinsita-borde-wt-125-separar', 'src', 'index.js');
const bsrc = fs.readFileSync(bordoPath, 'utf8').replace(/\r\n/g, '\n');
const mS = (a, b) => { if (!src.includes(a)) throw new Error('mutante non applicato: ' + a.slice(0, 70)); src = src.replace(a, b); };
if (MUT === 1) mS("function snSepOn() { return !!(typeof SN !== 'undefined' && SN && SN.separar && SN.sepCuenta); }", "function snSepOn() { return !!(typeof SN !== 'undefined' && SN && SN.separar); }");   // la leva del bordo non conta
if (MUT === 2) mS('if (scelte.length !== 1 ||', 'if (!scelte.length ||');                                                         // due cuentas mandano la prima lettera
if (MUT === 3) mS("if (b.body.cuenta && (b.body.monto_manual || Math.round(", "if (b.body.cuenta && (b.body.monto_manual || false && Math.round(");   // il controllo del monto pieno sparisce
if (MUT === 4) mS(' && s === Math.round(Number(p.monto) || 0)) ii.forEach', ') ii.forEach');                                    // le righe si segnano anche se la somma non è il monto
if (MUT === 5) mS("x.lin[x.lin.length - 1]._k = String(it.uuid) + '.' + _h + '#' + (_kc[_h] - 1);", "x.lin[x.lin.length - 1]._k = 'r#' + (x.lin.length - 1);");   // la chiave è il posto in L(): torna D1
if (MUT === 6) mS("var _seg = snCtePagateSrv(), _lin = L(); Object.keys(_seg).forEach(function (i) { var l = _lin[+i]; if (l) mio += Math.round(Number(l.p) || 0); });", "(((X() || {}).pagosSrv) || []).forEach(function (p) { if (p && p.cuenta) mio += Math.round(Number(p.monto) || 0); });");   // l'avviso conta il monto delle lettere
if (MUT === 7) mS("  if (snSepOn()) orden.forEach(function (k) { var x = mapa[k], _pl", "  if (true) orden.forEach(function (k) { var x = mapa[k], _pl");   // la vista porta pagosSrv anche spenta
if (MUT === 8) mS("SN.sepCuenta = snPmLeva(leva('separar_cuenta_pago_on'));", "SN.sepCuenta = snSoloPlazaLeva(leva('separar_cuenta_pago_on'));");   // la leva letta diversa dal bordo
if (MUT === 9) mS("var _ctaL = _fa ? '' : snCteLetrasSel(),", "var _ctaL = snCteLetrasSel(),");                                   // la FAM porta la lettera: EQUIVALENTE (la FAM mette monto_manual e la guardia toglie la lettera); tenuto per il banco
if (MUT === 10) mS('b.body.cuenta_lin = _ctaK; }', '}');                                                                           // la lettera parte senza le righe
if (MUT === 11) mS("if (_ctaK.some(function (k) { return !k; }) || _ctaK.length > 60) _ctaL = '';", '');                          // la lettera parte anche con righe senza chiave
if (MUT === 12) mS(', lin: (b.body.cuenta_lin || []).slice() });', ' });');                                                       // la spinta locale senza le righe
if (MUT === 13) mS('if (snSepOn() && it.uuid) { var _ks', 'if (it.uuid) { var _ks');                                             // la chiave nasce anche a leve spente
if (MUT === 14) mS('l._k && p.lin.indexOf(l._k) >= 0', 'l._k');                                                                   // ogni riga con chiave si segna
if (MUT === 15) mS("'#' + (_kc[_h] - 1);", "'#' + arr.indexOf(i);");                                                               // D2: il posto in items_json torna nella chiave
if (MUT === 16) mS('if (ii.length && !altra && ', 'if (ii.length && ');                                                            // cintura: via il controllo della cuenta
if (MUT === 17) mS('nv === p.lin.length && ', '');                                                                                 // cintura: via il conto delle chiavi
if (MUT === 18) mS("['qty', 'q', 'cantidad', 'espera', 'p', 'precio', 'id']", "['qty', 'q', 'cantidad', 'espera', 'p', 'precio', 'id', 'persona']");   // l'impronta senza la persona
if (MUT === 19) mS("['qty', 'q', 'cantidad', 'espera', 'p', 'precio', 'id']", "['qty', 'q', 'cantidad', 'espera']");               // precio e id nella forma grezza (la correzione li riscrive)
if (MUT === 20) mS("if (!viste[l._k]) { viste[l._k] = 1; nv++; }", 'nv++;');                                                      // la chiave doppia conta due volte
function cutFrom(text, head) { const a = text.indexOf(head); if (a < 0) return null;
  let j = text.indexOf('{', a), d = 0; for (; j < text.length; j++) { if (text[j] === '{') d++; else if (text[j] === '}') { d--; if (!d) break; } } return text.slice(a, j + 1); }
const cutIn = (t, n) => cutFrom(t, 'function ' + n + '(') || cutFrom(t, 'function ' + n + ' (') || '';
const cut = (n) => cutIn(src, n);
let ok = 0, ko = 0; const t = (n, c, x) => { if (c) { ok++; console.log('🟢 ' + n); } else { ko++; console.log('❌ ' + n + (x === undefined ? '' : ' ' + String(JSON.stringify(x)).slice(0, 300))); } };

const names = ['snSepOn', 'lineaPagata', 'snCtePagateSrv', 'snCteRighe', 'snCteLetrasSel', 'snCtePieno', 'snCteAltroTel', 'snCteJunta', 'snCteChips', 'snCteTitolo'];
const code = names.map((n) => cut(n)).join('\n');
// il bordo VERO del ramo
const reLine = (bsrc.match(/export const CUENTA_PAGO_RE = [^;]+;/) || [''])[0].replace('export ', '');
const linLine = (bsrc.match(/export const CUENTA_LIN_RE = [^\n]+;/) || [''])[0].replace('export ', '');
const voce = (cutFrom(bsrc, 'export function pagoSedutaVoce(') || '').replace('export ', '');
const bordo = voce ? new Function(reLine + '\n' + linLine + '\n' + voce + '\nreturn pagoSedutaVoce;')() : null;
t('il bordo vero: borde v0.223.49-separar con pagoSedutaVoce e CUENTA_PAGO_RE /^[A-Z]$/', /borde v0\.223\.49-separar/.test(bsrc) && !!bordo && /\/\^\[A-Z\]\$\//.test(reLine));
// la vista VERA: il pezzo di vvAplica che legge mesas_pagadas (pagado_seduta + la riga nuova dei pagos)
const vA = src.indexOf("  orden.forEach(function (k) { var x = mapa[k], pg = Math.round(parseFloat((_mp[k] || {}).pagado_seduta) || 0);");
const vZ = src.indexOf('\n', src.indexOf('x.pagosSrv =', vA));
const vistaPz = vA >= 0 && vZ > vA ? src.slice(vA, vZ) : '';
const vista = new Function('orden', 'mapa', '_mp', 'snSepOn', vistaPz + '\nreturn mapa;');
t('i pezzi ci sono (funzioni · bordo · vista)', names.every((n) => cut(n)) && !!voce && !!vistaPz && /pagosSrv/.test(vistaPz), names.filter((n) => !cut(n)));

const pagoBordo = (uid, monto, ts, cuenta, lever = true, lins) => bordo({ uid, monto, ts, payload: cuenta == null ? {} : Object.assign({ cuenta }, lins ? { cuenta_lin: lins } : {}) }, lever);
const P = (n) => '$' + Number(n).toLocaleString('es-CL');
function scena({ lin, pagadoSrv = 0, pagos = null, sep = true, sepC = true, sel = [], modo = 'mio', juntas = null, cbPagos = [] }) {
  const mp = { '12': Object.assign({ pagado_seduta: pagadoSrv }, pagos ? { pagos } : {}) };
  const SN = { separar: sep, sepCuenta: sepC };
  const sepOn = () => !!(SN.separar && SN.sepCuenta);
  const x = vista(['12'], { '12': { m: '12', lin, tot: 0, juntas } }, pagadoSrv || pagos ? mp : {}, sepOn)['12'];
  const f = new Function('X', 'L', 'CB', 'SN', 'c1', 'P', code + '\nreturn { chips: snCteChips, alt: snCteAltroTel, pag: lineaPagata, righe: snCteRighe, letras: snCteLetrasSel, tit: snCteTitolo, pieno: snCtePieno, on: snSepOn };');
  const r = f(() => x, () => x.lin, { pagos: cbPagos }, SN, () => ({ sel, modo }), P); r.x = x; return r;
}
const lin = () => [{ n: 'Pizza', p: 15000, cta: 'A', _k: 'p1#0' }, { n: 'Pasta', p: 25000, cta: 'B', _k: 'p1#1' }];
let r;
// ─── la cura sul cammino vivo (🍳 V4 e V5 del 30-nov) ───
r = scena({ lin: lin(), sepC: false }); t('L1 senza SEPARAR_CUENTA_PAGO_ON: niente chip, titolo «Lo mío»', r.chips() === '' && r.tit() === 'Lo mío');
r = scena({ lin: lin() }); t('L2 chips A e B attive, nessun avviso', /onclick="snCteTocca\('A'\)"/.test(r.chips()) && /onclick="snCteTocca\('B'\)"/.test(r.chips()) && !/sin cuenta/.test(r.chips()));
r = scena({ lin: lin(), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A', true, ['p1#0'])] });
t('L3 V5: la cuenta A pagata non si rioffre (anche da un altro telefono o dopo un ricarico)', /disabled>Cuenta A/.test(r.chips()) && r.righe('A').length === 0 && r.pag(0) === true);
t('L3 V4: nessun avviso falso', !/sin cuenta|otro teléfono/.test(r.chips()) && r.alt() === 0);
t('L3 la B resta da pagare', r.righe('B').length === 1 && r.pag(1) === false);
r = scena({ lin: lin().concat([{ n: 'Café', p: 3000, cta: 'A', _k: 'p2#0' }]), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A', true, ['p1#0'])] });
t('L4 un pedido nuovo di A DOPO il pago resta da pagare', r.pag(0) === true && r.pag(2) === false && JSON.stringify(r.righe('A')) === '[2]');
r = scena({ lin: [{ n: 'Café', p: 3000, cta: 'A', _k: 'p2#0' }].concat(lin()), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A', true, ['p1#0'])] });
t('L4b D1: lo stesso col pedido nuovo IN TESTA a L() (Café 3.000 prima della Pizza): segnata la Pizza, il Café resta da pagare, nessun avviso', r.pag(1) === true && r.pag(0) === false && JSON.stringify(r.righe('A')) === '[0]' && r.alt() === 0);
r = scena({ lin: lin(), pagadoSrv: 10000, pagos: [pagoBordo('u2', 10000, 1, null)] });
t('L5 10.000 senza cuenta (righe sciolte, QR, Fintoc): avviso $10.000, nessuna riga segnata', /Hay \$10\.000 pagados sin cuenta/.test(r.chips()) && r.alt() === 10000 && !r.pag(0) && !r.pag(1));
r = scena({ lin: lin(), pagadoSrv: 25000, pagos: [pagoBordo('u1', 15000, 1, 'A', true, ['p1#0']), pagoBordo('u2', 10000, 2, null)] });
t('L6 A pagata + 10.000 senza cuenta', r.pag(0) === true && r.alt() === 10000);
r = scena({ lin: lin(), pagadoSrv: 9000, pagos: [pagoBordo('u1', 9000, 1, 'A', true, ['p1#0'])] });
t('L7 9.000 per la riga p1#0 da 15.000 (somma ≠ monto): non pagata, avviso $9.000', r.pag(0) === false && r.alt() === 9000);
r = scena({ lin: lin(), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A')] });
t('L7b pago con lettera SENZA righe (la prima stesura): niente segnato per indovinare, avviso $15.000', r.pag(0) === false && r.pag(1) === false && r.alt() === 15000 && /Hay \$15\.000 pagados sin cuenta/.test(r.chips()));
r = scena({ lin: [{ n: 'Pizza', p: 15000, cta: 'A', _k: 'p1#0' }, { n: 'Café', p: 3000, cta: 'A', _k: 'p2#0' }], pagadoSrv: 18000, pagos: [pagoBordo('u2', 3000, 20, 'A', true, ['p2#0']), pagoBordo('u1', 15000, 10, 'A', true, ['p1#0'])] });
t('L7c due pagos di A, ognuno con le sue righe: tutte e due pagate, nessun avviso', r.pag(0) === true && r.pag(1) === true && r.alt() === 0);
r = scena({ lin: [{ n: 'Lomo', p: 9500, cta: 'A', _k: 'p1#0' }, { n: 'Jugo', p: 6000, cta: 'A', _k: 'p1#1' }, { n: 'Pasta', p: 25000, cta: 'B', _k: 'p1#2' }], pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A', true, ['p1#0', 'p1#1'])] });
t('L7d 🍳 E6 (il Lomo passa da 9.000 a 9.500 dopo il pago): niente segnato, l\'avviso dice $15.000', r.pag(0) === false && r.pag(1) === false && r.alt() === 15000 && /Hay \$15\.000 pagados sin cuenta/.test(r.chips()));
r = scena({ lin: lin(), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A', true, ['p9#0'])] });
t('L7e le righe del pago non ci sono più (pedido sparito o corretto): niente segnato, avviso $15.000', !r.pag(0) && !r.pag(1) && r.alt() === 15000);
// ─── le lettere della scelta ───
t('L8 tutta A ⇒ «A»', scena({ lin: lin(), sel: [0] }).letras() === 'A');
t('L8 A e B insieme ⇒ «» (contratto: una lettera sola)', scena({ lin: lin(), sel: [0, 1] }).letras() === '');
t('L8 righe sciolte ⇒ «»', scena({ lin: lin().concat([{ n: 'Té', p: 2000, cta: 'B' }]), sel: [0, 1] }).letras() === '');
t('L8 «Sin cuenta» ⇒ «»', scena({ lin: lin().concat([{ n: 'Agua', p: 2000 }]), sel: [2] }).letras() === '');
t('L8 separar spento ⇒ «»', scena({ lin: lin(), sel: [0], sep: false }).letras() === '');
t('L8 leva bordo spenta ⇒ «»', scena({ lin: lin(), sel: [0], sepC: false }).letras() === '');
t('L8 modo partes / todo ⇒ «»', scena({ lin: lin(), sel: [0], modo: 'partes' }).letras() === '' && scena({ lin: lin(), sel: [0], modo: 'todo' }).letras() === '');
t('L8 junta ⇒ «»', scena({ lin: lin(), sel: [0], juntas: ['13'] }).letras() === '');
t('L8 A con una riga già pagata: la lettera vuole le righe RIMASTE di A', (() => { const rr = scena({ lin: lin().concat([{ n: 'Café', p: 3000, cta: 'A', _k: 'p2#0' }]), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A', true, ['p1#0'])], sel: [2] }); return rr.letras() === 'A' && rr.pieno('A') === 3000; })());
// ─── il contratto col bordo VERO ───
t('L9 il bordo conserva «A», non senza la sua leva, scarta «AB»', pagoBordo('u', 1, 1, 'A').cuenta === 'A' && pagoBordo('u', 1, 1, 'A', false).cuenta === undefined && pagoBordo('u', 1, 1, 'AB').cuenta === undefined);
r = scena({ lin: lin(), pagadoSrv: 40000, pagos: [pagoBordo('u3', 40000, 1, 'AB')] });
t('L9 «AB» scartata dal bordo ⇒ niente pagato per indovinare, avviso $40.000', !r.pag(0) && !r.pag(1) && r.alt() === 40000);
// ─── il pezzo VERO di snCobrarVivo, dalla lettera fino al voucher ───
let correG = null;
{
  const a1 = src.indexOf("  var _ctaL = "), z1 = src.indexOf('  var _vc = snVouCampi(med, partes);');
  const pz = a1 > 0 && z1 > a1 ? src.slice(a1, z1) : '';
  t('L10 il pezzo del corpo c\'è, dopo snPagoBody e prima del voucher', !!pz && /monto_manual/.test(pz) && src.indexOf('var b = snPagoBody(x,') < a1);
  const corre = ({ lettera = 'A', pieno = 15000, fa = null, cu = null, da = null, om = null, body = null, righe = () => [0], linee = () => [{ _k: 'p1#0', p: 15000 }] }) => {
    const b = { ok: true, body: Object.assign({ monto: 15000, parcial: 1, consumo: 40000 }, body || {}) };
    const fn = new Function('b', '_fa', 'partes', 'x', 'med', '_pz', 'm', '_cero', 'snCteLetrasSel', 'snCtePieno', 'snCumpleAutX', 'snDtoAutX', 'snOmX', 'SNOMA', 'cons', 'SN_MEDIO', 'SN_MEDIO_CERO', 'snFlashFermo', 'pinta', 'P', 'snCteRighe', 'L',
      pz + '\nreturn b.body;');
    return fn(b, fa, null, { tot: 40000 }, 'Debito', 15000, '12', false, typeof lettera === 'function' ? lettera : () => lettera, typeof pieno === 'function' ? pieno : () => pieno, () => cu, () => da, () => om, null, (v) => Math.round(v * 0.9), {}, 'descuento', () => {}, () => {}, P, righe, linee) || {};
  };
  correG = corre;
  t('L11 «Lo mío» = tutta A al pieno: la lettera parte', corre({}).cuenta === 'A');
  t('L11 monto diverso dal pieno delle righe di A (sconto, resto più piccolo): niente lettera', corre({ body: { monto: 13500 } }).cuenta === undefined);
  t('L11 pago intero senza monto, consumo = il pieno di A (A è tutto il resto): la lettera parte', corre({ pieno: 40000, body: { monto: undefined, parcial: undefined } }).cuenta === 'A');
  t('L11 descuento del JL: niente lettera', corre({ body: { parcial: 0, monto: undefined }, pieno: 40000, da: { monto: 36000, aut_uid: 'x', consumo_tot: 40000 } }).cuenta === undefined);
  t('L11 cumpleaños: niente lettera', corre({ body: { parcial: 0, monto: undefined }, pieno: 40000, cu: { aut_uid: 'y' } }).cuenta === undefined);
  t('L11 «Otro monto»: niente lettera', corre({ body: { parcial: 0, monto: undefined }, pieno: 40000, om: { tot0: 40000, monto: 38000, pin: '0', motivo: 'm' } }).cuenta === undefined);
  t('L11 FAM: niente lettera (e il monto resta 0)', (() => { const o = corre({ body: { parcial: 0, monto: undefined }, pieno: 40000, fa: { aut_uid: 'f', consumo_tot: 40000 } }); return o.cuenta === undefined && o.monto === 0; })());
  t('L11 nessuna lettera scelta ⇒ il corpo non ha il campo', !('cuenta' in corre({ lettera: '' })));
  t('L11b D1: con la lettera partono le chiavi delle righe di quella cuenta (`cuenta_lin`)', (() => { const o = corre({ righe: () => [0, 2], linee: () => [{ _k: 'p1#0', p: 9000 }, { _k: 'p1#1', p: 1 }, { _k: 'p2#0', p: 6000 }] }); return o.cuenta === 'A' && JSON.stringify(o.cuenta_lin) === '["p1#0","p2#0"]'; })());
  t('L11b una riga di A senza chiave (conto dal bordo, pedido senza uuid) ⇒ né lettera né chiavi', (() => { const o = corre({ righe: () => [0, 1], linee: () => [{ _k: 'p1#0', p: 9000 }, { p: 6000 }] }); return !('cuenta' in o) && !('cuenta_lin' in o); })());
  t('L11b la stessa riga due volte (pedido in mios e por_limpiar) ⇒ la chiave una volta sola', (() => { const o = corre({ righe: () => [0, 1], linee: () => [{ _k: 'p1#0', p: 7500 }, { _k: 'p1#0', p: 7500 }] }); return o.cuenta === 'A' && JSON.stringify(o.cuenta_lin) === '["p1#0"]'; })());
  t('L11b più di 60 righe ⇒ né lettera né chiavi (il tetto del bordo)', (() => { const ls = Array.from({ length: 61 }, (_, i) => ({ _k: 'p' + i + '#0', p: 1 })); const o = corre({ righe: () => ls.map((_, i) => i), linee: () => ls }); return !('cuenta' in o) && !('cuenta_lin' in o); })());
  t('L11b la guardia del monto toglie anche le chiavi', (() => { const o = corre({ body: { monto: 13500 } }); return !('cuenta' in o) && !('cuenta_lin' in o); })());
}
// ─── la spinta locale dopo una parte accettata ───
{
  const e = cut('snCobroEnvia');
  t('L12 dopo una parte accettata (non dedup) la cuenta vale subito su questo telefono, solo a leve accese', /if \(b\.body\.cuenta && snSepOn\(\)\) \{ if \(!Array\.isArray\(_xm\.pagosSrv\)\) _xm\.pagosSrv = \[\]; _xm\.pagosSrv\.push\(\{ uid: String\(b\.body\.pago_uid \|\| ''\), monto: Math\.round\(Number\(_mo\) \|\| 0\), ts: Date\.now\(\), cuenta: b\.body\.cuenta, lin: \(b\.body\.cuenta_lin \|\| \[\]\)\.slice\(\) \}\); \}/.test(e)
    && e.indexOf('if (!_dupP && _xm && _xm.m) {') >= 0 && e.indexOf('_xm.pagosSrv.push') > e.indexOf('if (!_dupP && _xm && _xm.m) {'));
}
// ─── D1 del banco 57/3, da capo a fondo: le righe VERE di vvAplica (mios + por_limpiar), il corpo VERO, il bordo VERO, la vista VERA ───
{
  const rA = src.indexOf("  [].concat(v.mios || [], v.por_limpiar || []).forEach(function (it) {\n    var x = mapa[String(it.mesa)]; if (!x || x._linDaConto) return;");
  const rowsPz = rA >= 0 ? cutFrom(src, src.slice(rA, rA + 120)) + ');' : '';
  const righeV = new Function('v', 'mapa', 'snSepOn', 'snLapideContraddice', 'snPlatoDe', cut('snCtaDe') + '\n' + rowsPz + '\nreturn mapa;');
  const it = (u, items) => ({ uuid: u, mesa: '12', items_json: JSON.stringify(items) });
  const P1 = [{ nombre: 'Lomo', precio: 9000, persona: 1 }, { nombre: 'Jugo', precio: 6000, persona: 1 }, { nombre: 'Pizza', precio: 14000, persona: 2 }, { nombre: 'Cerveza', precio: 11000, persona: 2 }];
  const P2 = [{ nombre: 'Postre', precio: 5000, persona: 1 }];
  const SNo = { separar: true, sepCuenta: true };
  const mondo = (v, pagos) => { const mapa = righeV(v, { '12': { m: '12', lin: [], tot: 0 } }, () => true, () => false, () => '');
    vista(['12'], mapa, pagos ? { '12': { pagado_seduta: pagos.reduce((a, p) => a + p.monto, 0), pagos } } : {}, () => true); return mapa['12']; };
  const funz = (x, sel) => new Function('X', 'L', 'CB', 'SN', 'c1', 'P', code + '\nreturn { chips: snCteChips, alt: snCteAltroTel, righe: snCteRighe, letras: snCteLetrasSel, pieno: snCtePieno };')(() => x, () => x.lin, { pagos: [] }, SNo, () => ({ sel, modo: 'mio' }), P);
  const nomi = (x, f, c) => f.righe(c).map((i) => x.lin[i]._n);
  const paga = (x, monto, uid, ts) => { const sel = funz(x, []).righe('A'); const f = funz(x, sel);
    const body = correG({ lettera: f.letras, pieno: f.pieno, righe: f.righe, linee: () => x.lin, body: { monto } });
    return { body, pago: bordo({ uid, monto, ts, payload: body }, true) }; };
  const v1 = { mios: [it('p1', P1)], por_limpiar: [] };
  const x1 = mondo(v1, null);
  const K1 = x1.lin.map((l) => l._k);
  t('D1a le righe di vvAplica portano la chiave uuid.impronta#n (leve accese), tutte diverse, nella forma del bordo', K1.every((k) => /^p1\.[0-9a-z]{1,7}#0$/.test(k)) && new Set(K1).size === 4, K1);
  const g1 = paga(x1, 15000, 'u1', 1);
  t('D1b A paga 15.000 con la lettera: il corpo porta cuenta A e le chiavi di Lomo e Jugo, il bordo le rende', g1.body.cuenta === 'A' && JSON.stringify(g1.body.cuenta_lin) === JSON.stringify([K1[0], K1[1]]) && JSON.stringify(g1.pago.lin) === JSON.stringify([K1[0], K1[1]]), g1);
  const v2 = { mios: [it('p2', P2)], por_limpiar: [it('p1', P1)] };   // il primo pedido entregado (por_limpiar, DOPO mios) + il Postre nuovo di A
  const x2 = mondo(v2, [g1.pago]); const f2 = funz(x2, []);
  t('D1c l\'ordine di L() è cambiato: il Postre è in testa', x2.lin[0]._n === 'Postre');
  t('D1c dopo entregado + Postre: da pagare di A è SOLO il Postre (Lomo e Jugo restano pagati), nessun avviso', JSON.stringify(nomi(x2, f2, 'A')) === '["Postre"]' && f2.alt() === 0 && !/sin cuenta|otro teléfono/.test(f2.chips()), { daPagare: nomi(x2, f2, 'A'), alt: f2.alt() });
  t('D1c la cuenta B resta intera', JSON.stringify(nomi(x2, f2, 'B')) === '["Pizza","Cerveza"]');
  const g2 = paga(x2, 5000, 'u2', 2);
  t('D1d la lettera A riproposta vale 5.000 (il Postre), non 6.000: il corpo porta solo la chiave del Postre', g2.body.cuenta === 'A' && JSON.stringify(g2.body.cuenta_lin) === JSON.stringify([x2.lin[0]._k]) && /^p2\./.test(x2.lin[0]._k), g2.body);
  const x3 = mondo(v2, [g1.pago, g2.pago]); const f3 = funz(x3, []);
  t('D1d dopo i due pagos: nessuna riga di A da pagare, nessun avviso; B intera', f3.righe('A').length === 0 && f3.alt() === 0 && JSON.stringify(nomi(x3, f3, 'B')) === '["Pizza","Cerveza"]');
  const x4 = mondo({ mios: [], por_limpiar: [it('p2', P2), it('p1', P1)] }, [g2.pago, g1.pago]);   // un altro poll, altro ordine ancora, pagos rovesciati
  t('D1e qualunque ordine delle liste e dei pagos: lo stesso esito', funz(x4, []).righe('A').length === 0 && funz(x4, []).alt() === 0);
  const xs = righeV(v1, { '12': { m: '12', lin: [], tot: 0 } }, () => false, () => false, () => '')['12'];
  t('D1f leve spente: le righe non portano la chiave', xs.lin.length === 4 && xs.lin.every((l) => !('_k' in l)));
  // ─── D2 del banco giro 2: la correzione per riga toglie le righe a 0 e riscrive precio (numero) e id (stringa) ───
  const BIRRE = [{ id: 7, nombre: 'Cerveza', precio: '3500', persona: 2 }, { id: 7, nombre: 'Cerveza', precio: '3500', persona: 1 }, { id: 7, nombre: 'Cerveza', precio: '3500', persona: 2 }];
  const corregge = (items, k) => items.filter((_, j) => j !== k).map((i) => Object.assign({}, i, { id: String(i.id).trim(), precio: Number(i.precio), qty: 1 }));   // la forma di snCorrDopo / corrSostituisciPrepara
  const xb = mondo({ mios: [it('p1', BIRRE)], por_limpiar: [] }, null);
  const gb = paga(xb, 3500, 'ub', 1);
  const xb2 = mondo({ mios: [it('p1', corregge(BIRRE, 0))], por_limpiar: [] }, [gb.pago]); const fb2 = funz(xb2, []);
  t('D2a tre Cervezas (B, A, B), A paga la sua, il JL toglie la prima di B (precio e id riscritti): la birra di A resta pagata, quella di B da pagare, nessun avviso',
    gb.body.cuenta === 'A' && fb2.righe('A').length === 0 && JSON.stringify(fb2.righe('B').map((i) => xb2.lin[i].cta)) === '["B"]' && fb2.alt() === 0, { lin: gb.body.cuenta_lin, kDopo: xb2.lin.map((l) => l._k + ':' + l.cta), a: fb2.righe('A'), b: fb2.righe('B'), alt: fb2.alt() });
  const xb3 = mondo({ mios: [it('p1', corregge(BIRRE, 2))], por_limpiar: [] }, [gb.pago]); const fb3 = funz(xb3, []);
  t('D2a … e se il JL toglie l\'ultima di B: lo stesso', fb3.righe('A').length === 0 && fb3.righe('B').length === 1 && fb3.alt() === 0);
  const xb4 = mondo({ mios: [it('p1', corregge(BIRRE, 1))], por_limpiar: [] }, [gb.pago]); const fb4 = funz(xb4, []);
  t('D2b il JL toglie proprio la birra di A dopo il pago: niente segnato, l\'avviso dice $3.500 (mai una birra di B pagata)', fb4.righe('B').length === 2 && fb4.alt() === 3500, { b: fb4.righe('B'), alt: fb4.alt() });
  // la cintura, su pagos fabbricati (le chiavi del pago che cadono su righe sbagliate)
  r = scena({ lin: lin(), pagadoSrv: 25000, pagos: [pagoBordo('u1', 25000, 1, 'A', true, ['p1#1'])] });
  t('D2c cintura: la chiave del pago cade su una riga di B (somma = monto): niente segnato, avviso $25.000', !r.pag(0) && !r.pag(1) && r.alt() === 25000);
  r = scena({ lin: lin(), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A', true, ['p1#0', 'p9#0'])] });
  t('D2d cintura: due chiavi, una sola riga trovata (somma = monto): niente segnato, avviso $15.000', !r.pag(0) && r.alt() === 15000);
  r = scena({ lin: lin().concat([lin()[0]]), pagadoSrv: 30000, pagos: [pagoBordo('u1', 30000, 1, 'A', true, ['p1#0'])] });
  t('D2e lo stesso pedido in mios e por_limpiar (due righe, una chiave): la chiave conta una volta, tutte e due segnate', r.pag(0) && r.pag(2) && r.alt() === 0);
  const QA = [{ id: 7, nombre: 'Cerveza', precio: 3500, persona: 1, qty: 2 }, { id: 8, nombre: 'Pizza', precio: 14000, persona: 2 }];
  const xq = mondo({ mios: [it('p1', QA)], por_limpiar: [] }, null); const gq = paga(xq, 7000, 'uq', 1);
  const xq2 = mondo({ mios: [it('p1', [Object.assign({}, QA[0], { qty: 1 }), QA[1]])], por_limpiar: [] }, [gq.pago]); const fq2 = funz(xq2, []);
  t('D2f una unità tolta dalla riga di A dopo il pago (qty 2 → 1): la chiave resta, la somma no ⇒ niente segnato, l\'avviso dice $7.000', gq.body.cuenta === 'A' && xq2.lin[0]._k === xq.lin[0]._k && fq2.righe('A').length === 1 && fq2.alt() === 7000, { k: [xq.lin[0]._k, xq2.lin[0]._k], alt: fq2.alt() });
  const xp = mondo({ mios: [it('p1', [{ id: 1, nombre: 'Agua', p: 2000, persona: 1 }, { id: 2, nombre: 'Té', precio: 2000, persona: 1 }])], por_limpiar: [] }, null);
  const xp2 = mondo({ mios: [it('p1', [{ id: '1', nombre: 'Agua', p: 2000, precio: 2000, persona: 1, qty: 1 }, { id: ' 2 ', nombre: 'Té', precio: '2000', persona: 1 }])], por_limpiar: [] }, null);
  t('D2g l\'impronta non cambia quando la correzione riscrive id (numero → stringa, spazi) e precio (da `p`, stringa → numero), né per qty/espera', JSON.stringify(xp.lin.map((l) => l._k)) === JSON.stringify(xp2.lin.map((l) => l._k)), [xp.lin.map((l) => l._k), xp2.lin.map((l) => l._k)]);
}
// ─── la leva: snPmLeva come levaLocali del bordo ───
{
  const pm = new Function('VV', cut('snPmLeva') + '\nreturn snPmLeva;')({ LOCAL: 'BKS' });
  t('L13 SN.sepCuenta = snPmLeva(leva(\'separar_cuenta_pago_on\')) e snPmLeva = levaLocali ("", "0", "FALSE", altri locali spenta; "BKS", "1", "TRUE" accesa)',
    src.includes("SN.sepCuenta = snPmLeva(leva('separar_cuenta_pago_on'));") && ['', '0', 'FALSE', ' false ', 'RSC', null].every((v) => pm(v) === false) && ['BKS', '1', 'TRUE', 'bks', 'RSC,BKS'].every((v) => pm(v) === true));
  t('L13 SN.separar resta snSoloPlazaLeva(leva(\'separar_cuentas_on\')), come nella .137', src.includes("SN.separar = snSoloPlazaLeva(leva('separar_cuentas_on'));"));
}
// ─── leva spenta = la .137 ───
let s0 = '';
try { s0 = execFileSync('git', ['-C', ROOT, 'show', BASE + ':sala_nueva.html'], { maxBuffer: 64 * 1024 * 1024 }).toString('utf8').replace(/\r\n/g, '\n'); } catch (e) { console.log('non gira qui: la .137 non si legge da git'); }
if (s0) {
  t('S0 la base è la .137', /<meta name="ver" content="sala_nueva v0\.15\.98\.137/.test(s0));
  const code0 = ['lineaPagata', 'snCteRighe', 'snCteAltroTel', 'snCteJunta', 'snCteChips', 'snCteTitolo'].map((n) => cutIn(s0, n)).join('\n');
  const vA0 = s0.indexOf("  orden.forEach(function (k) { var x = mapa[k], pg = Math.round(parseFloat((_mp[k] || {}).pagado_seduta) || 0);");
  const vista0 = new Function('orden', 'mapa', '_mp', s0.slice(vA0, s0.indexOf('\n', s0.indexOf('x.pagadoSrv = pg; });', vA0))) + '\nreturn mapa;');
  let seed = 241, uguali = 0, tot = 0; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  for (let k = 0; k < 600; k++) {
    const L0 = []; const n = 1 + Math.floor(rnd() * 6);
    for (let i = 0; i < n; i++) L0.push(Object.assign({ n: 'p' + i, p: pick([0, 2000, 3000, 9500, 15000]) }, rnd() < 0.8 ? { cta: pick(['A', 'B', 'C']) } : {}));
    const pagos = rnd() < 0.7 ? [pagoBordo('u1', pick([3000, 15000, 9000]), 1, pick(['A', 'B', null])), pagoBordo('u2', pick([2000, 9500]), 2, pick(['A', null]))] : null;
    const pagadoSrv = pagos ? pagos.reduce((a, p) => a + p.monto, 0) : pick([0, 5000]);
    const sel = L0.map((_, i) => i).filter(() => rnd() < 0.5);
    const cbPagos = rnd() < 0.3 ? [{ pieno: 3000, lines: [0] }] : [];
    for (const sep of [false]) for (const sepC of [false, true]) {
      tot++;
      const SNo = { separar: sep, sepCuenta: sepC };
      const mp = { '12': Object.assign({ pagado_seduta: pagadoSrv }, pagos ? { pagos } : {}) };
      const x1 = vista(['12'], { '12': { m: '12', lin: structuredClone(L0), tot: 0 } }, mp, () => !!(SNo.separar && SNo.sepCuenta))['12'];
      const x0 = vista0(['12'], { '12': { m: '12', lin: structuredClone(L0), tot: 0 } }, mp)['12'];
      const f1 = new Function('X', 'L', 'CB', 'SN', 'c1', 'P', code + '\nreturn [snCteChips(), snCteTitolo(), snCteAltroTel(), L().map(function(_, i){ return lineaPagata(i); }), snCteRighe("A"), snCteLetrasSel()];')(() => x1, () => x1.lin, { pagos: cbPagos }, SNo, () => ({ sel, modo: 'mio' }), P);
      const f0 = new Function('X', 'L', 'CB', 'SN', 'c1', 'P', code0 + '\nreturn [snCteChips(), snCteTitolo(), snCteAltroTel(), L().map(function(_, i){ return lineaPagata(i); }), snCteRighe("A"), ""];')(() => x0, () => x0.lin, { pagos: cbPagos }, SNo, () => ({ sel, modo: 'mio' }), P);
      if (JSON.stringify(f1) === JSON.stringify(f0) && JSON.stringify(x1) === JSON.stringify(x0)) uguali++;
    }
  }
  t('S1 separar_cuentas_on spenta (con la leva del bordo spenta o accesa), 600 scene: chip, titolo, avviso, lineaPagata, righe, lettera e la mesa della vista = la .137 · ' + uguali + '/' + tot, uguali === tot);
  // il testo: tolte le righe di #24, il file è la .137 (tranne meta e SN_VER)
  const a = src.split('\n'), b = s0.split('\n');
  const tolteA = a.filter((l) => !b.includes(l)), tolteB = b.filter((l) => !a.includes(l));
  const atteseB = tolteB.every((l) => /<meta name="ver"|return 'sala_nueva v0\.15\.98\.137'|^function lineaPagata|^  if \(!\(typeof SN !== 'undefined' && SN && SN\.separar\) \|\| snCteJunta\(\)\)|Ya se pagaron ' \+ P\(alt\)|^    if \(!_dupP && _xm && _xm\.m\) \{ _xm\.tot|^    arr\.forEach\(function \(i\) \{$/.test(l));
  t('S2 le righe della .137 che cambiano sono solo: meta, SN_VER, lineaPagata, i due cancelli delle chip/titolo, il testo dell\'avviso, la riga della parte accettata, la firma del giro delle righe in vvAplica (+ l\'indice)', atteseB && tolteB.length === 7, tolteB.map((l) => l.slice(0, 80)));
  t('S3 la versione: meta e SN_VER dicono la .138', /<meta name="ver" content="sala_nueva v0\.15\.98\.138/.test(src) && src.includes("return 'sala_nueva v0.15.98.138'"));
  // [D1] le righe nuove che non nominano snSepOn: sono dentro funzioni che partono con `if (!snSepOn()) return` (snCtePagateSrv) o dietro `_ctaL`, che è '' a leve spente (snCteLetrasSel)
  const RE4 = /snSepOn|^\s*\/\*|^\s{2,}[^ ].*\*\/\s*$|^   |^function snCte|^function snSepOn|SN\.sepCuenta|<meta name="ver"|return 'sala_nueva v0\.15\.98\.138'|^  var (s|cs|scelte|coperte|x|_seg) |^  if \((scelte|!s|!snSepOn)|^  return |^  ps\.forEach\(function \(p\) \{ if \(!p \|\||^    var ii = \[\], s = 0;$|^    for \(var i = 0; i < lin\.length; i\+\+\) \{ var l = lin\[i\]; if \(l && typeof l\._k|^    if \(ii\.length && s === |^  \} catch|var _ctaL = _fa|_ctaK|if \(_ctaL\) \{ b\.body\.cuenta = _ctaL; b\.body\.cuenta_lin = _ctaK; \}|if \(b\.body\.cuenta && \(b\.body\.monto_manual|_xm\.pagosSrv|^    if \(!_dupP && _xm && _xm\.m\) \{ _xm\.tot = Math\.max\(0, Math\.round\(_xm\.tot \|\| 0\) - _mo\); _xm\.pagadoSrv = \(_xm\.pagadoSrv \|\| 0\) \+ _mo;$|Hay ' \+ P\(alt\)|^    arr\.forEach\(function \(i, _ix\) \{$/;
  t('S4 le righe aggiunte sono tutte dietro snSepOn (o sono commenti, firme di funzione e la lettura delle leve)', tolteA.every((l) => RE4.test(l)), tolteA.filter((l) => !RE4.test(l)).map((l) => l.slice(0, 90)));
  // il corpo del pago a leva spenta: snCteLetrasSel vero dà '' ⇒ il pezzo di snCobrarVivo non aggiunge niente
  t('S5 a separar spenta il corpo del pago non ha `cuenta` (snCteLetrasSel vero = «»)', scena({ lin: lin(), sel: [0], sep: false, sepC: true }).letras() === '' && scena({ lin: lin(), sel: [0], sep: false, sepC: false }).letras() === '');
  t('S6 a separar spenta la vista non porta pagosSrv', !('pagosSrv' in scena({ lin: lin(), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A')], sep: false }).x));
}
// ─── tocca solo sala_nueva e i suoi smoke ───
try {
  const f = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE], { maxBuffer: 1 << 24 }).toString('utf8').trim().split('\n').filter(Boolean);
  const u = execFileSync('git', ['-C', ROOT, 'ls-files', '--others', '--exclude-standard'], { maxBuffer: 1 << 24 }).toString('utf8').trim().split('\n').filter(Boolean);
  const tutti = f.concat(u);
  t('S7 il ramo tocca solo sala_nueva.html e lo smoke', tutti.every((p) => p === 'sala_nueva.html' || /^smoke_sepcuenta_16DIC2026\.mjs$/.test(p)), tutti);
} catch (e) { console.log('non gira qui: git diff'); }
console.log(`${ok}/${ok + ko} · ${ko ? 'ROSSO' : 'VERDE'}${MUT ? ' · mutante ' + MUT : ''}`); process.exit(ko ? 1 : 0);
