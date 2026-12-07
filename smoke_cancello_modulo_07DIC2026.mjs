// [07-dic · PROGRAMMATRICE · #120 · Alberto 19:49 «o è giusto o non passa oltre» · 19:50 «la data al formato cileno»] smoke dell'AUTRICE (non è il banco).
// Fa GIRARE il codice vero delle due pagine (TEL_OK/telE164/TEL_MSG, oggiIso/anni, MSG e il blocco CANCELLO-MODULO, estratti dal file) su un DOM finto,
// nei due versi, e per ogni prova un MUTANTE del codice che la deve far diventare rossa (un mutante che non gira non vale: è segnato rosso a parte).
// Uso: node smoke_cancello_modulo_07DIC2026.mjs [radice]
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const ROOT = process.argv[2] || '.';
let v = 0, r = 0;
const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, x === undefined ? '' : String(JSON.stringify(x)).slice(0, 400)); } };

function pezzo(src, da, a, incl) { const i = src.indexOf(da); if (i < 0) throw new Error('manca ' + da); const j = src.indexOf(a, i + da.length); if (j < 0) throw new Error('manca ' + a); return src.slice(i, j + (incl ? a.length : 0)); }
function codice(file) {
  const s = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
  return {
    tel: pezzo(s, 'const TEL_OK', '\nconst MSG', false),
    eta: pezzo(s, 'function oggiIso', '\n', true) + pezzo(s, 'function anni', '\n', true),
    msg: pezzo(s, 'const MSG = {', '\n};', true),
    cancello: pezzo(s, '/* ═══ CANCELLO-MODULO', 'FINE CANCELLO-MODULO ═══ */', true),
  };
}
/* il DOM finto: solo ciò che il blocco tocca */
function el(id) {
  const cls = new Set(), L = {};
  return { id, value: '', disabled: false, textContent: '', innerHTML: '', checked: false,
    classList: { toggle(c, on) { const s = on === undefined ? !cls.has(c) : !!on; if (s) cls.add(c); else cls.delete(c); return s; }, contains: (c) => cls.has(c) },
    addEventListener(t, f) { (L[t] = L[t] || []).push(f); }, fire(t) { (L[t] || []).forEach((f) => f()); } };
}
const DENTRO = ['fNom', 'fNacD', 'fNacM', 'fNacA', 'fMail', 'fOk', 'fOf', 'fFo', 'fReco', 'bManda'];
function scena(c, mut) {
  const E = {}; ['fPre', 'fTel', 'fTelErr', 'fNacErr', 'fResto'].concat(DENTRO).forEach((id) => { E[id] = el(id); });
  E.fPre.value = '56';
  E.fResto.querySelectorAll = () => DENTRO.map((id) => E[id]);
  const ctx = vm.createContext({ $: (id) => E[id], Date, String, Number, Array });
  let src = c.tel + '\n' + c.eta + '\n' + c.msg + '\n' + c.cancello + '\n;riempiFecha(); cancello("scrive");';
  if (mut) { const s2 = src.split(mut[0]).join(mut[1]); if (s2 === src) throw new Error('mutante non applicato: ' + mut[0]); src = s2; }
  vm.runInContext(src, ctx);
  const f = (id, v2, ev) => { E[id].value = v2; E[id].fire(ev); };
  const data = (d, m, a) => { E.fNacD.value = String(d); E.fNacM.value = String(m); E.fNacA.value = String(a); E.fNacA.fire('change'); };
  return { E, ctx, f, data, spento: () => DENTRO.filter((id) => id !== 'bManda').every((id) => E[id].disabled), acceso: () => DENTRO.filter((id) => id !== 'bManda').every((id) => !E[id].disabled) };
}
const oggi = new Date();
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const tra18 = new Date(oggi.getFullYear() - 18, oggi.getMonth(), oggi.getDate());          // 18 anni esatti oggi
const domani18 = new Date(oggi.getFullYear() - 18, oggi.getMonth(), oggi.getDate() + 1);  // li compie domani

/* le prove: ognuna torna true se il comportamento è quello giusto */
const PROVE = {
  'P1 un numero sbagliato blocca: 8 cifre CL scrivendo = spento senza rosso; uscendo = rosso col messaggio del paese; 9 cifre che non iniziano per 9 = rosso subito': (c, m) => {
    const s = scena(c, m); s.f('fTel', '91234567', 'input');
    const a = s.spento() && s.E.bManda.disabled && !s.E.fTel.classList.contains('mal') && s.E.fTelErr.textContent === '';
    s.E.fTel.fire('blur');
    const b = s.E.fTel.classList.contains('mal') && s.E.fTelErr.textContent === 'Revisa ' + s.E.fTelErr.textContent.slice(7) && /en Chile son 9 números y empieza con 9\./.test(s.E.fTelErr.textContent) && s.spento();
    s.f('fTel', '812345678', 'input');
    return a && b && s.E.fTel.classList.contains('mal') && s.spento() && s.E.bManda.disabled;
  },
  'P2 un numero valido sblocca: 9 cifre CL ⇒ i campi si accendono, niente rosso; il bottone resta spento finché manca la data, poi si accende': (c, m) => {
    const s = scena(c, m); s.f('fTel', '91234567', 'input'); s.E.fTel.fire('blur');
    s.f('fTel', '912345678', 'input');
    const a = s.acceso() && !s.E.fTel.classList.contains('mal') && s.E.fTelErr.textContent === '' && s.E.bManda.disabled;
    s.data(5, 3, 1990);
    return a && !s.E.bManda.disabled;
  },
  'P3 il cambio di paese rivaluta: 912345678 valido per CL, non per AR ⇒ AR blocca e fa rosso col messaggio argentino, tornando a CL sblocca': (c, m) => {
    const s = scena(c, m); s.f('fTel', '912345678', 'input'); s.data(5, 3, 1990);
    const a = s.acceso() && !s.E.bManda.disabled;
    s.f('fPre', '54', 'change');
    const b = s.spento() && s.E.bManda.disabled && s.E.fTel.classList.contains('mal') && /Argentina son 10 u 11 números/.test(s.E.fTelErr.textContent);
    s.f('fPre', '56', 'change');
    return a && b && s.acceso() && !s.E.bManda.disabled && !s.E.fTel.classList.contains('mal');
  },
  'P4 incollare il numero intero (col prefisso e gli spazi) sblocca in un colpo solo': (c, m) => {
    const s = scena(c, m); s.f('fTel', '+56 9 1234 5678', 'input');
    const a = s.acceso() && !s.E.fTel.classList.contains('mal');
    const s2 = scena(c, m); s2.f('fTel', '56912345678', 'input');
    return a && s2.acceso();
  },
  'D1 29 febbraio: 2023 non passa (messaggio, bottone spento), 2024 passa': (c, m) => {
    const s = scena(c, m); s.f('fTel', '912345678', 'input');
    s.data(29, 2, 2003);
    const a = s.E.bManda.disabled && s.E.fNacErr.textContent === 'Esa fecha no existe: revisa el día y el mes.' && s.ctx.fechaNac() === null;
    s.data(29, 2, 2004);
    return a && !s.E.bManda.disabled && s.E.fNacErr.textContent === '' && s.ctx.fechaNac() === '2004-02-29';
  },
  'D2 31 in un mese di 30 giorni (31 aprile) non passa; 30 aprile passa': (c, m) => {
    const s = scena(c, m); s.f('fTel', '912345678', 'input');
    s.data(31, 4, 1990);
    const a = s.E.bManda.disabled && s.ctx.fechaNac() === null && /no existe/.test(s.E.fNacErr.textContent);
    s.data(30, 4, 1990);
    return a && !s.E.bManda.disabled;
  },
  'D3 18 anni esatti oggi passa': (c, m) => {
    const s = scena(c, m); s.f('fTel', '912345678', 'input');
    s.data(tra18.getDate(), tra18.getMonth() + 1, tra18.getFullYear());
    return !s.E.bManda.disabled && s.E.fNacErr.textContent === '' && s.ctx.fechaNac() === iso(tra18);
  },
  'D4 18 anni meno un giorno non passa, col messaggio dei 18': (c, m) => {
    const s = scena(c, m); s.f('fTel', '912345678', 'input');
    s.data(domani18.getDate(), domani18.getMonth() + 1, domani18.getFullYear());
    return s.E.bManda.disabled && s.E.fNacErr.textContent === 'La Lista es para mayores de 18 años.';
  },
  'D5 l ISO che parte ha gli zeri davanti: 5 marzo 1990 = 1990-03-05; un pezzo mancante = "" e bottone spento senza messaggio': (c, m) => {
    const s = scena(c, m); s.f('fTel', '912345678', 'input');
    s.data(5, 3, 1990);
    const a = s.ctx.fechaNac() === '1990-03-05';
    s.data('', 3, 1990);
    return a && s.ctx.fechaNac() === '' && s.E.bManda.disabled && s.E.fNacErr.textContent === '';
  },
  'D6 i selettori: día 1-31, i mesi in parole da enero a diciembre, gli anni da quest anno − 18 al 1900 (calcolati)': (c, m) => {
    const s = scena(c, m);
    const g = (h) => [...h.matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g)].map((x) => [x[1], x[2]]);
    const D = g(s.E.fNacD.innerHTML), M = g(s.E.fNacM.innerHTML), A = g(s.E.fNacA.innerHTML);
    return D.length === 32 && D[1][0] === '1' && D[31][0] === '31' && M.length === 13 && M[1][1] === 'enero' && M[12][1] === 'diciembre' && M[9][1] === 'septiembre' && A[1][0] === String(oggi.getFullYear() - 18) && A[A.length - 1][0] === '1900' && A[0][1] === 'Año';
  },
};
/* i mutanti: [prova, [testo, sostituto]] — ognuno deve far diventare ROSSA la sua prova */
const MUTANTI = [
  ['P1', ['  if (telE164(pre, raw)) return \'ok\';', '  return \'ok\';']],
  ['P2', ['const telOk = st === \'ok\';', 'const telOk = false;']],
  ['P3', ['$(\'fPre\').addEventListener(\'change\'', '$(\'fPre\').addEventListener(\'nessuno\'']],
  ['P4', ['$(\'fTel\').addEventListener(\'input\'', '$(\'fTel\').addEventListener(\'keyup\'']],
  ['D1', ['  const t = new Date(Date.UTC(A, M - 1, D));', '  if (M === 2 && D === 29) return null; const t = new Date(Date.UTC(A, M - 1, D));']],
  // (togliere il solo getUTCDate è un mutante EQUIVALENTE: il 31 aprile diventa 1 maggio e lo prende già il controllo del mese; si toglie tutto il controllo di calendario)
  ['D2', ['t.getUTCFullYear() !== A || t.getUTCMonth() !== M - 1 || t.getUTCDate() !== D', 'false']],
  ['D3', ['if (anni(f) < 18)', 'if (anni(f) <= 18)']],
  ['D4', ['if (anni(f) < 18)', 'if (anni(f) < 17)']],
  ['D5', ['String(M).padStart(2, \'0\')', 'String(M)']],
  ['D6', ['for (let a = anno - 18; a >= 1900; a--)', 'for (let a = anno; a >= 1900; a--)']],
];
const PAG = ['unete.html', 'lista_enrolar.html'];
const C = {}; for (const p of PAG) C[p] = codice(p);
ok('il blocco CANCELLO-MODULO è IDENTICO nelle due pagine', C[PAG[0]].cancello === C[PAG[1]].cancello);
ok('le regole del paese stanno SOLO in TEL_OK/TEL_MSG: il blocco non riscrive né regex di paese né frasi', !/\^9\[0-9\]|\{8\}|\{11\}|\{10,11\}|en Chile son|en Brasil|en Argentina/.test(C[PAG[0]].cancello));
ok('la regola dei 18 è anni() di prima: il blocco non calcola età da sé', /anni\(f\) < 18/.test(C[PAG[0]].cancello) && (C[PAG[0]].cancello.match(/getFullYear\(\)/g) || []).length === 1);   // l'unico getFullYear è l'anno corrente dei selettori
for (const p of PAG) {
  for (const [n, fn] of Object.entries(PROVE)) {
    let esito = false; try { esito = fn(C[p], null); } catch (e) { esito = false; console.log('  errore', p, n, e.message); }
    ok(p + ' · ' + n, esito);
  }
  for (const [n, mut] of MUTANTI) {
    const fn = PROVE[Object.keys(PROVE).find((k) => k.startsWith(n + ' '))];
    let morto = null; try { morto = !fn(C[p], mut); } catch (e) { morto = 'errore: ' + e.message; }
    ok(p + ' · mutante di ' + n + ' ucciso (e girava)', morto === true, morto);
  }
}
/* il campo spedito: stesso nome, stessa forma */
for (const p of PAG) {
  const s = fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
  ok(p + ' · il corpo manda ancora fecha_nacimiento: nac, e nac è l ISO di fechaNac()', /fecha_nacimiento: nac[,\s]/.test(s) && /const nacR = fechaNac\(\)/.test(s) && /const nac = nacR;/.test(s) && !/\$\('fNac'\)/.test(s) && !/type="date"/.test(s));
  ok(p + ' · i campi dopo il celular stanno dentro #fResto (Founder compreso) e il celular è il primo', s.indexOf('id="fTel"') < s.indexOf('<div id="fResto">') && ['id="fNom"', 'id="fNacD"', 'id="fFo"', 'id="bManda"'].every((k) => s.indexOf(k) > s.indexOf('<div id="fResto">')));
}
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
