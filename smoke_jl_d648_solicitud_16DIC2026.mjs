// [16-dic · PROGRAMMATRICE #125 · D-648 · jl v0.6.104] smoke della PRIMA testa sul vetro: la solicitud de borrado di una guía. Funzioni VERE di jl.html estratte per nome.
// La card di ieri (9c07e74) si estrae da git e si confronta: a leva guia_solicitud_on spenta l'HTML deve essere lo stesso, stato per stato.
// Dati finti: nessun documento vero. Uso: node smoke_jl_d648_solicitud_16DIC2026.mjs [MUT]   (MUT 1-8: un mutante che DEVE far cadere almeno una riga)
import fs from 'fs';
import { execFileSync } from 'child_process';
const MUT = Number(process.argv[2] || 0);
let src = fs.readFileSync('jl.html', 'utf8').replace(/\r\n/g, '\n');
const vecchio = execFileSync('git', ['show', '9c07e74:jl.html'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).replace(/\r\n/g, '\n');
const muta = (a, b) => { if (src.split(a).length !== 2) { console.error('ancora del mutante ' + MUT + ' assente o doppia'); process.exit(3); } src = src.replace(a, () => b); };
if (MUT === 1) muta("  if (gsOn()) return cardGuiaSol();", "  if (true) return cardGuiaSol();");                                   // la card nuova anche a leva spenta
if (MUT === 2) muta("b = null; doc = ''; mail = ''; gsSvuota();", "b = null;");                                                        // il documento resta nel foglio
if (MUT === 3) muta("(Math.random().toString(36).slice(2) + '00000000').slice(0, 8)", "Math.random().toString(36).slice(2, 10)");  // coda corta: N° col trattino
if (MUT === 4) muta("num = !ya || j.primera === true;", "num = true;");                                                                // «ya» fa un comprobante falso
if (MUT === 5) muta("if (GS.uid && GS.imp && GS.imp !== _imp) GS.uid = '';", "");                                                       // un altro documento riusa il gesto
if (MUT === 6) muta("if (!j) GS.msg = '⏳", "if (!j) { GS.uid = ''; } if (!j) GS.msg = '⏳");                                          // il ritento dopo la rete persa è un altro gesto
if (MUT === 7) muta("if (GS.vuelo || !GS.conf || !gsOn()) return;", "if (GS.vuelo || !GS.conf) return;");                              // a leva spenta parte lo stesso
if (MUT === 8) muta("verbo: 'guia_solicitud_borrado', pin_jl", "verbo: 'guia_revoca', pin_jl");                                        // il JL torna a borrare
const estrai = (s) => {
  const fnSrc = (name) => { const a = s.search(new RegExp('(async )?function ' + name + '\\(')); if (a < 0) throw new Error('manca ' + name); let i = s.indexOf('{', a), d = 0; for (; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}') { d--; if (d === 0) break; } } return s.slice(a, i + 1); };
  const varSrc = (name) => { const a = s.indexOf('var ' + name + ' = '); if (a < 0) throw new Error('manca var ' + name); let i = a, d = 0, q = null; for (; i < s.length; i++) { const ch = s[i]; if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; } if (ch === "'" || ch === '"') { q = ch; continue; } if (ch === '{' || ch === '[') d++; else if (ch === '}' || ch === ']') d--; else if (ch === ';' && d === 0) break; } return s.slice(a, i + 1); };
  const ramo = (nome) => { const a = s.indexOf("  else if (a === '" + nome + "') {"); if (a < 0) throw new Error('manca ramo ' + nome); const b = s.indexOf('jlPinta(true); }', a); return s.slice(a + ("  else if (a === '" + nome + "') ").length, b + 'jlPinta(true); }'.length); };
  return { fnSrc, varSrc, ramo, has: (n) => s.search(new RegExp('function ' + n + '\\(')) >= 0 };
};
let v = 0, r = 0; const ok = (n, c, x) => { let k; try { k = typeof c === 'function' ? c() : c; } catch (e) { k = false; x = 'eccezione: ' + e.message; } if (k) v++; else { r++; console.log('ROSSO', n, String(JSON.stringify(x)).slice(0, 400)); } };
const DOMF = () => { const els = {}; return { els, getElementById: (id) => els[id] || null }; };
const mondo = (s, leve, risposta, demo) => {
  const E = estrai(s); const inviati = []; const dom = DOMF();
  const nuovo = E.has('cardGuiaSol');
  const parti = [E.varSrc('GR'), E.varSrc('GR_ERR'), 'var DEMO = ' + (demo ? 'true' : 'false') + ', SES = { pin: "0000" };',
    'function esc(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")} function jlPinta(){} function locTitolo(a, ap, html){ return "<h4 data-a=\\"" + a + "\\">" + html + (ap ? "▾" : "▸") + "</h4>"; }',
    E.fnSrc('grOn'), E.fnSrc('grImpronta'), E.fnSrc('grUid'), E.fnSrc('grEsito'), E.fnSrc('grLeggi'), E.fnSrc('cardGuiaBorra'), E.fnSrc('grPre'), E.fnSrc('grSi')];
  if (nuovo) parti.push(E.varSrc('GS'), E.varSrc('GS_ERR'), E.fnSrc('gsOn'), E.fnSrc('gsUid'), E.fnSrc('gsMailOk'), E.fnSrc('gsFecha'), E.fnSrc('gsEsito'), E.fnSrc('gsLeggi'), E.fnSrc('gsSvuota'), E.fnSrc('cardGuiaSol'), E.fnSrc('gsPre'), E.fnSrc('gsSi'),
    'function clic(a, k){ var el = { getAttribute: function(){ return k; } }; ' + ['gsT', 'gsTipo', 'gsNo', 'gsNueva'].map((n) => 'if (a === "' + n + '") { ' + E.ramo(n) + ' return; }').join(' ') + ' if (a === "gsPre") return gsPre(); if (a === "gsSi") return gsSi(); }');
  parti.push('return { GR: GR, cardGuiaBorra: cardGuiaBorra, grPre: grPre, grSi: grSi' + (nuovo ? ', GS: GS, gsPre: gsPre, gsSi: gsSi, gsUid: gsUid, gsFecha: gsFecha, clic: clic' : '') + ' };');
  const f = new Function('salLocale', 'cjPost', 'document', parti.join('\n'));
  const M = f((k) => leve.indexOf(k) >= 0, async (b) => { inviati.push(JSON.parse(JSON.stringify(b))); return typeof risposta === 'function' ? risposta(b) : risposta; }, dom);
  return { M, inviati, dom };
};

// 🧯 A · leva spenta: l'HTML della card è quello di 9c07e74, stato per stato
const STATI = [{}, { aperta: true }, { aperta: true, tipo: 'pasaporte', doc: 'ZZ99999' }, { aperta: true, conf: true, doc: 'ZZ99999' }, { aperta: true, vuelo: true, conf: true }, { aperta: true, msg: '✓ Listo: se borraron sus datos.' }, { aperta: true, msg: 'PIN bloqueado.' }];
for (const leve of [[], ['guia_revoca_on'], ['guia_revoca_on', 'altra_leva_on']]) for (const demo of [false, true]) {
  const a = mondo(src, leve, null, demo), b = mondo(vecchio, leve, null, demo);
  const ha = STATI.map((st) => { Object.assign(a.M.GR, st); return a.M.cardGuiaBorra(); }), hb = STATI.map((st) => { Object.assign(b.M.GR, st); return b.M.cardGuiaBorra(); });
  ok('A1 🧯 leva spenta [' + leve.join(',') + (demo ? ' · DEMO' : '') + ']: la card è byte per byte quella di 9c07e74 in ' + STATI.length + ' stati', JSON.stringify(ha) === JSON.stringify(hb), ha.map((h, i) => h === hb[i]));
}
{ const a = mondo(src, ['guia_revoca_on'], { ok: true, esito: 'olvidada' }); Object.assign(a.M.GR, { aperta: true, conf: true, doc: 'ZZ99999' }); await a.M.grSi();
  ok('A2 🧯 leva spenta e revoca accesa: il tocco di ieri manda guia_revoca come ieri (la revoca NON si tocca qui)', a.inviati.length === 1 && a.inviati[0].verbo === 'guia_revoca', a.inviati); }
{ const a = mondo(src, ['guia_revoca_on']); Object.assign(a.M.GS, { aperta: true, conf: true, doc: 'ZZ99999' }); await a.M.gsSi();
  ok('A3 🧯 leva spenta e uno stato GS rimasto «conf»: gsSi non manda niente', a.inviati.length === 0, a.inviati); }
ok('A4 🧯 con la leva spenta nessun testo nuovo nella card (né «Pedir que la borren» né «Solicitud»)', () => { const a = mondo(src, ['guia_revoca_on']); a.M.GR.aperta = true; const h = a.M.cardGuiaBorra(); return !/Pedir que la borren|Solicitud de borrado/.test(h) && /Borrar a la guía del sistema/.test(h); });

// 🩸 B · leva accesa
const REG = { ok: true, borde: true, esito: 'registrada', codigo: 'X1Y2Z3', ingreso: '2026-12-16T18:50:00.000Z' };
{ const w = mondo(src, ['guia_solicitud_on', 'guia_revoca_on'], (b) => Object.assign({}, REG, { codigo: b.uid_gesto.slice(-6).toUpperCase() }));
  let h = w.M.cardGuiaBorra();
  ok('B1 accesa (anche con la revoca accesa): la card nuova chiusa, mai la revoca', /Una guía pide que borren sus datos/.test(h) && !/Borrar a/.test(h) && !/data-a="grT"/.test(h), h);
  w.M.clic('gsT'); h = w.M.cardGuiaBorra();
  ok('B2 aperta: il bottone dice «Pedir que la borren», c\'è il correo facoltativo, nessun «Borrar a la guía del sistema»', /data-a="gsPre"[^>]*>Pedir que la borren</.test(h) && /id="gsMail"/.test(h) && /opcional/.test(h) && !/Borrar a la guía del sistema/.test(h), h);
  w.M.gsPre();
  ok('B3 documento vuoto: la frase, nessuna conferma', !w.M.GS.conf && /Escribe el RUT/.test(w.M.GS.msg), w.M.GS);
  w.dom.els.gsDoc = { value: '11.111.111-1' }; w.dom.els.gsMail = { value: 'no-es-correo' }; w.M.gsPre();
  ok('B4 correo storto: la frase, nessuna conferma', !w.M.GS.conf && /Revisa el correo/.test(w.M.GS.msg), w.M.GS);
  w.dom.els.gsMail.value = 'prova@esempio.test'; w.M.gsPre(); h = w.M.cardGuiaBorra();
  ok('B5 la conferma: «¿Seguro?» e «Sí, pedir», campi bloccati', w.M.GS.conf && /¿Seguro\? Queda registrada/.test(h) && /data-a="gsSi"[^>]*>Sí, pedir</.test(h) && /id="gsDoc"[^>]* disabled/.test(h), h);
  await w.M.gsSi();
  const b = w.inviati[0] || {};
  ok('B6 il payload: verbo guia_solicitud_borrado, PIN, uid gsb- con coda di 8 lettere/cifre, doc_tipo, doc_num, responder_a', w.inviati.length === 1 && b.verbo === 'guia_solicitud_borrado' && b.pin_jl === '0000' && /^gsb-[0-9a-z]+-[0-9a-z]{8}$/.test(b.uid_gesto) && b.doc_tipo === 'rut' && b.doc_num === '11.111.111-1' && b.responder_a === 'prova@esempio.test', b);
  ok('B7 🔒 dopo la risposta documento e correo non sono più nel foglio né nei campi', w.M.GS.doc === '' && w.M.GS.mail === '' && w.dom.els.gsDoc.value === '' && w.dom.els.gsMail.value === '' && !/11\.111|prova@/.test(JSON.stringify(w.M.GS)), w.M.GS);
  h = w.M.cardGuiaBorra();
  ok('B8 registrada: il comprobante col N°, la data a Santiago, i 7 días, «al correo que nos diste», la foto', /✓ Solicitud de borrado registrada/.test(h) && new RegExp('N° ' + b.uid_gesto.slice(-6).toUpperCase()).test(h) && /16-12-2026 15:50/.test(h) && /7 días/.test(h) && /al correo que nos diste/.test(h) && /Saca una foto/.test(h) && !/11\.111|prova@/.test(h), h);
  ok('B9 un gesto riuscito libera l\'uid: la solicitud dopo è un altro gesto', w.M.GS.uid === '' && w.M.GS.imp === '', w.M.GS);
  w.M.clic('gsNueva'); h = w.M.cardGuiaBorra();
  ok('B10 «Listo · otra solicitud» torna al foglio vuoto', w.M.GS.fatto === null && /data-a="gsPre"/.test(h)); }
{ const w = mondo(src, ['guia_solicitud_on'], { ok: true, borde: true, esito: 'ya', codigo: 'NUOVO1', ingreso: '2026-12-16T18:50:00.000Z' });
  Object.assign(w.M.GS, { aperta: true, conf: true, doc: 'ZZ99999' }); await w.M.gsSi(); const h = w.M.cardGuiaBorra();
  ok('B11 «ya» senza primera: «Ya hay una solicitud», SENZA N°, data né «Saca una foto»', /Ya hay una solicitud/.test(h) && !/N° /.test(h) && !/Saca una foto/.test(h) && !/16-12-2026/.test(h), h); }
{ const w = mondo(src, ['guia_solicitud_on'], { ok: true, borde: true, esito: 'ya', primera: true, codigo: 'AB12CD', ingreso: '2026-12-01T15:00:00.000Z' });
  Object.assign(w.M.GS, { aperta: true, conf: true, doc: 'ZZ99999' }); await w.M.gsSi(); const h = w.M.cardGuiaBorra();
  ok('B12 «ya» con primera: il N° e la data della solicitud APERTA, «desde tu solicitud»', /N° AB12CD/.test(h) && /01-12-2026 12:00/.test(h) && /desde tu solicitud/.test(h) && !/al correo que nos diste/.test(h), h); }
{ let n = 0; const w = mondo(src, ['guia_solicitud_on'], () => (++n === 1 ? null : REG));
  Object.assign(w.M.GS, { aperta: true, conf: true, doc: 'ZZ99999' }); await w.M.gsSi();
  ok('B13 rete persa: «⏳ No sé si quedó registrada», l\'uid resta, il documento si svuota', /^⏳ No sé si quedó registrada/.test(w.M.GS.msg) && w.M.GS.uid !== '' && w.M.GS.doc === '', w.M.GS);
  Object.assign(w.M.GS, { conf: true, doc: 'zz 99999' }); await w.M.gsSi();
  ok('B14 lo stesso documento riscritto (spazi, minuscole) è lo STESSO gesto: stesso uid', w.inviati.length === 2 && w.inviati[0].uid_gesto === w.inviati[1].uid_gesto, w.inviati.map((x) => x.uid_gesto)); }
{ let n = 0; const w = mondo(src, ['guia_solicitud_on'], () => (++n === 1 ? null : REG));
  Object.assign(w.M.GS, { aperta: true, conf: true, doc: 'ZZ99999' }); await w.M.gsSi();
  Object.assign(w.M.GS, { conf: true, doc: 'YY88888' }); await w.M.gsSi();
  ok('B15 un altro documento dopo la rete persa è un ALTRO gesto: uid nuovo', w.inviati.length === 2 && w.inviati[0].uid_gesto !== w.inviati[1].uid_gesto, w.inviati.map((x) => x.uid_gesto)); }
{ const w = mondo(src, ['guia_solicitud_on'], { ok: false, borde: true, definitivo: true, error: 'doc_forma', mensaje: 'Revisa el documento: elige RUT o Pasaporte y escribe el número.' });
  Object.assign(w.M.GS, { aperta: true, conf: true, doc: 'ZZ99999' }); await w.M.gsSi();
  ok('B16 un no del bordo: la sua frase, nessun comprobante', /Revisa el documento/.test(w.M.GS.msg) && w.M.GS.fatto === null, w.M.GS); }
{ const w = mondo(src, ['guia_solicitud_on'], { ok: false, error: 'pin_jl_bloqueado', faltan_s: 120 });
  Object.assign(w.M.GS, { aperta: true, conf: true, doc: 'ZZ99999' }); await w.M.gsSi();
  ok('B17 PIN bloccato: «PIN bloqueado · espera 2 min»', /PIN bloqueado · espera 2 min/.test(w.M.GS.msg), w.M.GS.msg); }
{ const w = mondo(src, ['guia_solicitud_on'], REG); Object.assign(w.M.GS, { aperta: true, doc: 'ZZ99999', mail: 'prova@esempio.test', msg: 'x' }); w.dom.els.gsDoc = { value: 'ZZ99999' }; w.dom.els.gsMail = { value: 'prova@esempio.test' };
  w.M.clic('gsT');
  ok('B18 🔒 chiudere la card butta documento e correo', w.M.GS.aperta === false && w.M.GS.doc === '' && w.M.GS.mail === '' && w.dom.els.gsDoc.value === '', w.M.GS); }
ok('B19 ogni uid ha gli ultimi 6 tutti lettere/cifre (1000 estrazioni)', () => { const w = mondo(src, ['guia_solicitud_on'], REG); for (let i = 0; i < 1000; i++) if (!/^[0-9a-z]{6}$/.test(w.M.gsUid().slice(-6))) return false; return true; });
ok('B19b anche quando il caso dà una coda corta (Math.random = 0.5 ⇒ "i"), gli ultimi 6 sono lettere/cifre', () => { const w = mondo(src, ['guia_solicitud_on'], REG); const r0 = Math.random; Math.random = () => 0.5; try { return /^[0-9a-z]{6}$/.test(w.M.gsUid().slice(-6)); } finally { Math.random = r0; } });
ok('B20 DEMO: la card nuova non compare (gsOn è falsa in DEMO)', () => { const w = mondo(src, ['guia_solicitud_on'], REG, true); w.M.GR.aperta = true; return !/Pedir que la borren|Una guía pide/.test(w.M.cardGuiaBorra()); });
ok('B21 nessun localStorage né console nel blocco nuovo', () => { const a = src.indexOf('LA SOLICITUD DE BORRADO ═══'), b = src.indexOf('function cardLista()', a); const t = src.slice(a, b); return a > 0 && b > a && !/localStorage\.|console\./.test(t); });
ok('la versione del vetro è v0.6.104', /id="ver">jl v0\.6\.104</.test(src));
console.log(v + ' verdi · ' + r + ' rossi · MUT ' + MUT);
process.exit(r ? 1 : 0);
