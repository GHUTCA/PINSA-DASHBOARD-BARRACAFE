// [16-dic · PROGRAMMATRICE #125 · R4 «A, avviso» · sala_nueva v0.15.98.137 + jl v0.6.102] smoke della PRIMA testa (l'autrice): le funzioni VERE
// dei due vetri estratte per nome, con stub di fetch/localStorage/render. Le risposte confirma_saldo le costruisce il bordo VERO
// (src/corte_saldo.js del ramo p125-r4-avviso), non questo file. Non è il banco: il banco lo fa programmatrice-banco.
// Uso: node smoke_vetro_r4_16DIC2026.mjs [sala_nueva.html] [jl.html] [sha di confronto, default 3833c50 = la .136 / jl v0.6.101] [cartella src del bordo R4]
import fs from 'fs';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const QUI = path.dirname(fileURLToPath(import.meta.url));
const leggi = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const SNH = leggi(process.argv[2] || path.join(QUI, 'sala_nueva.html')), JL = leggi(process.argv[3] || path.join(QUI, 'jl.html'));
const BASE = process.argv[4] || '3833c50';
const BORDE_SRC = process.argv[5] || path.join(QUI, '..', 'pinsita-borde-wt-125-r4', 'src');
const vecchio = (f) => execFileSync('git', ['-C', QUI, 'show', BASE + ':' + f], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).replace(/\r\n/g, '\n');
const SNH0 = vecchio('sala_nueva.html'), JL0 = vecchio('jl.html');
const fnDi = (src) => (name) => { const a = src.search(new RegExp('(^|\\n)(async )?function ' + name + '\\(')); if (a < 0) throw new Error('manca ' + name); let i = src.indexOf('{', a), d = 0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { d--; if (d === 0) break; } } return src.slice(a, i + 1).replace(/^\n/, ''); };
const varDi = (src) => (name) => { const a = src.indexOf('var ' + name + ' = '); if (a < 0) throw new Error('manca var ' + name); let i = a, d = 0, q = null; for (; i < src.length; i++) { const ch = src[i]; if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; } if (ch === "'" || ch === '"') { q = ch; continue; } if (ch === '{' || ch === '[' || ch === '(') d++; else if (ch === '}' || ch === ']' || ch === ')') d--; else if (ch === ';' && d === 0) break; } return src.slice(a, i + 1); };
const fS = fnDi(SNH), vS = varDi(SNH), fS0 = fnDi(SNH0), vS0 = varDi(SNH0), fJ = fnDi(JL), vJ = varDi(JL), fJ0 = fnDi(JL0), vJ0 = varDi(JL0);
let v = 0, r = 0; const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, String(JSON.stringify(x)).slice(0, 600)); } };
const testo = (h) => String(h || '').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const P = (n) => '$' + Number(n).toLocaleString('es-CL');
ok('P formatta come la sala (es-CL: $10.980)', P(10980) === '$10.980', P(10980));

// il bordo VERO: la risposta confirma_saldo e la copertura di saldo_visto
const CS = await import(pathToFileURL(path.join(BORDE_SRC, 'corte_saldo.js')).href);
const domanda = (saldi) => CS.confirmaSaldoBody(saldi);
const S74 = { mesa: '74', falta: 10980, a: 'Erede', al_jl: false, conto: 'C74', gesto: 1 }, S12 = { mesa: '12', falta: 4500, a: '', al_jl: true, conto: 'C12', gesto: 1 };
ok('bordo: confirma_saldo ha la forma attesa', JSON.stringify(domanda([S74])) === JSON.stringify({ ok: false, borde: true, error: 'confirma_saldo', mesas: [{ mesa: '74', falta: 10980 }], mensaje: domanda([S74]).mensaje }), domanda([S74]));

// ── la sala: il mondo di snCieEnvia ──────────────────────────────────────────────────────────────────
const FN_CIE = ['snCieEsc', 'snFechaOp', 'snCieKey', 'snCieUid', 'snCieBrucia', 'snCieH', 'snCieRiga', 'snCieBox', 'snCieFuori', 'snCieEnvia', 'snCiePaso4', 'snCiePaso4Dedup', 'snCiePropBox'];
const mondoCie = (src) => {
  const nuovo = src === 'nuovo', f = nuovo ? fS : fS0, vv = nuovo ? vS : vS0, nomi = FN_CIE.concat(nuovo ? ['snCieSaldo', 'snCieSaldoConfirma'] : []);
  const corpo = [
    'var VV = { LOCAL: "BKS", codigo: "X1", nombre: "Ana", URL: "https://borde.test", T: "tok", demo: false };',
    'var SN = { atto1: true, corteBorde: true, corteTras: true, corteJl: true };',
    'var P = function(n){return "$"+n.toLocaleString("es-CL")};',
    'var __st = {}; var localStorage = { getItem: function (k) { return k in __st ? __st[k] : null; }, setItem: function (k, x) { __st[k] = String(x); }, removeItem: function (k) { delete __st[k]; } };',
    'function vvSlug(s) { return String(s).toLowerCase(); }',
    'var HTML = []; function snCieRender(h) { HTML.push(h); }',
    'function flash() {} function snCieChiudi() {} function snCieListo() {}',
    'var PASO1 = 0; function snCiePaso1() { PASO1++; } function snCiePaso3(r) { HTML.push("PASO3 " + JSON.stringify(r)); }',
    'function snNoEfe() { return "En tarjeta"; } function snNoEfePct(p) { return "-" + p + "% tarjeta"; }',
    'var BODIES = [], RISP = []; async function fetch(u, o) { BODIES.push(JSON.parse(o.body)); var x = RISP.shift(); if (x instanceof Error) throw x; return { json: async function () { return x; } }; }',
    vv('SNC_B'), vv('SNCIE'),
    ...nomi.map(f),
    'return { SNCIE: SNCIE, HTML: HTML, BODIES: BODIES, RISP: RISP, ST: __st, PASO1: function () { return PASO1; }, ' + nomi.map((n) => n + ': ' + n).join(', ') + ' };'];
  return new Function(corpo.join('\n'))();
};
const ultimo = (w) => w.HTML[w.HTML.length - 1] || '';
const nuovoGiro = (w, risposte) => { w.SNCIE.pasar = true; w.SNCIE.uidMonto2 = 0; w.RISP.push(...risposte); };

// U · il primo invio: sabe_saldo booleano
{
  const w = mondoCie('nuovo'); nuovoGiro(w, [{ ok: true, borde: true, mesero: 'Ana', id: 'CM1', diferencia: 0 }]);
  await w.snCieEnvia();
  const b = w.BODIES[0];
  ok('U sabe_saldo è il booleano true (non la stringa)', b.sabe_saldo === true && typeof b.sabe_saldo === 'boolean', b);
  ok('U il primo invio non porta saldo_visto', !('saldo_visto' in b), b);
  ok('U pasar_mesas e pasar_mesas_borde come la .136', b.pasar_mesas === true && b.pasar_mesas_borde === true && b.action === 'cerrarMesero', b);
  ok('U il bordo vero: sabe_saldo === true è quello che index.js confronta', /payload\.sabe_saldo === true/.test(fs.readFileSync(path.join(BORDE_SRC, 'index.js'), 'utf8')));
}

// C · confirma_saldo ⇒ la scheda; la conferma rimanda lo stesso uid con saldo_visto completo
{
  const w = mondoCie('nuovo'); nuovoGiro(w, [domanda([S74])]);
  await w.snCieEnvia();
  const h = ultimo(w), t = testo(h), uid1 = w.BODIES[0].uid;
  ok('C 🩸 la scheda: titolo «Antes de cerrar tu turno»', /Antes de cerrar tu turno/.test(t), t);
  ok('C 🩸 la riga «Mesa 74: faltan $10.980»', t.indexOf('Mesa 74: faltan $10.980') >= 0, t);
  ok('C il bottone primario «Confirmo, las paso y cierro mi turno» chiama snCieSaldoConfirma', /class="vb pieno"[^>]*onclick="this\.disabled=true;snCieSaldoConfirma\(\)">Confirmo, las paso y cierro mi turno</.test(h), h);
  ok('C il bottone «Volver» torna a Mi corte e dimentica la domanda', /class="vb sec"[^>]*onclick="SNCIE\.saldo=null;snCiePaso1\(\)">Volver</.test(h), h);
  ok('C il corte non è dato per fatto (SNCIE.ok resta falso, uid NON bruciato)', !w.SNCIE.ok && Object.keys(w.ST).length === 1, [w.SNCIE.ok, w.ST]);
  ok('C la scheda usa solo colori già nel file (#f3c96a, box warn)', /#f3c96a/.test(h) && /rgba\(243,201,106,\.6\)/.test(h) && !/#[0-9a-f]{6}/gi.test(h.replace(/#f3c96a/g, '')), h);
  // la conferma, anche se la memoria dell'uid del telefono si perde nel frattempo: lo stesso uid viene dalla domanda
  w.SNCIE.uid = ''; for (const k of Object.keys(w.ST)) delete w.ST[k];
  w.RISP.push({ ok: true, borde: true, mesero: 'Ana', id: 'CM1', diferencia: 0, traspasos: [{ mesa: '74', a: 'Erede', al_jl: false, consumo: 63760, falta: 10980 }] });
  await w.snCieSaldoConfirma();
  const b2 = w.BODIES[1];
  ok('C 🩸 il secondo invio ha lo STESSO uid', b2.uid === uid1 && /^CM-/.test(uid1), [uid1, b2.uid]);
  ok('C 🩸 il secondo invio porta saldo_visto = ["74"], e sabe_saldo true', JSON.stringify(b2.saldo_visto) === '["74"]' && b2.sabe_saldo === true, b2);
  ok('C il bordo vero accetta quel saldo_visto', CS.saldoVistoCopre(b2.saldo_visto, [S74]) === true);
  ok('C il resto della richiesta è identico al primo invio', JSON.stringify(Object.assign({}, b2, { saldo_visto: undefined })) === JSON.stringify(w.BODIES[0]), [w.BODIES[0], b2]);
  const t2 = testo(ultimo(w));
  ok('C dopo ok: «Turno cerrado» con «Mesa 74 · faltan $10.980 · pasó a Erede»', /Turno cerrado/.test(t2) && t2.indexOf('Mesa 74 · faltan $10.980 · pasó a Erede') >= 0, t2);
  ok('C dopo ok la domanda è dimenticata', w.SNCIE.saldo === null && w.SNCIE.ok === true);
}

// N · una mesa nuova a saldo fra domanda e conferma ⇒ la scheda si ridisegna, la conferma riparte
{
  const w = mondoCie('nuovo'); nuovoGiro(w, [domanda([S74]), domanda([S74, S12])]);
  await w.snCieEnvia(); const uid1 = w.BODIES[0].uid;
  await w.snCieSaldoConfirma();
  const t = testo(ultimo(w));
  ok('N la seconda domanda ridisegna la scheda con le due mesas', /Antes de cerrar tu turno/.test(t) && t.indexOf('Mesa 74: faltan $10.980') >= 0 && t.indexOf('Mesa 12: faltan $4.500') >= 0, t);
  ok('N il bordo vero NON accettava il primo saldo_visto (manca la 12)', CS.saldoVistoCopre(w.BODIES[1].saldo_visto, [S74, S12]) === false);
  ok('N la conferma vecchia non resta appesa (visto azzerato)', w.SNCIE.saldo && w.SNCIE.saldo.visto === null, w.SNCIE.saldo);
  w.RISP.push({ ok: true, borde: true, mesero: 'Ana', id: 'CM1', diferencia: 0, traspasos: [{ mesa: '74', a: 'Erede', consumo: 1, falta: 10980 }, { mesa: '12', a: 'JL', al_jl: true, consumo: 1, falta: 4500 }, { mesa: '9', a: 'Erede', consumo: 1 }] });
  await w.snCieSaldoConfirma();
  const b3 = w.BODIES[2];
  ok('N il terzo invio: stesso uid, saldo_visto completo ["74","12"]', b3.uid === uid1 && w.BODIES[1].uid === uid1 && JSON.stringify(b3.saldo_visto) === '["74","12"]' && CS.saldoVistoCopre(b3.saldo_visto, [S74, S12]), b3);
  const t3 = testo(ultimo(w));
  ok('N «Turno cerrado»: la 12 passata al JL con saldo, la 9 (senza falta) non è fra le «con saldo»', t3.indexOf('Mesa 12 · faltan $4.500 · pasó a el JL') >= 0 && !/Mesa 9 · faltan/.test(t3), t3);
}

// R · la rete cade dopo la conferma: il ritocco rimanda la stessa conferma (stesso uid, stesso saldo_visto)
{
  const w = mondoCie('nuovo'); nuovoGiro(w, [domanda([S74]), new Error('rete'), { ok: true, borde: true, diferencia: 0 }]);
  await w.snCieEnvia(); await w.snCieSaldoConfirma();
  ok('R senza risposta: «No sé si entró tu corte»', /No sé si entró tu corte/.test(testo(ultimo(w))));
  await w.snCieEnvia();
  ok('R il ritocco: stesso uid e saldo_visto ["74"]', w.BODIES[2].uid === w.BODIES[0].uid && JSON.stringify(w.BODIES[2].saldo_visto) === '["74"]', w.BODIES[2]);
}

// V · Volver: niente scritto, e un nuovo giro non porta la conferma vecchia
{
  const w = mondoCie('nuovo'); nuovoGiro(w, [domanda([S74]), { ok: true, borde: true, diferencia: 0 }]);
  await w.snCieEnvia();
  // il bottone Volver: SNCIE.saldo=null;snCiePaso1()
  w.SNCIE.saldo = null;
  await w.snCieEnvia();
  ok('V dopo Volver il nuovo invio non porta saldo_visto (il bordo richiederà la conferma)', !('saldo_visto' in w.BODIES[1]) && w.BODIES[1].sabe_saldo === true, w.BODIES[1]);
  ok('V snCieApri e snCiePaso2 dimenticano la domanda', /SNCIE\.saldo = null/.test(fS('snCieApri')) && /SNCIE\.saldo = null/.test(fS('snCiePaso2')));
}

// Z · la scheda appare SOLO con confirma_saldo (con mesas): le altre risposte non la mostrano
{
  const altre = [{ ok: true, borde: true, diferencia: 0 }, { ok: false, borde: true, error: 'confirma_saldo', mesas: [] }, { ok: false, borde: true, error: 'mesas_abiertas', mesas_abiertas: [{ mesa: '74', consumo: 10980 }] },
    { ok: false, borde: true, error: 'mesa_a_saldo', mesas: [{ mesa: '74', resto: 10980 }] }, { ok: false, borde: true, error: 'corte_ya_cerrado', cierre: {} }, { ok: false, borde: true, error: 'otro' }, { ok: false, need: 'gas' }];
  for (const x of altre) { const w = mondoCie('nuovo'); nuovoGiro(w, [x]); await w.snCieEnvia(); ok('Z nessuna scheda per ' + JSON.stringify(x).slice(0, 60), !/Antes de cerrar tu turno/.test(testo(ultimo(w))), testo(ultimo(w))); }
}

// O · il vetro vecchio: con le risposte di sempre la .137 fa esattamente come la .136 (html uguale, richiesta uguale salvo sabe_saldo e uid)
{
  const vecchie = [
    { ok: true, borde: true, mesero: 'Ana', id: 'CM1', diferencia: -500, tolerancia: 2000, por_medio: { efectivo: { n: 2, monto: 30000 } }, efectivo_ventas: 30000, propina_efectivo: 1000, esperado: 31000, declarado: 30500,
      traspasos: [{ mesa: '74', a: 'Erede', al_jl: false, consumo: 63760 }, { mesa: '12', al_jl: true, consumo: 4500 }], mesas_abiertas: [{ mesa: '3' }], monto_abierto: 9000 },
    { ok: true, borde: true, dedup: true, cierre: { mesero: 'Ana', id: 'CM1', declarado: 1000, diferencia: 0 } },
    { ok: false, borde: true, error: 'corte_ya_cerrado', cierre: { mesero: 'Ana', declarado: 0, diferencia: 0 } },
    { ok: false, borde: true, error: 'corte_no_disponible', mensaje: 'No disponible' },
    { ok: false, borde: true, error: 'mesas_abiertas', mesas_abiertas: [{ mesa: '74', consumo: 10980 }] },
    { ok: false, borde: true, error: 'mesa_a_saldo', mesas: [{ mesa: '74', resto: 10980 }] },
    { ok: false, borde: true, exige: 'motivo', declarado: 1000, tolerancia: 2000, motivos: ['otro'] },
    { ok: false, need: 'gas' }, null, new Error('rete'), { ok: false, borde: true, error: 'desconocido' }];
  for (const x of vecchie) {
    const w = mondoCie('nuovo'), w0 = mondoCie('vecchio'); nuovoGiro(w, [x]); nuovoGiro(w0, [x]);
    await w.snCieEnvia(); await w0.snCieEnvia();
    const senza = (b) => { const c = Object.assign({}, b); delete c.uid; delete c.sabe_saldo; return JSON.stringify(c); };
    const nome = x instanceof Error ? 'errore di rete' : JSON.stringify(x).slice(0, 50);
    ok('O stesso html della .136 per ' + nome, ultimo(w) === ultimo(w0), [ultimo(w), ultimo(w0)]);
    ok('O stessa richiesta della .136 (salvo sabe_saldo, uid) per ' + nome, senza(w.BODIES[0]) === senza(w0.BODIES[0]) && !('sabe_saldo' in w0.BODIES[0]), [w.BODIES[0], w0.BODIES[0]]);
    ok('O stesso stato finale per ' + nome, w.SNCIE.ok === w0.SNCIE.ok && w.SNCIE.saldo === null, [w.SNCIE.ok, w0.SNCIE.ok]);
  }
}

// ── il jl: la riga rossa ──────────────────────────────────────────────────────────────────────────────
const mondoSL = (src) => {
  const nuovo = src === 'nuovo', f = nuovo ? fJ : fJ0, vv = nuovo ? vJ : vJ0;
  const corpo = ['var DEMO = false; function slOn() { return true; }',
    'function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", \'"\': "&quot;" }[c]; }); }',
    'function pesos(n) { return "$" + Number(n).toLocaleString("es-CL"); }',
    vv('SL_ROJO_MIN'), vv('SL'), vv('SL_EDAD_MAX_S'),
    ...(nuovo ? ['slPasHora'] : []).map(f), f('slRighe'), f('slHtml'),
    'return { SL: SL, slRighe: slRighe, slHtml: slHtml };'];
  return new Function(corpo.join('\n'))();
};
{
  const NOW = Date.UTC(2026, 11, 16, 21, 50), ts = NOW - 2 * 60000;   // 18:50 a Santiago (UTC−3), 2′ dopo l'ultimo pago
  const m74 = { mesa: '74', resto: 10980, ts_ultimo_pago: ts, meseros: ['Ana'], pasada_con_saldo: { de: 'Ana', a: 'Erede', ts: NOW - 60000 } };
  const m20 = { mesa: '20', resto: 3000, ts_ultimo_pago: NOW - 40 * 60000, meseros: ['Bea'] };
  const w = mondoSL('nuovo');
  const rr = w.slRighe([m20, m74], NOW, NOW, NOW);
  ok('J 🩸 la 74 passata con saldo è rossa SUBITO (2′, sotto SL_ROJO_MIN)', rr[0].m === '74' && rr[0].rojo === true && rr[0].min === 2, rr);
  ok('J la passata con saldo sta in alto anche sopra una mesa ferma da 40′', rr[0].m === '74' && rr[1].m === '20' && rr[1].rojo === true, rr.map((x) => x.m));
  const m74b = Object.assign({}, m74); delete m74b.pasada_con_saldo;
  ok('J senza pasada_con_saldo la 74 a 2′ NON è rossa', w.slRighe([m74b], NOW, NOW, NOW)[0].rojo === false);
  ok('J pasada_con_saldo malformato non accende niente', w.slRighe([Object.assign({}, m74b, { pasada_con_saldo: { de: 'x' } })], NOW, NOW, NOW)[0].rojo === false && w.slRighe([Object.assign({}, m74b, { pasada_con_saldo: 'si' })], NOW, NOW, NOW)[0].rojo === false);
  Object.assign(w.SL, { mesas: [m20, m74], ignote: 0, srvTs: NOW, locTs: Date.now(), edad: null, err: '' });
  const h = w.slHtml(), t = testo(h);
  ok('J 🩸 il testo «pasó con saldo al cerrar turno (Ana → Erede, 18:49)»', t.indexOf('pasó con saldo al cerrar turno (Ana → Erede, 18:49)') >= 0, t);
  ok('J la riga è rossa col colore della norma (var(--urge)) e la sezione in alerta', /<small style="color:var\(--urge\);font-weight:800">pasó con saldo/.test(h) && /class="vetro alerta"/.test(h), h);
  // O · senza il campo: il jl v0.6.101 identico
  const w0 = mondoSL('vecchio'), locT = Date.now();
  for (const lista of [[m20, m74b], [m74b], [], [Object.assign({}, m20, { ts_ultimo_pago: 0 })]]) {
    Object.assign(w.SL, { mesas: lista, ignote: 1, srvTs: NOW, locTs: locT, edad: 90, err: '' }); Object.assign(w0.SL, { mesas: lista, ignote: 1, srvTs: NOW, locTs: locT, edad: 90, err: '' });
    ok('J/O senza pasada_con_saldo l\'html è quello della v0.6.101 (' + lista.length + ' mesas)', w.slHtml() === w0.slHtml(), [w.slHtml(), w0.slHtml()]);
  }
}

// ── le versioni ──────────────────────────────────────────────────────────────────────────────────────
ok('ver sala_nueva: meta e ripiego di SN_VER dicono .145 (20-dic, ribasata sulla .144)', /<meta name="ver" content="sala_nueva v0\.15\.98\.145 /.test(SNH) && /return 'sala_nueva v0\.15\.98\.145'; \}\)\(\);/.test(SNH));
ok('ver jl: id="ver" e ripiego di JL_VER dicono v0.6.102', /id="ver">jl v0\.6\.102</.test(JL) && /return 'jl v0\.6\.102'; \}\)\(\);/.test(JL));

console.log((r ? '🔴' : '🟢') + ' smoke R4 vetro: ' + v + ' verdi, ' + r + ' rossi');
process.exitCode = r ? 1 : 0;
