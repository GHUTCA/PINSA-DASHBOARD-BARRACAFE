// [15-dic · PROGRAMMATRICE · #125] smoke dell'autrice del vetro «Cerrar mesa · colación guía turística» (sala_nueva v0.15.98.133).
// Estrae dal file vero le funzioni snCg* e le fa girare con gli stub; non è il banco (lo fa programmatrice-banco).
// node smoke_cierre_guia_vetro_15DIC2026.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('./sala_nueva.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');   // CRLF o LF: il checkout decide
let verdi = 0, rossi = 0;
const ok = (c, t) => { if (c) verdi++; else { rossi++; console.log('ROSSO ·', t); } };

const i0 = html.indexOf('var SN_CG = {};');
const fine = "snFlashFermo('⚠️ ' + snCgFrase(r));\n}";
const i1 = html.indexOf(fine, i0);
ok(i0 > 0 && i1 > i0, 'blocco snCg trovato');
const blocco = html.slice(i0, i1 + fine.length);

function mondo(o) {
  const log = { flash: [], fermo: [], post: [], leggi: 0, cerrar: 0, pinta: 0 };
  const MESAS = o.mesas;
  const ctx = {
    SN: { cierreGuia: o.leva !== false }, VV: { demo: false, codigo: '1234', nombre: 'Wilbert' }, SNJL: o.jl ? { pin: '1' } : undefined,
    abierta: o.abierta || null,
    M2: (m) => MESAS.find((x) => x.m === m) || {},
    snGcRighe: (x) => (x && x.gcol ? x.gcol.map((l) => l.n) : []),
    snPedidoInVolo: (m) => !!o.volo,
    snEscribe: (m) => o.escribe !== false,
    snSinLeve: () => false,
    P: (n) => '$' + String(n),
    flash: (t) => log.flash.push(t), snFlashFermo: (t) => log.fermo.push(t), pinta: () => log.pinta++,
    cerrar: () => log.cerrar++, vvLeggi: () => { log.leggi++; },
    window: { confirm: (t) => { log.conferma = t; return o.conferma !== false; } },
    snPost: async (a, b) => { log.post.push({ a, b: JSON.parse(JSON.stringify(b)) }); const r = o.risposte.shift(); if (r instanceof Error) throw r; return r; },
    Date, Math, Number, String, JSON,
  };
  vm.createContext(ctx);
  vm.runInContext(blocco, ctx);
  return { ctx, log };
}
const guia = { m: '997', tot: 0, libre: false, gcol: [{ n: 'Menú del día · Merluza', u: 'g1' }] };

// la visibilità e le PROVE NEGATIVE
{
  const v = (mesa, o) => mondo(Object.assign({ mesas: [mesa], risposte: [] }, o)).ctx.snCgVisible(mesa);
  ok(v(guia) === true, 'visibile: leva, righe guía, totale 0');
  ok(v(guia, { leva: false }) === false, 'NEG leva spenta ⇒ niente bottone');
  ok(v(Object.assign({}, guia, { tot: 15000 })) === false, 'NEG resto > 0 ⇒ niente bottone');
  ok(v(Object.assign({}, guia, { gcol: [] })) === false, 'NEG senza righe guía ⇒ niente bottone');
  ok(v(Object.assign({}, guia, { gcol: undefined })) === false, 'NEG senza gcol ⇒ niente bottone');
  ok(v(Object.assign({}, guia, { libre: true })) === false, 'NEG mesa libre');
  ok(v(guia, { jl: true }) === false, 'NEG modo JL');
  ok(v(guia, { volo: true }) === false, 'NEG pedido in volo');
  ok(v(guia, { escribe: false }) === false, 'NEG mesa che non si scrive da qui');
}
// il tocco: conferma, verbo, ok
{
  const W = mondo({ mesas: [guia], abierta: '997', risposte: [{ ok: true, borde: true, mesa: '997', come: 'colacion_guia' }] });
  await W.ctx.snCgCierra('997');
  ok(W.log.conferma === '¿Cerrar la mesa 997? La colación de la guía turística no se cobra.', 'la conferma');
  ok(W.log.post.length === 1 && W.log.post[0].a === 'cerrarColacionGuia' && W.log.post[0].b.mesa === '997' && /^cg-/.test(W.log.post[0].b.uid_gesto) && W.log.post[0].b.nombre === 'Wilbert' && W.log.post[0].b.codigo === '1234', 'il verbo e il corpo');
  ok(W.log.flash[0] === '✓ Mesa 997 cerrada · colación guía turística' && W.log.leggi === 1 && W.log.cerrar === 1, 'ok: flash, vvLeggi, mesa chiusa');
}
// conferma negata ⇒ niente
{
  const W = mondo({ mesas: [guia], risposte: [], conferma: false });
  await W.ctx.snCgCierra('997');
  ok(W.log.post.length === 0, 'conferma negata: niente verso il bordo');
}
// la rete persa: il ritento porta la STESSA chiave
{
  const W = mondo({ mesas: [guia], risposte: [new Error('rete'), { ok: true }] });
  await W.ctx.snCgCierra('997');
  ok(W.log.fermo[0] === '📡 No sé si se cerró: toca de nuevo, no se cierra dos veces.', 'rete: la frase');
  await W.ctx.snCgCierra('997');
  ok(W.log.post.length === 2 && W.log.post[0].b.uid_gesto === W.log.post[1].b.uid_gesto, 'rete: stessa uid_gesto al ritento');
}
// i rifiuti del bordo in spagnolo; un no definitivo cambia la chiave
{
  const W = mondo({ mesas: [guia], risposte: [{ ok: false, borde: true, definitivo: true, error: 'resto_no_cero', resto: 15000 }, { ok: false, definitivo: true, error: 'sin_colacion_guia' }, { ok: false, definitivo: true, error: 'leva_spenta' }, { ok: false, error: 'algo_raro' }] });
  await W.ctx.snCgCierra('997');
  ok(/consumo por cobrar/.test(W.log.fermo[0]) && /Falta \$15000/.test(W.log.fermo[0]) && W.log.fermo[0].indexOf('⚠️') === 0, 'resto_no_cero tradotto col resto');
  await W.ctx.snCgCierra('997');
  ok(/no tiene la colación de la guía turística/.test(W.log.fermo[1]), 'sin_colacion_guia tradotto');
  ok(W.log.post[0].b.uid_gesto !== W.log.post[1].b.uid_gesto, 'un no definitivo: chiave nuova');
  await W.ctx.snCgCierra('997');
  ok(/no está activo/.test(W.log.fermo[2]), 'leva_spenta tradotta');
  await W.ctx.snCgCierra('997');
  ok(/No se pudo cerrar la mesa \(algo_raro\)/.test(W.log.fermo[3]), 'errore sconosciuto: frase generica');
  ok(W.log.leggi === 0 && W.log.flash.length === 0, 'nessun ✓ sui rifiuti');
}
// tocco su una mesa non più valida (forgiato o vista cambiata) ⇒ niente verso il bordo
{
  const W = mondo({ mesas: [Object.assign({}, guia, { tot: 5000 })], risposte: [] });
  await W.ctx.snCgCierra('997');
  ok(W.log.post.length === 0 && /no se puede cerrar/.test(W.log.flash[0]), 'NEG resto > 0 anche col tocco forgiato');
}
// il sorgente: la leva da /salud, il bottone solo nel ramo «totale 0», COBRAR invariato, versione
ok(/SN\.cierreGuia = snSoloPlazaLeva\(leva\('cierre_guia_on'\)\);/.test(html), 'leva letta da /salud');
const riga = html.slice(html.indexOf('function pdRiga(){'), html.indexOf('function pdPollice(){'));
ok(riga.indexOf("(!x.libre&&x.tot") > 0 && riga.indexOf('snCgVisible(x)') > riga.indexOf("onclick=\"ir(\\'cobrar\\')\""), 'il bottone sta nel ramo senza COBRAR');
ok(/<meta name="ver" content="sala_nueva v0\.15\.98\.133 /.test(html) && /return 'sala_nueva v0\.15\.98\.133'/.test(html), 'versione .133');

console.log((rossi ? '🔴' : '🟢') + ' smoke vetro cierre guía · ' + verdi + ' verdi · ' + rossi + ' rossi');
process.exitCode = rossi ? 1 : 0;
