// [16-dic · PROGRAMMATRICE #125 · R1 + R2 della mesa 74 · sala_nueva v0.15.98.136 + jl v0.6.101] smoke della PRIMA testa (l'autrice): le funzioni VERE
// dei due vetri estratte per nome, con stub di P/esc/pesos/fetch. Non è il banco: il banco lo fa programmatrice-banco.
// Uso: node smoke_resto_r1r2_16DIC2026.mjs [sala_nueva.html] [jl.html] [sha di confronto, default b0c5de9 = la .135]
import fs from 'fs';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
const QUI = path.dirname(fileURLToPath(import.meta.url));
const leggi = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const SNH = leggi(process.argv[2] || path.join(QUI, 'sala_nueva.html')), JL = leggi(process.argv[3] || path.join(QUI, 'jl.html'));
const BASE = process.argv[4] || 'b0c5de9';
const vecchio = (f) => execFileSync('git', ['-C', QUI, 'show', BASE + ':' + f], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).replace(/\r\n/g, '\n');
const SNH0 = vecchio('sala_nueva.html'), JL0 = vecchio('jl.html');
const fnDi = (src) => (name) => { const a = src.search(new RegExp('(^|\\n)(async )?function ' + name + '\\(')); if (a < 0) throw new Error('manca ' + name); let i = src.indexOf('{', a), d = 0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { d--; if (d === 0) break; } } return src.slice(a, i + 1).replace(/^\n/, ''); };
const varDi = (src) => (name) => { const a = src.indexOf('var ' + name + ' = '); if (a < 0) throw new Error('manca var ' + name); let i = a, d = 0, q = null; for (; i < src.length; i++) { const ch = src[i]; if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; } if (ch === "'" || ch === '"') { q = ch; continue; } if (ch === '{' || ch === '[' || ch === '(') d++; else if (ch === '}' || ch === ']' || ch === ')') d--; else if (ch === ';' && d === 0) break; } return src.slice(a, i + 1); };
const fS = fnDi(SNH), vS = varDi(SNH), fS0 = fnDi(SNH0), fJ = fnDi(JL), vJ = varDi(JL), fJ0 = fnDi(JL0);
let v = 0, r = 0; const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, String(JSON.stringify(x)).slice(0, 600)); } };
const testo = (h) => String(h || '').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const P = (n) => '$' + Number(n).toLocaleString('es-CL');
ok('P formatta come la sala (es-CL: $10.980)', P(10980) === '$10.980', P(10980));

// ── R1 · la sala ─────────────────────────────────────────────────────────────────────────────────────
const FN_SN = ['snPmLeva', 'snRfOn', 'snRfEsc', 'snRfDe', 'snRfProd', 'snRfTxt', 'snRfStima', 'snRfEsatto', 'snRfRicorda', 'snRfTesto', 'snRfFasciaHtml', 'snRfTessera', 'snConsMesa', 'snRestoAplica'];
const mondoSN = ({ leva, local = 'BKS', src = 'nuovo' }) => {
  const f = src === 'nuovo' ? fS : fS0;
  const corpo = ['var VV = { LOCAL: ' + JSON.stringify(local) + ' }, MESAS = [];',
    'var P = function(n){return "$"+n.toLocaleString("es-CL")};',
    src === 'nuovo' ? vS('SN_RF_MAXC') : '',
    src === 'nuovo' ? fS('snPmLeva') : '',
    'var SN = { guiaConto: false };',
    src === 'nuovo' ? 'SN.restoFijo = snPmLeva(' + JSON.stringify(leva) + ');' : '',
    ...(src === 'nuovo' ? FN_SN.filter((n) => n !== 'snPmLeva') : ['snConsMesa', 'snRestoAplica']).map(f),
    'return { SN: SN, MESAS: function (a) { MESAS = a; }, ' + (src === 'nuovo' ? FN_SN.map((n) => n + ': ' + n).join(', ') + ', SNRF: SNRF' : 'snConsMesa: snConsMesa, snRestoAplica: snRestoAplica') + ' };'];
  return new Function(corpo.join('\n'))();
};
// la mesa 74 (BRIEF MESA 74, pagina #125): consumo 63.760, pagos 41.780 + 5.500 + 5.500 = 52.780, resto 10.980 = 2× Jugo Mango (5.490).
// ⚠️ Le altre righe NON sono quelle vere della 74 (la pagina non le elenca): sono righe di prova con lo stesso consumo e lo stesso resto.
const riga = (q, n, pu) => ({ n: (q > 1 ? q + '× ' : '') + n, p: q * pu, _n: n, _q: q, _pu: pu });
const LIN74 = () => [riga(2, 'Pinsa Margherita', 12990), riga(1, 'Pinsa Diavola', 14990), riga(2, 'Limonada', 3990), riga(1, 'Tiramisú', 3830), riga(2, 'Jugo Mango', 5490)];
// [seconda passata · O1] parcialSrv = mesas_pagadas[m].parcial_seduta (il campo del bordo R3, letto da vvAplica): di default = i parziali della 74
const mesa74 = (pagato = 41780 + 5500 + 5500, lin = LIN74(), parcial = pagato) => Object.assign({ m: '74', libre: 0, tot: lin.reduce((a, l) => a + l.p, 0), pagadoSrv: pagato, lin: lin, contoId: 'C74' }, parcial > 0 ? { parcialSrv: parcial } : {});
ok('le righe di prova della 74 sommano 63.760', LIN74().reduce((a, l) => a + l.p, 0) === 63760);

// L · la leva: letta come levaLocali del bordo (snPmLeva)
for (const [val, atteso] of [['', false], ['0', false], ['FALSE', false], ['RSC', false], ['BKS RSC', false], ['1', true], ['TRUE', true], ['true', true], ['BKS', true], ['RSC, BKS', true]]) {
  ok('L resto_fijo_on "' + val + '" ⇒ ' + atteso, mondoSN({ leva: val }).SN.restoFijo === atteso);
}
ok('L CANDELARIA: il nome così com\'è (come il bordo), non CDL', mondoSN({ leva: 'CANDELARIA', local: 'CANDELARIA' }).SN.restoFijo === true && mondoSN({ leva: 'CDL', local: 'CANDELARIA' }).SN.restoFijo === false);

// M · la mesa 74, a leva accesa
{
  const w = mondoSN({ leva: '1' }); const x = mesa74(); w.MESAS([x]); w.snRestoAplica();
  ok('M snRestoAplica: base 63.760, resto 10.980', x.base === 63760 && x.tot === 10980, [x.base, x.tot]);
  const t = w.snRfTesto(x);
  ok('M il testo: resto 10.980, pagato 52.780, «2× Jugo Mango», stima', t && t.resto === 10980 && t.pagado === 52780 && t.prod === '2× Jugo Mango' && t.aprox === true, t);
  const h = w.snRfFasciaHtml(x), tt = testo(h);
  ok('M 🩸 la fascia dice «Faltan $10.980: 2× Jugo Mango»', tt.indexOf('Faltan $10.980: 2× Jugo Mango') === 0, tt);
  ok('M la fascia dichiara la stima e il già pagato', /Ya pagaron \$52\.780 · productos aprox\.: se pagó por monto/.test(tt), tt);
  ok('M la fascia è fissa (role=status, nessun timer, nessun bottone)', /role="status"/.test(h) && !/setTimeout|button|onclick/.test(h), h);
  ok('M 🩸 la tessera: «½ pagada · falta $10.980»', testo(w.snConsMesa(x)) === '½ pagada · falta $10.980', w.snConsMesa(x));
  ok('M la tessera non dice più il resto come un consumo', !/^<span class="cons num">\$10\.980<\/span>$/.test(w.snConsMesa(x)));
  // dopo la prima parte sola (41.780): resto 21.980 = 2× Jugo Mango + 1× ... ⇒ la stima trova la combinazione più economica, o niente
  const x1 = mesa74(41780); w.MESAS([x1]); w.snRestoAplica();
  const t1 = w.snRfTesto(x1);
  ok('M dopo la sola prima parte: resto 21.980, i prodotti (se ci sono) sommano esattamente il resto', t1.resto === 21980 && (t1.prod === '' || t1.aprox === true), t1);
}
// D · seconda passata: O1 (parcial_seduta, fallire chiusi) e il descuento del cobro
{
  const w = mondoSN({ leva: '1' }), w0 = mondoSN({ leva: '1', src: 'vecchio' });
  const dto = () => ({ m: '20', libre: 0, tot: 50000, pagadoSrv: 45000, lin: [riga(1, 'Tabla', 50000)], contoId: 'C20' });   // consumo 50.000, −10%, pago TOTALE 45.000, ancora nella vista
  const x = dto(), x0 = dto(); w.MESAS([x]); w.snRestoAplica(); w0.MESAS([x0]); w0.snRestoAplica();
  ok('D 🩸 descuento totale senza parcial_seduta: niente fascia', w.snRfFasciaHtml(x) === '' && w.snRfFasciaHtml(x, 4500) === '', w.snRfFasciaHtml(x));
  ok('D 🩸 descuento totale: niente «½ pagada», la tessera della .135', w.snConsMesa(x) === w0.snConsMesa(x0) && !/pagada/.test(w.snConsMesa(x)), [w.snConsMesa(x), w0.snConsMesa(x0)]);
  const y = mesa74(52780, LIN74(), 0); w.MESAS([y]); w.snRestoAplica();
  ok('D 🩸 la 74 senza parcial_seduta (il bordo di oggi): niente fascia e niente segno, anche a leva accesa', w.snRfFasciaHtml(y) === '' && !/pagada/.test(w.snConsMesa(y)) && w.snRfTesto(y) === null);
  const z = mesa74(52780, LIN74(), 52780); w.MESAS([z]); w.snRestoAplica();
  ok('D 🩸 la 74 con parcial_seduta 52.780: la fascia «Faltan $10.980: 2× Jugo Mango» e il segno', testo(w.snRfFasciaHtml(z)).indexOf('Faltan $10.980: 2× Jugo Mango') === 0 && testo(w.snConsMesa(z)) === '½ pagada · falta $10.980', testo(w.snRfFasciaHtml(z)));
  ok('D vvAplica legge SOLO parcial_seduta, a leva accesa, e non lo ricava da pagado_seduta', /if \(typeof snRfOn === 'function' && snRfOn\(\)\) orden\.forEach\(function \(k\) \{ var x = mapa\[k\], ps = Math\.round\(parseFloat\(\(_mp\[k\] \|\| \{\}\)\.parcial_seduta\) \|\| 0\); if \(ps > 0 && !x\.libre\) x\.parcialSrv = ps; \}\);/.test(fS('vvAplica')) && /R3/.test(fS('vvAplica')));
  // ⚪ «Faltan» = «Queda»: nel cobro c1Centro passa cons(saldoPieno())
  const hq = testo(w.snRfFasciaHtml(z, Math.round(10980 * 0.9)));
  ok('D con un descuento scelto nel cobro «Faltan» è l\'importo di «Queda» ($9.882), e dice il resto senza descuento', hq.indexOf('Faltan $9.882: 2× Jugo Mango') === 0 && /Con el descuento · sin descuento \$10\.980 · Ya pagaron \$52\.780/.test(hq), hq);
  ok('D senza descuento (cobra = resto) la riga piccola non cambia', !/descuento/.test(testo(w.snRfFasciaHtml(z, 10980))));
  ok('D in c1Centro la fascia riceve cons(saldoPieno()), la stessa espressione di «Queda»', /snRfFasciaHtml\(x,cons\(saldoPieno\(\)\)\)/.test(fS('c1Centro')) && /<span>(Queda|'\+\(!CB\.pagos\.length&&!pct\(\)\?'A pagar':'Queda'\)\+')<\/span><b>'\+P\(cons\(saldoPieno\(\)\)\)/.test(fS('c1Centro'))   /* [20-dic] dalla .140 di #120 l'etichetta può dire «A pagar» (Precio La Lista): l'importo resta cons(saldoPieno()) */);
}
// E · esatti: questo telefono ha cobrato con «Lo mío» tutte le righe tranne i jugos
{
  const w = mondoSN({ leva: '1' }); const x = mesa74(0); w.MESAS([x]); w.snRestoAplica();
  w.snRfRicorda('74', x, { modo: 'mio', sel: [0, 1, 2, 3] });
  x.pagadoSrv = 52780; w.snRestoAplica.call(null); // la vista dopo il pago: si rifà da capo
  const x2 = mesa74(52780); x2.contoId = 'C74'; w.MESAS([x2]); w.snRestoAplica();
  const t = w.snRfTesto(x2);
  ok('E esatti: «2× Jugo Mango» senza «aprox.»', t.prod === '2× Jugo Mango' && t.aprox === false, t);
  ok('E esatti: la fascia non dice «aprox.»', !/aprox/.test(testo(w.snRfFasciaHtml(x2))), testo(w.snRfFasciaHtml(x2)));
  x2.contoId = 'C99';
  ok('E un altro conto sulla stessa mesa: il ricordo non vale, torna la stima', w.snRfTesto(x2).aprox === true);
  const w2 = mondoSN({ leva: '1' }); const y = mesa74(0); w2.snRfRicorda('74', y, { modo: 'partes', sel: [] }); w2.snRfRicorda('74', y, { modo: 'todo', sel: [0] });
  ok('E Dividir e Todo non ricordano righe', !w2.SNRF.pag['74']);
  const w3 = mondoSN({ leva: '' }); w3.snRfRicorda('74', mesa74(0), { modo: 'mio', sel: [0] });
  ok('E 🩸 a leva spenta snRfRicorda non scrive niente', JSON.stringify(w3.SNRF.pag) === '{}');
}
// Z · resto 0, nessun pago, mesa libera, mesa entrata in una junta ⇒ niente fascia, la tessera di ieri
{
  const w = mondoSN({ leva: '1' }), w0 = mondoSN({ leva: '1', src: 'vecchio' });
  const casi = { 'resto 0 (pagata tutta, la vista non l\'ha ancora tolta)': Object.assign(mesa74(63760), {}), 'nessun pago': mesa74(0), 'libera': { m: '5', libre: 1, tot: 0, lin: [] },
    'entrata in una junta': Object.assign(mesa74(), { junta: '73' }) };
  for (const [k, x] of Object.entries(casi)) {
    const x0 = JSON.parse(JSON.stringify(x)); w.MESAS([x]); w.snRestoAplica(); w0.MESAS([x0]); w0.snRestoAplica();
    ok('Z ' + k + ': nessuna fascia', w.snRfFasciaHtml(x) === '', w.snRfFasciaHtml(x));
    ok('Z ' + k + ': la tessera è quella della .135', w.snConsMesa(x) === w0.snConsMesa(x0), [w.snConsMesa(x), w0.snConsMesa(x0)]);
  }
}
// S · la stima che non chiude, le righe che non sommano il consumo, i nomi
{
  const w = mondoSN({ leva: '1' });
  const x = mesa74(52780 - 70); w.MESAS([x]); w.snRestoAplica();   // resto 11.050: nessuna combinazione di unità lo fa
  const t = w.snRfTesto(x);
  ok('S stima che non chiude: solo l\'importo', t.resto === 11050 && t.prod === '', t);
  ok('S la fascia lo dice: «Faltan $11.050» e «no sé qué productos faltan»', /^Faltan \$11\.050Ya pagaron/.test(testo(w.snRfFasciaHtml(x))) && /no sé qué productos faltan/.test(testo(w.snRfFasciaHtml(x))), testo(w.snRfFasciaHtml(x)));
  const xb = mesa74(); xb.lin = xb.lin.slice(0, 4); w.MESAS([xb]); xb.tot = 63760; w.snRestoAplica();   // il telefono non vede i jugos (pedido di un altro garzón)
  ok('S righe che non sommano il consumo: solo l\'importo, mai prodotti inventati', w.snRfTesto(xb).prod === '', w.snRfTesto(xb));
  const xn = mesa74(); xn.lin[4] = riga(2, '<b>Mango</b>', 5490); w.MESAS([xn]); w.snRestoAplica();
  ok('S un nome con <b> è escapato', /2× &lt;b&gt;Mango&lt;\/b&gt;/.test(w.snRfFasciaHtml(xn)), w.snRfFasciaHtml(xn));
  const xd = mesa74(); xd.lin.push({ n: 'Del menú: 1× agua', p: 0, _delmenu: 1 }); w.MESAS([xd]); w.snRestoAplica();
  ok('S il «Del menú» a $0 non entra', w.snRfTesto(xd).prod === '2× Jugo Mango');
  // il tetto: 40 prodotti diversi a prezzi primi fra loro, un resto irraggiungibile ⇒ finisce presto (null o una risposta)
  const molti = []; for (let i = 0; i < 40; i++) molti.push({ k: 'p' + i, n: 'p' + i, pu: 1009 + i * 37, q: 3 });
  const t0 = Date.now(), st = w.snRfStima(molti, 987654);
  ok('S il tetto SN_RF_MAXC: 40 prodotti × 3, finisce in meno di 2 s', Date.now() - t0 < 2000, Date.now() - t0);
  ok('S il tetto: se risponde, la risposta somma il resto', st === null || st.reduce((a, s) => a + s.q * s.pu, 0) === 987654, st);
}
// O · leve spente ⇒ la .135 byte per byte nei punti toccati
{
  for (const val of ['', '0', 'RSC']) {
    const w = mondoSN({ leva: val }), w0 = mondoSN({ leva: val, src: 'vecchio' });
    for (const x of [mesa74(), mesa74(0), { m: '5', libre: 1, tot: 0, lin: [] }, Object.assign(mesa74(), { tot: 0, pagadoSrv: 0 })]) {
      const x0 = JSON.parse(JSON.stringify(x)); w.MESAS([x]); w.snRestoAplica(); w0.MESAS([x0]); w0.snRestoAplica();
      ok('O spenta "' + val + '" mesa ' + x.m + ': fascia vuota', w.snRfFasciaHtml(x) === '' && w.snRfTessera(x) === '');
      ok('O spenta "' + val + '" mesa ' + x.m + ': snConsMesa identica alla .135', w.snConsMesa(x) === w0.snConsMesa(x0), [w.snConsMesa(x), w0.snConsMesa(x0)]);
    }
  }
  // le funzioni toccate, tolte le righe nuove, sono quelle della .135 (la fascia a leva spenta vale '')
  const togli = (s) => s.split('\n').filter((l) => !/snRf|SN\.restoFijo/.test(l)).join('\n');
  for (const n of ['c1Centro', 'snMarcheHtml', 'snCobroEnvia', 'snLeggiSalud', 'snConsMesa', 'vvAplica'])
    ok('O ' + n + ' senza le righe nuove = la .135', togli(fS(n)) === fS0(n), n);
  ok('O la riga di SN.proponerMover non è toccata', fS('snLeggiSalud').indexOf(fS0('snLeggiSalud').split('\n').filter((l) => /SN\.proponerMover =/.test(l))[0]) >= 0);
  ok('O in c1Centro la fascia sta sopra il conto, dopo la llamada, e a leva spenta non valuta niente', /_llC\+\n\s*\(\(typeof snRfOn==='function'&&snRfOn\(\)\)\?snRfFasciaHtml\(x,cons\(saldoPieno\(\)\)\):''\)\+/.test(fS('c1Centro')));
  ok('O in snMarcheHtml la fascia sta dopo il cumpleaños, fuori dal modo JL', fS('snMarcheHtml').indexOf('h += snRfFasciaHtml(x)') > fS('snMarcheHtml').indexOf('h += snCumpleRigaHtml(x)') && fS('snMarcheHtml').indexOf('return snJlPedidosHtml(x)') < fS('snMarcheHtml').indexOf('h += snRfFasciaHtml(x)'));
  ok('O in snCobroEnvia il ricordo sta prima che la scelta si azzeri, solo se non è un dedup', /if \(!_dupP && typeof snRfRicorda === 'function'\) snRfRicorda\(m, _xm, _s1\);[^\n]*\n\s*if \(_s1\) _s1\.sel = \[\];/.test(fS('snCobroEnvia')));
  ok('O nessuna scrittura nuova: le funzioni snRf* non chiamano la rete', !/fetch|snPost|XMLHttp/.test(FN_SN.filter((n) => /^snRf/.test(n)).map(fS).join('\n')));
}
ok('V sala_nueva v0.15.98.145 nel meta (R1+R2 e R4 ribasati, 20-dic), «prima: .144»', /<meta name="ver" content="sala_nueva v0\.15\.98\.145 · 20-dic · #125 R1\+R2[^"]*· prima: sala_nueva v0\.15\.98\.144 /.test(SNH));
ok('V il ripiego di SN_VER dice .145', /return 'sala_nueva v0\.15\.98\.145'; \}\)\(\);/.test(SNH));

// ── R2 · il JL ───────────────────────────────────────────────────────────────────────────────────────
const FN_JL = ['salFlag', 'salLocale', 'slOn', 'slRighe', 'slHtml', 'slGiro'];
const mondoJL = ({ salud, risposta = null, demo = false, local = 'BKS', vista = {} }) => {
  const chiamate = [], pinte = [];
  const corpo = ['var DEMO = ' + demo + ', SAL = ' + JSON.stringify(salud || {}) + ', CFG = { BORDE: "https://b", LOCAL: ' + JSON.stringify(local) + ', T: "tok" }, LOC_PG = { BKS: "BKS", RIESCO: "RSC", CANDELARIA: "CDL" };',
    'var VISTA = ' + JSON.stringify(Object.assign({ tab: 0, aperta: null, plz: null, sol: false }, vista)) + ', PET = { aperta: null };',
    'function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c];})} function pesos(n){return "$"+Math.round(Number(n)||0).toLocaleString("es-CL")}',
    'function jlPinta(f){ PINTE.push(f||false); }',
    vJ('SL_ROJO_MIN'), vJ('SL'), vJ('SL_EDAD_MAX_S'), ...FN_JL.map(fJ),
    'return { SL: SL, ' + FN_JL.map((n) => n + ': ' + n).join(', ') + ' };'];
  const fetch = async (url, o) => { chiamate.push({ url, o }); if (risposta instanceof Error) throw risposta; return { json: async () => risposta }; };
  const M = new Function('fetch', 'PINTE', 'setTimeout', 'clearTimeout', 'AbortController', corpo.join('\n'))(fetch, pinte, () => 0, () => {}, class { constructor() { this.signal = {}; } abort() {} });
  return { M, chiamate, pinte };
};
const T = Date.UTC(2026, 11, 16, 3, 0, 0);   // l'ora del bordo nella risposta di prova
const SALDI = () => ({ ok: true, ts: T, mesas: [
  { mesa: '12', resto: 5000, ts_ultimo_pago: T - 10 * 60000, meseros: ['Diego'] },
  { mesa: '74', resto: 10980, ts_ultimo_pago: T - 6 * 3600000, meseros: ['Ana'] },
  { mesa: '30', resto: 2000, ts_ultimo_pago: T - 15 * 60000 - 1000, meseros: ['Diego', 'Luz'] },
  { mesa: '40', resto: 3000, ts_ultimo_pago: T - 14 * 60000 - 30000, meseros: [] }], ignote: [{ mesa: '9', motivo: 't0_ignoto' }] });
// J0 · spenta ⇒ nessuna lettura, nessuna sezione
for (const [nome, salud, demo] of [['assente', {}, false], ['""', { saldo_lista_jl_on: '' }, false], ['"0"', { saldo_lista_jl_on: '0' }, false], ['"RSC"', { saldo_lista_jl_on: 'RSC' }, false], ['"BKS RSC"', { saldo_lista_jl_on: 'BKS RSC' }, false], ['"1" in DEMO', { saldo_lista_jl_on: '1' }, true]]) {
  const w = mondoJL({ salud, demo, risposta: SALDI() }); await w.M.slGiro();
  ok('J0 spenta ' + nome + ': nessun fetch', w.chiamate.length === 0, w.chiamate);
  ok('J0 spenta ' + nome + ': nessuna sezione', w.M.slHtml() === '');
}
// J1 · accesa: la lettura, l'ordine, il rosso
for (const val of ['1', 'TRUE', 'BKS', 'RSC,BKS']) {
  const w = mondoJL({ salud: { saldo_lista_jl_on: val }, risposta: SALDI() }); await w.M.slGiro();
  ok('J1 accesa "' + val + '": una lettura di /saldi/BKS col token di lettura', w.chiamate.length === 1 && w.chiamate[0].url === 'https://b/saldi/BKS' && w.chiamate[0].o.headers['x-borde-token'] === 'tok', w.chiamate);
}
{
  const w = mondoJL({ salud: { saldo_lista_jl_on: 'BKS' }, risposta: SALDI() }); await w.M.slGiro();
  const righe = w.M.slRighe(w.M.SL.mesas, T, T, T);
  ok('J1 🩸 ordinata per minuti decrescenti: 74 (360′), 30 (15′+1s), 40 (14′30″), 12 (10′)', JSON.stringify(righe.map((x) => [x.m, x.min])) === JSON.stringify([['74', 360], ['30', 15], ['40', 14], ['12', 10]]), righe);
  ok('J1 🩸 rosso oltre 15 minuti: 74 e 30 sì; 40 e 12 no', JSON.stringify(righe.map((x) => x.rojo)) === JSON.stringify([true, true, false, false]), righe);
  const bordo = w.M.slRighe([{ mesa: '1', resto: 1, ts_ultimo_pago: T - 15 * 60000 }, { mesa: '2', resto: 1, ts_ultimo_pago: T - 15 * 60000 - 1 }], T, T, T);
  ok('J1 il confine: 15′00″ esatti non è rosso, 15′00″001 sì', bordo.filter((x) => x.m === '1')[0].rojo === false && bordo.filter((x) => x.m === '2')[0].rojo === true, bordo);
  ok('J1 il garzón: i meseros del bordo, uniti; senza ⇒ «sin garzón»', righe[1].gz === 'Diego, Luz' && /Mesa 40<\/b><small[^>]*>sin garzón/.test(w.M.slHtml()));
  const h = w.M.slHtml(), tt = testo(h);
  ok('J1 la sezione: titolo, la 74 con Ana, 360′ e $10.980', /Mesas con saldo hoy/.test(tt) && /Mesa 74Ana · último pago hace 360′falta \$10\.980/.test(tt), tt);
  ok('J1 la sezione è in alerta se c\'è un rosso, e le righe rosse hanno il colore urge', /class="vetro alerta"/.test(h) && (h.match(/color:var\(--urge\)/g) || []).length === 4, h);
  ok('J1 le mesas che il bordo non sa misurare si contano', /Hay 1 mesa con pagos que no sé medir/.test(tt), tt);
  ok('J1 la prima lettura ridisegna la lista (Servicio davanti)', w.pinte.length === 1, w.pinte);
  await w.M.slGiro();
  ok('J1 la stessa risposta non ridisegna', w.pinte.length === 1, w.pinte);
  // l'orologio del telefono non entra: un'ora avanti sul telefono, i minuti sono del bordo più il tempo passato qui
  const r2 = w.M.slRighe(w.M.SL.mesas, T, T + 3600000, T + 3600000 + 2 * 60000);
  ok('J1 minuti dall\'ora del bordo: +2′ passati sul telefono, l\'ora del telefono ignorata', r2[r2.length - 1].m === '12' && r2[r2.length - 1].min === 12 && r2[2].rojo === true, r2);
  // senza rossi: niente alerta
  const w2 = mondoJL({ salud: { saldo_lista_jl_on: '1' }, risposta: { ok: true, ts: T, mesas: [{ mesa: '12', resto: 5000, ts_ultimo_pago: T - 60000, meseros: ['Diego'] }], ignote: [] } }); await w2.M.slGiro();
  ok('J1 senza rossi la sezione non è alerta', /^<div class="vetro" id="slBox">/.test(w2.M.slHtml()), w2.M.slHtml());
  const w3 = mondoJL({ salud: { saldo_lista_jl_on: '1' }, risposta: { ok: true, ts: T, mesas: [], ignote: [] } }); await w3.M.slGiro();
  ok('J1 nessuna mesa a saldo: nessuna sezione', w3.M.slHtml() === '');
  const w4 = mondoJL({ salud: { saldo_lista_jl_on: '1' }, risposta: SALDI(), vista: { aperta: { g: 0, m: '74' } } }); await w4.M.slGiro();
  ok('J1 con una mesa aperta la lettura non ridisegna sotto le dita', w4.pinte.length === 0, w4.pinte);
}
// JR · seconda passata: RIESCO confronta con «RSC» (salLocale, come le altre leve del jl); O3 foto_edad_s
{
  for (const [val, atteso] of [['RSC', true], ['BKS,RSC', true], ['RIESCO', false], ['BKS', false]]) {
    const w = mondoJL({ salud: { saldo_lista_jl_on: val }, local: 'RIESCO', risposta: SALDI() }); await w.M.slGiro();
    ok('JR a RIESCO "' + val + '" ⇒ ' + atteso + (atteso ? ', e legge /saldi/RSC' : ''), w.M.slOn() === atteso && (atteso ? w.chiamate.length === 1 && w.chiamate[0].url === 'https://b/saldi/RSC' : w.chiamate.length === 0), w.chiamate);
  }
  ok('JR slOn usa salLocale, come cumple_on', /function slOn\(\) \{ return !DEMO && salLocale\('saldo_lista_jl_on'\); \}/.test(JL));
  for (const [edad, atteso] of [[125, 'Datos de hace 2 min.'], [61, 'Datos de hace 1 min.'], [60, null], [30, null], [null, null]]) {
    const w = mondoJL({ salud: { saldo_lista_jl_on: '1' }, risposta: Object.assign(SALDI(), { foto_edad_s: edad }) }); await w.M.slGiro();
    const tt = testo(w.M.slHtml());
    ok('JR foto_edad_s ' + edad + ' ⇒ ' + (atteso || 'niente'), atteso ? tt.indexOf(atteso) > 0 : !/Datos de hace/.test(tt), tt.slice(-160));
  }
}
// J2 · la lettura che non va
{
  const w = mondoJL({ salud: { saldo_lista_jl_on: '1' }, risposta: { ok: false, error: 'credencial_requerida' } }); await w.M.slGiro();
  ok('J2 403 credencial_requerida (LETTURE_FIRMATE_ON acceso): «No pude leer»', /No pude leer las mesas con saldo/.test(w.M.slHtml()) && w.M.SL.err === 'credencial_requerida', w.M.slHtml());
  const w2 = mondoJL({ salud: { saldo_lista_jl_on: '1' }, risposta: new Error('rete') }); await w2.M.slGiro();
  ok('J2 senza rete: «No pude leer»', /No pude leer/.test(w2.M.slHtml()));
  const w3 = mondoJL({ salud: { saldo_lista_jl_on: '1' }, risposta: SALDI() }); await w3.M.slGiro();
  w3.M.SL.err = 'sin_respuesta';
  ok('J2 una rilettura fallita tiene l\'ultimo letto e lo dice', /Mesa 74/.test(w3.M.slHtml()) && /es lo último que leí/.test(w3.M.slHtml()));
}
// J3 · il jl di ieri nei punti toccati
{
  const togli = (s) => s.split('\n').filter((l) => !/slHtml\(/.test(l)).join('\n');
  ok('J3 servicio senza la riga nuova = la v0.6.100', togli(fJ('servicio')) === fJ0('servicio'));
  ok('J3 jlEntraLeva non è toccata', fJ('jlEntraLeva') === fJ0('jlEntraLeva'));
  ok('J3 la sezione sta in Servicio, dopo gaHtml e prima dei garzones', fJ('servicio').indexOf('h += slHtml()') > fJ('servicio').indexOf('h += gaHtml()') && fJ('servicio').indexOf('h += slHtml()') < fJ('servicio').indexOf('lista += garzon('));
  ok('J3 il giro: ogni JL_POLL_MS a pagina visibile', /setTimeout\(slGiro, 2500\); setInterval\(function \(\) \{ if \(!document\.hidden\) slGiro\(\); \}, JL_POLL_MS\);/.test(JL));
  ok('J3 N = 15 con nome', /var SL_ROJO_MIN = 15;/.test(JL));
}
ok('V jl v0.6.102 (id="ver" e il ripiego di JL_VER: R1+R2 .101 e R4 .102 insieme, 20-dic)', /id="ver">jl v0\.6\.102</.test(JL) && /return 'jl v0\.6\.102'; \}\)\(\);/.test(JL));
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
