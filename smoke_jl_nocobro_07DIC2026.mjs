// [07-dic · PROGRAMMATRICE #121 ②b · jl v0.6.96] smoke della PRIMA testa sul vetro: «No cobrado» nella card dei conti passati. Funzioni VERE di jl.html estratte per nome.
// Uso: node smoke_jl_nocobro_07DIC2026.mjs [jl.html]
import fs from 'fs';
const src = fs.readFileSync(process.argv[2] || 'jl.html', 'utf8').replace(/\r\n/g, '\n');
const fnSrc = (name) => { const a = src.search(new RegExp('(async )?function ' + name + '\\(')); if (a < 0) throw new Error('manca ' + name); let i = src.indexOf('{', a), d = 0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { d--; if (d === 0) break; } } return src.slice(a, i + 1); };
const varSrc = (name) => { const a = src.indexOf('var ' + name + ' = '); let i = a, d = 0, q = null; for (; i < src.length; i++) { const ch = src[i]; if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; } if (ch === "'" || ch === '"') { q = ch; continue; } if (ch === '{' || ch === '[') d++; else if (ch === '}' || ch === ']') d--; else if (ch === ';' && d === 0) break; } return src.slice(a, i + 1); };
const ramo = (nome) => { const a = src.indexOf("  else if (a === '" + nome + "') {"); const b = src.indexOf('jlPinta(true); }', a); return src.slice(a + ("  else if (a === '" + nome + "') ").length, b + 'jlPinta(true); }'.length); };
let v = 0, r = 0; const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, String(JSON.stringify(x)).slice(0, 400)); } };
const mondo = (leve, risposta) => {
  const inviati = [];
  const f = new Function('salLocale', 'cjPost', 'el', [varSrc('CP'), varSrc('CP_PARA'), varSrc('CP_ERR'), 'var DEMO = false, SES = { pin: "1234" };',
    'function esc(x){return String(x==null?"":x)} function pesos(n){return "$"+n} function jlPinta(){} function cpPagoHtml(){return ""} function cpAnulaHtml(){return "ANULA"} function cpCobra(){}',
    fnSrc('cpOn'), fnSrc('cpCobroOn'), fnSrc('cpNocobroOn'), fnSrc('cpNocobroHtml'), fnSrc('cpNocobra'), fnSrc('cpFamC'), fnSrc('cpCard'), fnSrc('cpCierra'),
    'function apriNc(){ ' + ramo('cpNocobro') + ' }', 'return { CP: CP, cpCard: cpCard, cpCierra: cpCierra, apriNc: apriNc };'].join('\n'));
  const el = { k: '', getAttribute: () => el.k };
  const M = f((k) => leve.indexOf(k) >= 0, async (b) => { inviati.push(b); return typeof risposta === 'function' ? risposta(b) : (risposta || { ok: true, aviso: 'en_cola' }); }, el);
  return { M, el, inviati };
};
const C121 = { conto_id: 'c121', dia: '2026-12-04', mesa: '121', consumo: 26000, pagato: 0, resta: 26000, prueba: false };
const C111 = { conto_id: 'c111', dia: '2026-12-01', mesa: '111', consumo: 30000, pagato: 10000, resta: 20000, prueba: false };
const C998 = { conto_id: 'c998', dia: '2026-12-05', mesa: '998', consumo: 1000, pagato: 0, resta: 1000, prueba: true };
let w = mondo(['cuentas_pasadas_on', 'cp_nocobro_on']);
w.M.CP.r = { ok: true, cuentas: [C121, C111, C998] }; w.M.CP.ts = Date.now();
let h = w.M.cpCard();
ok('🩸 leva accesa: «No cobrado» c\'è sulla 121 (senza pagos), NON sulla 111 (con pagos) né sulla prova', (h.match(/data-a="cpNocobro"/g) || []).length === 1 && /data-a="cpNocobro" data-k="c121"/.test(h), h);
ok('la nota in fondo spiega «No cobrado»', /«No cobrado» cierra una cuenta que no se pudo cobrar/.test(h));
w.el.k = 'c121'; w.M.apriNc();
h = w.M.cpCard();
ok('aperto: dice che resta come perdita e che si avvisa, chiede il perché, niente código', /se cierra como <b>no cobrada<\/b>: queda escrita como pérdida y se avisa a administración/.test(h) && /Por qué no se cobró/.test(h) && !/cpCod/.test(h) && /Cerrar como no cobrada/.test(h), h);
await w.M.cpCierra();
ok('perché vuoto: «motivo corto», nessun invio', w.inviati.length === 0 && /muy corto/.test(w.M.CP.msg), w.M.CP.msg);
w.M.CP.mot = 'se fueron sin pagar'; await w.M.cpCierra();
ok('🩸 il payload: verbo nocobro_conto_pasado, conto_id, perché, PIN, uid_gesto; niente código, niente monto', w.inviati.length === 1 && w.inviati[0].verbo === 'nocobro_conto_pasado' && w.inviati[0].conto_id === 'c121' && w.inviati[0].motivo === 'se fueron sin pagar' && w.inviati[0].pin_jl === '1234' && /^cpn-/.test(w.inviati[0].uid_gesto) && !('codigo_fam' in w.inviati[0]) && !('monto' in w.inviati[0]), w.inviati);
ok('ok: la riga sparisce e il messaggio dice che si avvisa', w.M.CP.chiusi.c121 && w.M.CP.sel === null && /cerrada como no cobrada · se avisa a administración/.test(w.M.CP.msg), w.M.CP.msg);
// senza canale
w = mondo(['cuentas_pasadas_on', 'cp_nocobro_on'], { ok: true, aviso: 'sin_canal' }); w.M.CP.r = { ok: true, cuentas: [C121] }; w.M.CP.ts = Date.now();
w.el.k = 'c121'; w.M.apriNc(); w.M.CP.mot = 'se fueron sin pagar'; await w.M.cpCierra();
ok('🩸 aviso sin_canal: il JL lo legge («administración NO fue avisada: avísale tú»)', /administración NO fue avisada: avísale tú/.test(w.M.CP.msg), w.M.CP.msg);
// ritento: la stessa chiave
let n = 0; w = mondo(['cuentas_pasadas_on', 'cp_nocobro_on'], () => (++n === 1 ? null : { ok: true })); w.M.CP.r = { ok: true, cuentas: [C121] }; w.M.CP.ts = Date.now();
w.el.k = 'c121'; w.M.apriNc(); w.M.CP.mot = 'se fueron sin pagar'; await w.M.cpCierra(); await w.M.cpCierra();
ok('un ritento dopo un no di rete riusa la STESSA uid_gesto', w.inviati.length === 2 && w.inviati[0].uid_gesto === w.inviati[1].uid_gesto, w.inviati);
// un no del bordo
w = mondo(['cuentas_pasadas_on', 'cp_nocobro_on'], { ok: false, error: 'conto_con_pagos', mensaje: 'Esa cuenta tiene pagos: registra el pago que falta, no «no cobrado».' }); w.M.CP.r = { ok: true, cuentas: [C121] }; w.M.CP.ts = Date.now();
w.el.k = 'c121'; w.M.apriNc(); w.M.CP.mot = 'se fueron sin pagar'; await w.M.cpCierra();
ok('un no del bordo: la sua frase, la riga resta', /Esa cuenta tiene pagos/.test(w.M.CP.msg) && !w.M.CP.chiusi.c121);
// leva spenta
w = mondo(['cuentas_pasadas_on']); w.M.CP.r = { ok: true, cuentas: [C121] }; w.M.CP.ts = Date.now();
h = w.M.cpCard();
ok('🧯 leva spenta: nessun bottone, nessuna nota', !/cpNocobro/.test(h) && !/«No cobrado»/.test(h));
w.M.CP.sel = 'c121'; w.M.CP.modo = 'nocobro'; w.M.CP.mot = 'se fueron sin pagar'; await w.M.cpCierra();
ok('🧯 leva spenta e modo rimasto «nocobro»: nessun invio (e mai una FAM per sbaglio)', w.inviati.length === 0, w.inviati);
ok('la versione del vetro è v0.6.96', /id="ver">jl v0\.6\.96</.test(src));
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
