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
if (MUT === 4) mS('var v = Math.round(Number(l.p) || 0); if (v > resta) break;', 'var v = Math.round(Number(l.p) || 0); if (v > resta) continue;');   // salta la riga che non entra
if (MUT === 5) mS('    .sort(function (a, b) { return (Number(a.ts) || 0) - (Number(b.ts) || 0); })\n', '');                         // niente ordine di tempo
if (MUT === 6) mS("var _seg = snCtePagateSrv(), _lin = L(); Object.keys(_seg).forEach(function (i) { var l = _lin[+i]; if (l) mio += Math.round(Number(l.p) || 0); });", "(((X() || {}).pagosSrv) || []).forEach(function (p) { if (p && p.cuenta) mio += Math.round(Number(p.monto) || 0); });");   // l'avviso conta il monto delle lettere
if (MUT === 7) mS("  if (snSepOn()) orden.forEach(function (k) { var x = mapa[k], _pl", "  if (true) orden.forEach(function (k) { var x = mapa[k], _pl");   // la vista porta pagosSrv anche spenta
if (MUT === 8) mS("SN.sepCuenta = snPmLeva(leva('separar_cuenta_pago_on'));", "SN.sepCuenta = snSoloPlazaLeva(leva('separar_cuenta_pago_on'));");   // la leva letta diversa dal bordo
if (MUT === 9) mS("var _ctaL = _fa ? '' : snCteLetrasSel(),", "var _ctaL = snCteLetrasSel(),");                                   // la FAM porta la lettera: EQUIVALENTE (la FAM mette monto_manual e la guardia toglie la lettera); tenuto per il banco
function cutFrom(text, head) { const a = text.indexOf(head); if (a < 0) return null;
  let j = text.indexOf('{', a), d = 0; for (; j < text.length; j++) { if (text[j] === '{') d++; else if (text[j] === '}') { d--; if (!d) break; } } return text.slice(a, j + 1); }
const cutIn = (t, n) => cutFrom(t, 'function ' + n + '(') || cutFrom(t, 'function ' + n + ' (') || '';
const cut = (n) => cutIn(src, n);
let ok = 0, ko = 0; const t = (n, c, x) => { if (c) { ok++; console.log('🟢 ' + n); } else { ko++; console.log('❌ ' + n + (x === undefined ? '' : ' ' + String(JSON.stringify(x)).slice(0, 300))); } };

const names = ['snSepOn', 'lineaPagata', 'snCtePagateSrv', 'snCteRighe', 'snCteLetrasSel', 'snCtePieno', 'snCteAltroTel', 'snCteJunta', 'snCteChips', 'snCteTitolo'];
const code = names.map((n) => cut(n)).join('\n');
// il bordo VERO del ramo
const reLine = (bsrc.match(/export const CUENTA_PAGO_RE = [^;]+;/) || [''])[0].replace('export ', '');
const voce = (cutFrom(bsrc, 'export function pagoSedutaVoce(') || '').replace('export ', '');
const bordo = voce ? new Function(reLine + '\n' + voce + '\nreturn pagoSedutaVoce;')() : null;
t('il bordo vero: borde v0.223.49-separar con pagoSedutaVoce e CUENTA_PAGO_RE /^[A-Z]$/', /borde v0\.223\.49-separar/.test(bsrc) && !!bordo && /\/\^\[A-Z\]\$\//.test(reLine));
// la vista VERA: il pezzo di vvAplica che legge mesas_pagadas (pagado_seduta + la riga nuova dei pagos)
const vA = src.indexOf("  orden.forEach(function (k) { var x = mapa[k], pg = Math.round(parseFloat((_mp[k] || {}).pagado_seduta) || 0);");
const vZ = src.indexOf('\n', src.indexOf('x.pagosSrv =', vA));
const vistaPz = vA >= 0 && vZ > vA ? src.slice(vA, vZ) : '';
const vista = new Function('orden', 'mapa', '_mp', 'snSepOn', vistaPz + '\nreturn mapa;');
t('i pezzi ci sono (funzioni · bordo · vista)', names.every((n) => cut(n)) && !!voce && !!vistaPz && /pagosSrv/.test(vistaPz), names.filter((n) => !cut(n)));

const pagoBordo = (uid, monto, ts, cuenta, lever = true) => bordo({ uid, monto, ts, payload: cuenta == null ? {} : { cuenta } }, lever);
const P = (n) => '$' + Number(n).toLocaleString('es-CL');
function scena({ lin, pagadoSrv = 0, pagos = null, sep = true, sepC = true, sel = [], modo = 'mio', juntas = null, cbPagos = [] }) {
  const mp = { '12': Object.assign({ pagado_seduta: pagadoSrv }, pagos ? { pagos } : {}) };
  const SN = { separar: sep, sepCuenta: sepC };
  const sepOn = () => !!(SN.separar && SN.sepCuenta);
  const x = vista(['12'], { '12': { m: '12', lin, tot: 0, juntas } }, pagadoSrv || pagos ? mp : {}, sepOn)['12'];
  const f = new Function('X', 'L', 'CB', 'SN', 'c1', 'P', code + '\nreturn { chips: snCteChips, alt: snCteAltroTel, pag: lineaPagata, righe: snCteRighe, letras: snCteLetrasSel, tit: snCteTitolo, pieno: snCtePieno, on: snSepOn };');
  const r = f(() => x, () => x.lin, { pagos: cbPagos }, SN, () => ({ sel, modo }), P); r.x = x; return r;
}
const lin = () => [{ n: 'Pizza', p: 15000, cta: 'A' }, { n: 'Pasta', p: 25000, cta: 'B' }];
let r;
// ─── la cura sul cammino vivo (🍳 V4 e V5 del 30-nov) ───
r = scena({ lin: lin(), sepC: false }); t('L1 senza SEPARAR_CUENTA_PAGO_ON: niente chip, titolo «Lo mío»', r.chips() === '' && r.tit() === 'Lo mío');
r = scena({ lin: lin() }); t('L2 chips A e B attive, nessun avviso', /onclick="snCteTocca\('A'\)"/.test(r.chips()) && /onclick="snCteTocca\('B'\)"/.test(r.chips()) && !/sin cuenta/.test(r.chips()));
r = scena({ lin: lin(), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A')] });
t('L3 V5: la cuenta A pagata non si rioffre (anche da un altro telefono o dopo un ricarico)', /disabled>Cuenta A/.test(r.chips()) && r.righe('A').length === 0 && r.pag(0) === true);
t('L3 V4: nessun avviso falso', !/sin cuenta|otro teléfono/.test(r.chips()) && r.alt() === 0);
t('L3 la B resta da pagare', r.righe('B').length === 1 && r.pag(1) === false);
r = scena({ lin: lin().concat([{ n: 'Café', p: 3000, cta: 'A' }]), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A')] });
t('L4 un pedido nuovo di A DOPO il pago resta da pagare', r.pag(0) === true && r.pag(2) === false && JSON.stringify(r.righe('A')) === '[2]');
r = scena({ lin: lin(), pagadoSrv: 10000, pagos: [pagoBordo('u2', 10000, 1, null)] });
t('L5 10.000 senza cuenta (righe sciolte, QR, Fintoc): avviso $10.000, nessuna riga segnata', /Hay \$10\.000 pagados sin cuenta/.test(r.chips()) && r.alt() === 10000 && !r.pag(0) && !r.pag(1));
r = scena({ lin: lin(), pagadoSrv: 25000, pagos: [pagoBordo('u1', 15000, 1, 'A'), pagoBordo('u2', 10000, 2, null)] });
t('L6 A pagata + 10.000 senza cuenta', r.pag(0) === true && r.alt() === 10000);
r = scena({ lin: lin(), pagadoSrv: 9000, pagos: [pagoBordo('u1', 9000, 1, 'A')] });
t('L7 9.000 su una riga da 15.000: non pagata, avviso $9.000', r.pag(0) === false && r.alt() === 9000);
r = scena({ lin: [{ n: 'Pizza', p: 15000, cta: 'A' }, { n: 'Café', p: 3000, cta: 'A' }], pagadoSrv: 3000, pagos: [pagoBordo('u1', 3000, 1, 'A')] });
t('L7b ci si ferma alla prima riga che non entra (3.000 con A = [15.000, 3.000]: niente)', r.pag(0) === false && r.pag(1) === false);
r = scena({ lin: [{ n: 'Pizza', p: 15000, cta: 'A' }, { n: 'Café', p: 3000, cta: 'A' }], pagadoSrv: 18000, pagos: [pagoBordo('u2', 3000, 20, 'A'), pagoBordo('u1', 15000, 10, 'A')] });
t('L7c due pagos di A fuori ordine: si leggono per tempo, tutte e due pagate', r.pag(0) === true && r.pag(1) === true && r.alt() === 0);
r = scena({ lin: [{ n: 'Lomo', p: 9500, cta: 'A' }, { n: 'Jugo', p: 6000, cta: 'A' }, { n: 'Pasta', p: 25000, cta: 'B' }], pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A')] });
t('L7d 🍳 E6: Lomo pagato, Jugo offerto, l\'avviso dice lo scarto $5.500', r.pag(0) === true && r.pag(1) === false && r.alt() === 5500 && /Hay \$5\.500 pagados sin cuenta/.test(r.chips()));
// ─── le lettere della scelta ───
t('L8 tutta A ⇒ «A»', scena({ lin: lin(), sel: [0] }).letras() === 'A');
t('L8 A e B insieme ⇒ «» (contratto: una lettera sola)', scena({ lin: lin(), sel: [0, 1] }).letras() === '');
t('L8 righe sciolte ⇒ «»', scena({ lin: lin().concat([{ n: 'Té', p: 2000, cta: 'B' }]), sel: [0, 1] }).letras() === '');
t('L8 «Sin cuenta» ⇒ «»', scena({ lin: lin().concat([{ n: 'Agua', p: 2000 }]), sel: [2] }).letras() === '');
t('L8 separar spento ⇒ «»', scena({ lin: lin(), sel: [0], sep: false }).letras() === '');
t('L8 leva bordo spenta ⇒ «»', scena({ lin: lin(), sel: [0], sepC: false }).letras() === '');
t('L8 modo partes / todo ⇒ «»', scena({ lin: lin(), sel: [0], modo: 'partes' }).letras() === '' && scena({ lin: lin(), sel: [0], modo: 'todo' }).letras() === '');
t('L8 junta ⇒ «»', scena({ lin: lin(), sel: [0], juntas: ['13'] }).letras() === '');
t('L8 A con una riga già pagata: la lettera vuole le righe RIMASTE di A', (() => { const rr = scena({ lin: lin().concat([{ n: 'Café', p: 3000, cta: 'A' }]), pagadoSrv: 15000, pagos: [pagoBordo('u1', 15000, 1, 'A')], sel: [2] }); return rr.letras() === 'A' && rr.pieno('A') === 3000; })());
// ─── il contratto col bordo VERO ───
t('L9 il bordo conserva «A», non senza la sua leva, scarta «AB»', pagoBordo('u', 1, 1, 'A').cuenta === 'A' && pagoBordo('u', 1, 1, 'A', false).cuenta === undefined && pagoBordo('u', 1, 1, 'AB').cuenta === undefined);
r = scena({ lin: lin(), pagadoSrv: 40000, pagos: [pagoBordo('u3', 40000, 1, 'AB')] });
t('L9 «AB» scartata dal bordo ⇒ niente pagato per indovinare, avviso $40.000', !r.pag(0) && !r.pag(1) && r.alt() === 40000);
// ─── il pezzo VERO di snCobrarVivo, dalla lettera fino al voucher ───
{
  const a1 = src.indexOf("  var _ctaL = "), z1 = src.indexOf('  var _vc = snVouCampi(med, partes);');
  const pz = a1 > 0 && z1 > a1 ? src.slice(a1, z1) : '';
  t('L10 il pezzo del corpo c\'è, dopo snPagoBody e prima del voucher', !!pz && /monto_manual/.test(pz) && src.indexOf('var b = snPagoBody(x,') < a1);
  const corre = ({ lettera = 'A', pieno = 15000, fa = null, cu = null, da = null, om = null, body = null }) => {
    const b = { ok: true, body: Object.assign({ monto: 15000, parcial: 1, consumo: 40000 }, body || {}) };
    const fn = new Function('b', '_fa', 'partes', 'x', 'med', '_pz', 'm', '_cero', 'snCteLetrasSel', 'snCtePieno', 'snCumpleAutX', 'snDtoAutX', 'snOmX', 'SNOMA', 'cons', 'SN_MEDIO', 'SN_MEDIO_CERO', 'snFlashFermo', 'pinta', 'P',
      pz + '\nreturn b.body;');
    return fn(b, fa, null, { tot: 40000 }, 'Debito', 15000, '12', false, () => lettera, () => pieno, () => cu, () => da, () => om, null, (v) => Math.round(v * 0.9), {}, 'descuento', () => {}, () => {}, P) || {};
  };
  t('L11 «Lo mío» = tutta A al pieno: la lettera parte', corre({}).cuenta === 'A');
  t('L11 monto diverso dal pieno delle righe di A (sconto, resto più piccolo): niente lettera', corre({ body: { monto: 13500 } }).cuenta === undefined);
  t('L11 pago intero senza monto, consumo = il pieno di A (A è tutto il resto): la lettera parte', corre({ pieno: 40000, body: { monto: undefined, parcial: undefined } }).cuenta === 'A');
  t('L11 descuento del JL: niente lettera', corre({ body: { parcial: 0, monto: undefined }, pieno: 40000, da: { monto: 36000, aut_uid: 'x', consumo_tot: 40000 } }).cuenta === undefined);
  t('L11 cumpleaños: niente lettera', corre({ body: { parcial: 0, monto: undefined }, pieno: 40000, cu: { aut_uid: 'y' } }).cuenta === undefined);
  t('L11 «Otro monto»: niente lettera', corre({ body: { parcial: 0, monto: undefined }, pieno: 40000, om: { tot0: 40000, monto: 38000, pin: '0', motivo: 'm' } }).cuenta === undefined);
  t('L11 FAM: niente lettera (e il monto resta 0)', (() => { const o = corre({ body: { parcial: 0, monto: undefined }, pieno: 40000, fa: { aut_uid: 'f', consumo_tot: 40000 } }); return o.cuenta === undefined && o.monto === 0; })());
  t('L11 nessuna lettera scelta ⇒ il corpo non ha il campo', !('cuenta' in corre({ lettera: '' })));
}
// ─── la spinta locale dopo una parte accettata ───
{
  const e = cut('snCobroEnvia');
  t('L12 dopo una parte accettata (non dedup) la cuenta vale subito su questo telefono, solo a leve accese', /if \(b\.body\.cuenta && snSepOn\(\)\) \{ if \(!Array\.isArray\(_xm\.pagosSrv\)\) _xm\.pagosSrv = \[\]; _xm\.pagosSrv\.push\(\{ uid: String\(b\.body\.pago_uid \|\| ''\), monto: Math\.round\(Number\(_mo\) \|\| 0\), ts: Date\.now\(\), cuenta: b\.body\.cuenta \}\); \}/.test(e)
    && e.indexOf('if (!_dupP && _xm && _xm.m) {') >= 0 && e.indexOf('_xm.pagosSrv.push') > e.indexOf('if (!_dupP && _xm && _xm.m) {'));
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
  const atteseB = tolteB.every((l) => /<meta name="ver"|return 'sala_nueva v0\.15\.98\.137'|^function lineaPagata|^  if \(!\(typeof SN !== 'undefined' && SN && SN\.separar\) \|\| snCteJunta\(\)\)|Ya se pagaron ' \+ P\(alt\)|^    if \(!_dupP && _xm && _xm\.m\) \{ _xm\.tot/.test(l));
  t('S2 le righe della .137 che cambiano sono solo: meta, SN_VER, lineaPagata, i due cancelli delle chip/titolo, il testo dell\'avviso, la riga della parte accettata', atteseB && tolteB.length === 7, tolteB.map((l) => l.slice(0, 80)));
  t('S3 la versione: meta e SN_VER dicono la .138', /<meta name="ver" content="sala_nueva v0\.15\.98\.138/.test(src) && src.includes("return 'sala_nueva v0.15.98.138'"));
  t('S4 le righe aggiunte sono tutte dietro snSepOn (o sono commenti, firme di funzione e la lettura delle leve)', tolteA.every((l) => /snSepOn|^\s*\/\*|^\s{2,}[^ ].*\*\/\s*$|^   |^function snCte|^function snSepOn|SN\.sepCuenta|<meta name="ver"|return 'sala_nueva v0\.15\.98\.138'|^  var (s|cs|scelte|coperte|x|_seg) |^  if \((scelte|!s|!snSepOn)|^  return |^    \.(sort|forEach)|^  ps\.filter|^      for \(var i|^        var v = |^  \} catch|var _ctaL = _fa|if \(b\.body\.cuenta && \(b\.body\.monto_manual|_xm\.pagosSrv|^    if \(!_dupP && _xm && _xm\.m\) \{ _xm\.tot = Math\.max\(0, Math\.round\(_xm\.tot \|\| 0\) - _mo\); _xm\.pagadoSrv = \(_xm\.pagadoSrv \|\| 0\) \+ _mo;$|Hay ' \+ P\(alt\)/.test(l)), tolteA.filter((l) => !/snSepOn|^\s*\/\*|^\s{2,}[^ ].*\*\/\s*$|^   |^function snCte|^function snSepOn|SN\.sepCuenta|<meta name="ver"|return 'sala_nueva v0\.15\.98\.138'|^  var (s|cs|scelte|coperte|x|_seg) |^  if \((scelte|!s|!snSepOn)|^  return |^    \.(sort|forEach)|^  ps\.filter|^      for \(var i|^        var v = |^  \} catch|var _ctaL = _fa|if \(b\.body\.cuenta && \(b\.body\.monto_manual|_xm\.pagosSrv|^    if \(!_dupP && _xm && _xm\.m\) \{ _xm\.tot = Math\.max\(0, Math\.round\(_xm\.tot \|\| 0\) - _mo\); _xm\.pagadoSrv = \(_xm\.pagadoSrv \|\| 0\) \+ _mo;$|Hay ' \+ P\(alt\)/.test(l)).map((l) => l.slice(0, 90)));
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
