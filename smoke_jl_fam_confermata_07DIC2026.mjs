// [07-dic · PROGRAMMATRICE #121 ②a · jl v0.6.95] smoke della PRIMA testa sul vetro: le funzioni VERE di jl.html (cpFamC, cpCard, cpCierra, il ramo cpAbre)
// estratte per nome, con stub di esc/pesos/salLocale/cjPost. Uso: node smoke_jl_fam_confermata_07DIC2026.mjs [jl.html]
import fs from 'fs';
const src = fs.readFileSync(process.argv[2] || 'jl.html', 'utf8').replace(/\r\n/g, '\n');
const fnSrc = (name) => { const a = src.search(new RegExp('(async )?function ' + name + '\\(')); if (a < 0) throw new Error('manca ' + name); let i = src.indexOf('{', a), d = 0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { d--; if (d === 0) break; } } return src.slice(a, i + 1); };
const varSrc = (name) => { const a = src.indexOf('var ' + name + ' = '); let i = a, d = 0, q = null; for (; i < src.length; i++) { const ch = src[i]; if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; } if (ch === "'" || ch === '"') { q = ch; continue; } if (ch === '{' || ch === '[') d++; else if (ch === '}' || ch === ']') d--; else if (ch === ';' && d === 0) break; } return src.slice(a, i + 1); };
const abre = (() => { const a = src.indexOf("  else if (a === 'cpAbre') {"); const b = src.indexOf('jlPinta(true); }', a); return src.slice(a + "  else if (a === 'cpAbre') ".length, b + 'jlPinta(true); }'.length); })();
let v = 0, r = 0; const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, String(JSON.stringify(x)).slice(0, 400)); } };
const mondo = (leve) => {
  const inviati = [];
  const f = new Function('salLocale', 'cjPost', 'el', [varSrc('CP'), varSrc('CP_PARA'), varSrc('CP_ERR'), 'var DEMO = false, SES = { pin: "1234" };',
    'function esc(x){return String(x==null?"":x)} function pesos(n){return "$"+n} function jlPinta(){} function cpPagoHtml(){return ""} function cpAnulaHtml(){return ""} function cpCobra(){}',
    fnSrc('cpOn'), fnSrc('cpCobroOn'), (src.includes('function cpNocobroOn(') ? fnSrc('cpNocobroOn') + fnSrc('cpNocobroHtml') + fnSrc('cpNocobra') : ''), fnSrc('cpFamC'), fnSrc('cpCard'), fnSrc('cpCierra'),
    'function apri(){ ' + abre + ' }', 'return { CP: CP, cpCard: cpCard, cpCierra: cpCierra, apri: apri };'].join('\n'));
  const el = { k: '', getAttribute: () => el.k };
  const M = f((k) => leve.indexOf(k) >= 0, async (b) => { inviati.push(b); return { ok: true }; }, el);
  return { M, el, inviati };
};
const CONF = { conto_id: 'c121', dia: '2026-12-04', mesa: '121', mesero: 'Anthony', consumo: 26000, pagato: 0, resta: 26000, prueba: false,
  fam_confirmada: { peticion_id: 'pet-fam-121-aaaa', jl: 'JL2', quien: 'Ale', para: 'Familia Rossi', motivo: 'cena de la familia', ts: '2026-12-04T23:05:00Z' } };
const NORM = { conto_id: 'c82', dia: '2026-12-05', mesa: '82', consumo: 32520, pagato: 0, resta: 32520, prueba: false };
let w = mondo(['cuentas_pasadas_on']);
w.M.CP.r = { ok: true, cuentas: [CONF, NORM] }; w.M.CP.ts = Date.now();
let h = w.M.cpCard();
ok('la riga col FAM confermato dice «Cerrar FAM confirmada» e da chi', /Cerrar FAM confirmada/.test(h) && /FAM confirmada por JL2 · para Familia Rossi: falta solo cerrarla/.test(h), h.slice(0, 600));
ok('la riga senza resta «Cerrar como FAM»', (h.match(/Cerrar como FAM/g) || []).length >= 1);
w.el.k = 'c121'; w.M.apri();
ok('aprendo: per chi e il perché partono dalla petición', w.M.CP.sel === 'c121' && w.M.CP.para === 'Familia Rossi' && w.M.CP.mot === 'cena de la familia', w.M.CP);
h = w.M.cpCard();
ok('🩸 il modulo NON chiede il código, dice chi l\'ha confermata, e il «para» della petición è fra i bottoni', !/cpCod/.test(h) && /ya la confirmó JL2/.test(h) && /data-k="Familia Rossi"/.test(h) && /Cerrar FAM confirmada · \$26000/.test(h), h);
await w.M.cpCierra();
ok('🩸 il payload: peticion_id, NIENTE codigo_fam, para e motivo della petición, il PIN del JL', w.inviati.length === 1 && w.inviati[0].verbo === 'fam_conto_pasado' && w.inviati[0].peticion_id === 'pet-fam-121-aaaa' && !('codigo_fam' in w.inviati[0]) && w.inviati[0].para === 'Familia Rossi' && w.inviati[0].motivo === 'cena de la familia' && w.inviati[0].pin_jl === '1234' && w.inviati[0].prueba === false, w.inviati);
ok('il messaggio del sì', /cerrada: FAM confirmada/.test(w.M.CP.msg), w.M.CP.msg);
// il conto normale: la strada di ieri, byte per byte
w = mondo(['cuentas_pasadas_on']); w.M.CP.r = { ok: true, cuentas: [NORM] }; w.M.CP.ts = Date.now();
w.el.k = 'c82'; w.M.apri();
ok('senza fam_confirmada: aprendo, per chi e il perché vuoti come ieri', w.M.CP.para === '' && w.M.CP.mot === '');
h = w.M.cpCard();
ok('senza fam_confirmada: il código c\'è', /cpCod/.test(h) && /Cerrar como FAM · \$32520/.test(h));
w.M.CP.para = 'Ale'; w.M.CP.mot = 'cena del personal'; await w.M.cpCierra();
ok('senza código: «Falta el código FAM», nessun invio', w.inviati.length === 0 && /Falta el código FAM/.test(w.M.CP.msg));
w.M.CP.cod = '7777'; await w.M.cpCierra();
ok('🩸 il payload di ieri: le stesse chiavi nello stesso ordine, niente peticion_id', w.inviati.length === 1 && JSON.stringify(Object.keys(w.inviati[0])) === JSON.stringify(['verbo', 'pin_jl', 'conto_id', 'para', 'motivo', 'codigo_fam', 'uid_gesto', 'prueba']), w.inviati);
// un fam_confirmada su una prova non vale
w = mondo(['cuentas_pasadas_on']); w.M.CP.r = { ok: true, cuentas: [Object.assign({}, CONF, { conto_id: 'c998', mesa: '998', prueba: true })] }; w.M.CP.ts = Date.now();
h = w.M.cpCard();
ok('una prova resta «Cerrar prueba» anche con il campo', /Cerrar prueba/.test(h) && !/FAM confirmada/.test(h));
// il para della petición vuoto (la 129): il JL deve scegliere
w = mondo(['cuentas_pasadas_on']); w.M.CP.r = { ok: true, cuentas: [Object.assign({}, CONF, { fam_confirmada: Object.assign({}, CONF.fam_confirmada, { para: '' }) })] }; w.M.CP.ts = Date.now();
w.el.k = 'c121'; w.M.apri(); await w.M.cpCierra();
ok('para vuoto nella petición: «Elige para quién», nessun invio', w.inviati.length === 0 && /Elige para quién/.test(w.M.CP.msg), w.M.CP.msg);
ok('la versione del vetro è v0.6.95 o dopo', /id="ver">jl v0\.6\.(9[5-9]|1\d\d)</.test(src));
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
