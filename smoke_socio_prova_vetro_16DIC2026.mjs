// [16-dic · PROGRAMMATRICE #125 · vertice 15:50 · sala_nueva v0.15.98.139 + jl v0.6.105] smoke della PRIMA testa (l'autrice) di SOCIO_PROVA_MESAS nel vetro:
// le funzioni VERE estratte per nome dai due file del ramo e da quelli della base (git show <base>:file), con stub di X/CB/esc/fetch.
// «Leva vuota = vetro di ieri» si prova confrontando l'uscita del ramo con quella della base sugli stessi mondi. Non è il banco.
// Uso: node smoke_socio_prova_vetro_16DIC2026.mjs [--base=9c07e74] [--mut=N]
import fs from 'fs'; import { execFileSync } from 'child_process';
const BASE = (process.argv.find((a) => a.startsWith('--base=')) || '--base=9c07e74').slice(7);
const MUT = Number((process.argv.find((a) => a.startsWith('--mut=')) || '--mut=0').slice(6));
const norm = (s) => s.replace(/\r\n/g, '\n');
let JL = norm(fs.readFileSync('jl.html', 'utf8')), SNH = norm(fs.readFileSync('sala_nueva.html', 'utf8'));
const JL0 = norm(execFileSync('git', ['show', BASE + ':jl.html'], { encoding: 'utf8', maxBuffer: 64 << 20 }));
const SN0 = norm(execFileSync('git', ['show', BASE + ':sala_nueva.html'], { encoding: 'utf8', maxBuffer: 64 << 20 }));
const mS = (a, b) => { if (!SNH.includes(a)) throw new Error('mutante non applicato: ' + a.slice(0, 70)); SNH = SNH.replace(a, b); };
const mJ = (a, b) => { if (!JL.includes(a)) throw new Error('mutante non applicato: ' + a.slice(0, 70)); JL = JL.replace(a, b); };
if (MUT === 1) mS(" && (!snSocioProvaLista() || snSocioProvaMesa(X().m)); }", '; }');   // il bottone ignora la leva
if (MUT === 2) mS(" && ms.indexOf(String(q.mesa)) >= 0 && snSocioProvaMesa(q.mesa); })[0];", " && ms.indexOf(String(q.mesa)) >= 0; })[0];");   // la riga del garzón ignora la leva
if (MUT === 3) mS(" && x.regalo && x.regalo.aut_uid && snSocioProvaMesa(x.mesa); })[0] || null; }", " && x.regalo && x.regalo.aut_uid; })[0] || null; }");   // il regalo del cobro ignora la leva
if (MUT === 4) mJ('function cuOnP(p) { return cuOn() && cuMesaOk(p); }', 'function cuOnP(p) { return cuOn(); }');   // il jl ignora la leva
if (MUT === 5) mS("if (!s || s === '0') return null;", 'if (!s) return null;');   // "0" non è vuota (sala)
if (MUT === 6) mJ("var m = String(p && p.mesa != null ? p.mesa : '').trim();", "var m = String(p && p.mesa != null ? p.mesa : '');");   // mesa senza trim (jl)
if (MUT === 7) mS("SN.socioProvaMesas = leva('socio_prova_mesas');", "SN.socioProvaMesas = '';");   // la sala non legge la leva
if (MUT === 8) mS("var k = String(m == null ? '' : m).trim(); return !!k && l.indexOf(k) >= 0; }", "var k = String(m == null ? '' : m).trim(); return !l.length || (!!k && l.indexOf(k) >= 0); }");   // «,» apre tutto (sala)
if (MUT === 9) mS("function snSocioOn() { return (!!(SN && SN.vinculaSocio) || !!(typeof VV !== 'undefined' && VV.demo)) && (!snSocioProvaLista() || snSocioProvaMesa(X().m)); }",
  "function snSocioOn() { return (!!(SN && SN.vinculaSocio) || !!(typeof VV !== 'undefined' && VV.demo)) && snSocioProvaMesa(X().m); }");   // legge la mesa anche a leva vuota
if (MUT === 10) mJ("if (cuEs(p) && (!cuOnP(p) || !extra)) return;", "if (cuEs(p) && (!cuOn() || !extra)) return;");   // il gesto del jl ignora la leva

const fnDi = (src) => (name) => { const a = src.search(new RegExp('(^|\\n)(async )?function ' + name + '\\(')); if (a < 0) throw new Error('manca ' + name); let i = src.indexOf('{', a), d = 0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { d--; if (d === 0) break; } } return src.slice(a, i + 1); };
const varDi = (src) => (name) => { const a = src.indexOf('var ' + name + ' = '); if (a < 0) throw new Error('manca var ' + name); let i = a, d = 0, q = null; for (; i < src.length; i++) { const ch = src[i]; if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; } if (ch === "'" || ch === '"') { q = ch; continue; } if (ch === '{' || ch === '[' || ch === '(') d++; else if (ch === '}' || ch === ']' || ch === ')') d--; else if (ch === ';' && d === 0) break; } return src.slice(a, i + 1); };
const opt = (f, n) => { try { return f(n); } catch (e) { return ''; } };   // le funzioni nuove non esistono nella base
let v = 0, r = 0; const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, String(JSON.stringify(x)).slice(0, 400)); } };

// ── la sala del garzón ──
const mondoSN = (H, { vincula = 'BKS', cumple = 'BKS', prova, pet = [], mesa = '23', demo = false, cb = true }) => {
  const f = fnDi(H); const cont = { X: 0 };
  const M = new Function('cont', [
    'var VV = { LOCAL: "BKS", demo: ' + demo + ' }, SNJL = false;',
    f('snSoloPlazaLeva'),
    'var SN = { vinculaSocio: snSoloPlazaLeva(' + JSON.stringify(vincula) + '), cumple: snSoloPlazaLeva(' + JSON.stringify(cumple) + '), pet: ' + JSON.stringify(pet) + (prova === undefined ? '' : ', socioProvaMesas: ' + JSON.stringify(prova)) + ' };',
    'var CB = ' + (cb ? '{ m: ' + JSON.stringify(mesa) + ' }' : 'null') + ';',
    'function X() { cont.X++; return CB && CB.m ? { m: CB.m, tot: 0, lin: [] } : { m: "", tot: 0, lin: [] }; }',
    opt(f, 'snSocioProvaLista'), opt(f, 'snSocioProvaMesa'),
    f('snsEsc'), f('snSocioOn'), f('snSocioCobro'), f('snJlEsc'), f('snPetOn'), f('snCumpleOn'), f('snCumpleDi'), f('snCumpleRigaHtml'),
    'return { snSocioOn: snSocioOn, snSocioCobro: snSocioCobro, snCumpleDi: snCumpleDi, snCumpleRigaHtml: snCumpleRigaHtml };'].join('\n'))(cont);
  return { M, cont };
};
const PEND = (mesa) => ({ id: 'cna-' + mesa, tipo: 'cumple', stato: 'pendiente', mesa, cumple: { socio: { miembro_id: 'MID-X', nombre_visible: 'Socio' } } });
const CONF = (mesa) => ({ id: 'cnc-' + mesa, tipo: 'cumple', stato: 'confirmada', mesa, regalo: { aut_uid: 'cnc-' + mesa, monto: 15990, productos: [] } });
const BOT = /¿Es socio de La Lista\?/;
// S0 · leva vuota = la base, byte per byte, su tutti i mondi
for (const prova of [undefined, '', '0', '  ']) for (const mesa of ['23', '997']) for (const demo of [false, true]) for (const vincula of ['BKS', '']) {
  const w = { vincula, prova, mesa, demo, pet: [PEND(mesa), CONF(mesa), PEND('5')] };
  const a = mondoSN(SNH, w).M, b = mondoSN(SN0, w).M;
  const ua = J([a.snSocioOn(), a.snSocioCobro(), a.snCumpleRigaHtml({ m: mesa }), a.snCumpleDi(mesa)]), ub = J([b.snSocioOn(), b.snSocioCobro(), b.snCumpleRigaHtml({ m: mesa }), b.snCumpleDi(mesa)]);
  ok('S0 vuota ' + J(prova) + ' mesa ' + mesa + (demo ? ' demo' : '') + ' vincula ' + J(vincula) + ': bottone, riga e regalo identici alla base', ua === ub, [ua, ub]);
}
{ const w = mondoSN(SNH, { prova: '', mesa: '23' }); w.M.snSocioOn(); w.M.snSocioCobro();
  ok('S0b vuota: il bottone non legge nemmeno la mesa in più (X() come la base)', w.cont.X === 0, w.cont.X); }
// S1 · "997"
{ const f = mondoSN(SNH, { prova: '997', mesa: '23' }).M, d = mondoSN(SNH, { prova: '997', mesa: '997' }).M, s = mondoSN(SNH, { prova: '997', mesa: ' 997 ' }).M;
  ok('S1 "997", cobro della 23: nessun bottone «¿Es socio?»', f.snSocioOn() === false && f.snSocioCobro() === '');
  ok('S1 "997", cobro della 997: il bottone c\'è', d.snSocioOn() === true && BOT.test(d.snSocioCobro()));
  ok('S1 "997", mesa " 997 ": trim, il bottone c\'è', BOT.test(s.snSocioCobro())); }
{ const f = mondoSN(SNH, { prova: '998, 997', mesa: '998' }).M;
  ok('S1 elenco "998, 997": la 998 ha il bottone', BOT.test(f.snSocioCobro())); }
{ const f = mondoSN(SNH, { prova: ',', mesa: '997' }).M;
  ok('S1 "," fallisce chiuso: nessun bottone neanche sulla 997', f.snSocioCobro() === ''); }
{ const f = mondoSN(SNH, { prova: '997', vincula: '', mesa: '997' }).M;
  ok('S1 la leva di locale resta sovrana: vincula spenta e mesa 997 ⇒ nessun bottone', f.snSocioCobro() === ''); }
{ const f = mondoSN(SNH, { prova: '997', mesa: '23', demo: true }).M, d = mondoSN(SNH, { prova: '997', mesa: '997', demo: true }).M;
  ok('S1 ?demo=1 con la leva: non si rompe (23 senza, 997 con)', f.snSocioCobro() === '' && BOT.test(d.snSocioCobro())); }
// S2 · la riga del cumpleaños e il regalo del cobro
{ const pet = [PEND('23'), PEND('997'), CONF('23'), CONF('997')];
  const w = mondoSN(SNH, { prova: '997', pet }).M;
  ok('S2 "997": nessuna riga «Semana de cumpleaños» sulla 23', w.snCumpleRigaHtml({ m: '23' }) === '');
  ok('S2 "997": la riga sulla 997', /Semana de cumpleaños/.test(w.snCumpleRigaHtml({ m: '997' })));
  ok('S2 "997": la 23 unita alla 997 non porta la riga della 23', w.snCumpleRigaHtml({ m: '997', juntas: ['23'] }).length > 0 && mondoSN(SNH, { prova: '997', pet: [PEND('23')] }).M.snCumpleRigaHtml({ m: '997', juntas: ['23'] }) === '');
  ok('S2 "997": nessun regalo nel cobro della 23, sì nella 997', w.snCumpleDi('23') === null && !!w.snCumpleDi('997')); }

// ── il JL ──
const FN_JL = ['jlEntraLeva', 'salFlag', 'salLocale', 'jlLevaLocali', 'cuOn', 'cuEs', 'cuDati', 'cuMontoEsito', 'cuNombre', 'cuDia', 'cuMaxRol', 'cuMax', 'cuEleg', 'cuSel', 'cuUnitaRol',
  'cuUnita', 'cuRegalo', 'cuConsumo', 'cuFalta', 'cuInDubbio', 'cuPiu', 'cuCard', 'cuGesto', 'petPend', 'petMesas', 'petPost', 'petGesto', 'petEsito', 'petTipoOk', 'petEsFam',
  'petSinPorque', 'petDettaglio', 'petClase', 'petTitolo', 'petMotivo', 'petCosa', 'petEsce', 'petApri', 'petLista', 'petPorqueHtml'];
const mondoJL = (H, { salud, qs = '', demo = false }) => {
  const fJ = fnDi(H), vJ = varDi(H); const inviati = [], campi = { petPin: { value: '' }, cuMot: { value: '' } };
  const extra = ['cuMesaOk', 'cuOnP'].map((n) => opt(fJ, n));
  const corpo = [
    'var DEMO = ' + demo + ', SES = { pin: "1234", codigo: "JL2", user: "Eduardo" }, CFG = { BORDE: "https://b", LOCAL: "BKS", T: "t" }, LOC_PG = { BKS: "BKS", RIESCO: "RSC", CANDELARIA: "CDL" };',
    'var ENTRA = {}, SAL = {}, SAL_LETTO = false, SAL_TS = 0, SAL_MUTO = false, JL_DOPO_GESTO_MS = 4000, JL_DEMO = { peticiones: [] };',
    'var location = { search: ' + J(qs) + ' };',
    vJ('PET'), vJ('PET_MOT'), vJ('SOL_OK'), vJ('CU'), vJ('CU_ESITO'), vJ('CU_QS'), vJ('CU_MAX'),
    'function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c];})} function pesos(n){return "$"+Math.round(Number(n)||0)}',
    'function jlPinta(){} function jlLeggi(){} function jlDisp(){return "disp"} function servicio(){return "<SERVICIO>"} function jlVerMin(){} function petDemo(b){return {ok:true,borde:true,stato:"confirmada"}}',
    'var document = { getElementById: function (k) { return CAMPI[k] || null; } };',
    ...extra, ...FN_JL.map(fJ),
    'return { PET: PET, CU: CU, ' + FN_JL.map((n) => n + ': ' + n).join(', ') + ' };'];
  const fetch = async (url, o) => {
    if (/\/salud$/.test(url)) return { json: async () => salud };
    const b = JSON.parse(o.body); inviati.push({ url, b });
    return { json: async () => ({ ok: true, borde: true, peticion_id: b.peticion_id, stato: 'confirmada', esito: 'scritto', regalo: { monto: 26190, productos: [] } }) };
  };
  const M = new Function('fetch', 'CAMPI', 'setTimeout', 'clearTimeout', 'AbortController', corpo.join('\n'))(fetch, campi, () => 0, () => {}, class { constructor() { this.signal = {}; } abort() {} });
  return { M, inviati, campi };
};
const CU = (mesa) => ({ id: 'cna-' + mesa, tipo: 'cumple', stato: 'pendiente', mesa, min: 2, chi_pide: 'Gabriel', leida_ts: null, conto_id: 'C' + mesa,
  cumple: { socio: { miembro_id: 'MID-SEGRETO', nombre_visible: 'Camila' }, semana_desde: '2026-12-14', semana_hasta: '2026-12-20', consumo_total: 58090, max: { menu: 1, coctel: 3 },
    elegibles: [{ id: 'BKS-NOC-001', nombre: 'Menú de la Noche', precio: 20990, qty: 1, rol: 'menu' }] } });
const ELIM = { id: 'pet-e1', tipo: 'eliminar', stato: 'pendiente', mesa: '79', min: 3, chi_pide: 'Diego', pedido_uuid: 'p1', motivo: 'no_le_gusto' };
const vistaJL = async (H, salud, qs, demo) => { const w = mondoJL(H, { salud, qs, demo }); await w.M.jlEntraLeva(); w.M.PET.lista = [CU('81'), CU('997'), ELIM];
  const o = { pend: w.M.petPend().map((x) => x.id), mesas: Object.keys(w.M.petMesas()).sort(), lista: w.M.petLista() };
  w.M.PET.aperta = 'cna-81'; o.det81 = w.M.petDettaglio(); w.M.PET.aperta = 'cna-997'; o.det997 = w.M.petDettaglio(); return { o, w }; };
// J0 · vuota = il jl della base
for (const [nome, flags, qs, demo] of [['assente', { cumple_on: 'BKS' }, '', false], ['""', { cumple_on: 'BKS', socio_prova_mesas: '' }, '', false], ['"0"', { cumple_on: 'BKS', socio_prova_mesas: '0' }, '', false],
  ['cumple spenta', { cumple_on: '', socio_prova_mesas: '' }, '', false], ['demo ?cumple=1', {}, '?demo=1&cumple=1', true]]) {
  const a = (await vistaJL(JL, { flags }, qs, demo)).o, b = (await vistaJL(JL0, { flags }, qs, demo)).o;
  ok('J0 vuota ' + nome + ': petPend, petMesas, lista e dettagli identici alla base', J(a) === J(b), [a.pend, b.pend]);
}
// J1 · "997"
{ const { o, w } = await vistaJL(JL, { flags: { cumple_on: 'BKS', socio_prova_mesas: '997' } }, '', false);
  ok('J1 "997": la cumple della 81 non è pendiente per il JL, quella della 997 sì (l\'eliminar resta)', J(o.pend) === J(['cna-997', 'pet-e1']), o.pend);
  ok('J1 "997": petMesas senza la 81', J(o.mesas) === J(['79', '997']), o.mesas);
  ok('J1 "997": il dettaglio della 81 torna a Servicio, quello della 997 è la card del cumpleaños (Mesa 997, Vi el carnet)', o.det81 === "<SERVICIO>" && /Cumpleaños[\s\S]*Mesa 997[\s\S]*Vi el carnet/.test(o.det997), [o.det81.slice(0, 80), o.det997.replace(/<[^>]+>/g, " ").slice(0, 300)]);
  w.M.PET.aperta = 'cna-81'; w.M.CU.carnet['cna-81'] = true; w.campi.petPin.value = '1234';
  await w.M.petGesto('confirmar', { items: [{ id: 'BKS-NOC-001', qty: 1 }], vi_carnet: true }); await w.M.cuGesto('confirmar');
  ok('J1 "997": nessun verbo parte per la 81 (petGesto e cuGesto)', w.inviati.length === 0, w.inviati); }
{ const { o } = await vistaJL(JL, { flags: { cumple_on: 'BKS', socio_prova_mesas: ' 997 , 998' } }, '', false);
  ok('J1 elenco con spazi: la 997 c\'è', o.pend.includes('cna-997') && !o.pend.includes('cna-81')); }
{ const { o } = await vistaJL(JL, { flags: { cumple_on: 'BKS', socio_prova_mesas: ',' } }, '', false);
  ok('J1 "," fallisce chiuso: nessuna cumple', J(o.pend) === J(['pet-e1'])); }
{ const w = mondoJL(JL, { salud: { flags: { cumple_on: 'BKS', socio_prova_mesas: '997' } } }); await w.M.jlEntraLeva(); w.M.PET.lista = [Object.assign(CU('997'), { mesa: ' 997' })];
  ok('J1 mesa della petición con spazio: trim', w.M.petPend().length === 1); }

// ── struttura ──
ok('X sala legge socio_prova_mesas da /salud dentro snLeggiSalud', fnDi(SNH)('snLeggiSalud').includes("SN.socioProvaMesas = leva('socio_prova_mesas');"));
ok('X versioni: sala_nueva v0.15.98.139 · jl v0.6.105', /<meta name="ver" content="sala_nueva v0\.15\.98\.139 /.test(SNH) && /id="ver">jl v0\.6\.105</.test(JL));
console.log(v + ' verdi · ' + r + ' rossi' + (MUT ? ' · mutante ' + MUT : ''));
process.exit(r ? 1 : 0);
function J(x) { return JSON.stringify(x); }
