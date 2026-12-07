// [07-dic · PROGRAMMATRICE · #120 · D-679] smoke dell'AUTRICE (non è il banco). unete v0.3 + lista_enrolar v0.2.11:
// le parole vietate in pubblico · i testi Founder UGUALI a LEGALES · la casella mai spuntata e nascosta finché la leva è spenta ·
// niente proyectos-v1 · lista-v1 invariato · nessuna risorsa esterna · il ritiro del solo Founder in lista_enrolar.
// Uso: node smoke_unete_v3_07DIC2026.mjs [radice] [file LEGALES]
import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
const ROOT = process.argv[2] || '.';
const LEG = process.argv[3] || 'C:/Users/Admin/Desktop/ECOSISTEMA_MASTER_PC/ATALAYA/9_ORGANIZZAZIONE_ATALAYA/REPARTI/ADMIN/ESITI/2026-12-07_testo_founder_unete.md';
let v = 0, r = 0;
const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, x === undefined ? '' : String(JSON.stringify(x)).slice(0, 500)); } };
const U = fs.readFileSync(path.join(ROOT, 'unete.html'), 'utf8').replace(/\r\n/g, '\n');
const E = fs.readFileSync(path.join(ROOT, 'lista_enrolar.html'), 'utf8').replace(/\r\n/g, '\n');
const TITULAR = "const TITULAR = 'Inversiones y Comercializadora Kele Ltda. · RUT 76.649.330-0';";

/* ciò che il cliente può leggere: senza commenti HTML, senza <style>, senza commenti JS, senza la ragione sociale di KELE (D-568, obbligatoria) */
function pubblico(src) {
  return src.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[\s;{}])\/\/[^\n]*/g, '$1').split(TITULAR).join(' ');
}
const PU = pubblico(U);
const VIETATE = /invert|inversi[oó]n|inversionista|particip|utilidad|rentabilidad|retorno|acciones|\bsocios?\b|capital/gi;
ok('🔴 unete: nessuna parola vietata nel testo pubblico (invertir, inversión, participación, utilidades, rentabilidad, retorno, acciones, socio, capital)', !(PU.match(VIETATE)), PU.match(VIETATE));
ok('(controllo) il filtro delle parole vietate morde: lo stesso testo con «socio» e «inversión» è rosso', ('x ' + PU + ' socio inversión').match(VIETATE).length === 2);
ok('la riga del titolare KELE c è, intera (D-568, LEGALES §2)', U.includes(TITULAR) && /'Responsable de tus datos: ' \+ TITULAR/.test(U));
ok('🔴 nessun prezzo né percentuale promessi (LUZ 🔴): niente «%» nel testo, niente «precios exclusivos», niente «tu precio»', !/\d\s*%/.test(PU) && !/precios exclusivos/i.test(PU) && !/tu precio/i.test(PU), (PU.match(/.{30}(%|tu precio|precios exclusivos).{30}/i) || [])[0]);
/* ✏️ [v0.3.1 · Alberto 19:44] i tre benefici approvati, testo esatto della pagina r.477-479, DOPO i tre di prima; eventos privados non ha riga (sta in «por venir») */
const NUOVI = ['<b>Acceso preferente:</b> en noches con fila, entras primero mostrando tu link.', '<b>Reservas con prioridad:</b> reservas antes que el público para fechas y eventos especiales.', '<b>Happy Hour de La Lista</b> y otros beneficios por venir.'];
ok('[19:44] i tre benefici approvati, testo esatto, in ordine, dopo «muy pronto»', NUOVI.every((s) => U.includes(s)) && U.indexOf('id="proBenef"') < U.indexOf(NUOVI[0]) && U.indexOf(NUOVI[0]) < U.indexOf(NUOVI[1]) && U.indexOf(NUOVI[1]) < U.indexOf(NUOVI[2]));
ok('🔴 nessuna promessa senza il sì di Alberto: eventos privados senza riga, HH solo dentro «por venir»', !/eventos? privad/i.test(PU) && (PU.match(/happy hour/gi) || []).length === 1 && !/\bHH\b/.test(PU));
ok('[D-680] la riga dei benefici è UN segnaposto: la costante BENEFICIO_MIEMBRO, «muy pronto», messa in textContent', /const BENEFICIO_MIEMBRO = 'Beneficios exclusivos para miembros, muy pronto\.';/.test(U) && /\$\('proBenef'\)\.textContent = BENEFICIO_MIEMBRO;/.test(U) && (PU.match(/Beneficios exclusivos/g) || []).length === 1, (PU.match(/Beneficios exclusivos/g) || []).length);
ok('la testata: «La Lista», «Club de Backstage», «Tú postulas, Backstage decide.»', />La Lista<\/h1>/.test(U) && />Club de Backstage</.test(U) && /Tú postulas, <em>Backstage decide\.<\/em>/.test(U));
ok('niente «Pinsita» nel testo pubblico (il nome è Backstage)', !/pinsita/i.test(PU.replace(/pinsita-borde\.alberto-agostini\.workers\.dev|pinsita_member_|pinsita_dispositivo|menu\.pinsita\.cl/g, '')), (PU.match(/.{20}pinsita.{20}/i) || [])[0]);

// i testi Founder = LEGALES, parola per parola
const L = fs.readFileSync(LEG, 'utf8').replace(/\r\n/g, '\n');
const pulisci = (s) => s.replace(/<[^>]+>/g, '').replace(/\*\*/g, '').replace(/^>\s*/, '').replace(/\s+/g, ' ').trim();
const legCasella = pulisci((L.match(/^> \*\*Quiero ser Founder de AURORA\*\*.*$/m) || [''])[0]);
const legTit = pulisci((L.match(/^> \*\*FOUNDER · AURORA\*\*$/m) || [''])[0]);
const legL1 = pulisci((L.match(/^> Sé de los primeros.*$/m) || [''])[0]);
const legL2 = pulisci((L.match(/^> Preestrenos.*$/m) || [''])[0]);
const cost = (src, n) => { const m = src.match(new RegExp('const ' + n + " = '([^']*)';")); return m ? pulisci(m[1]) : null; };
ok('Founder: la casella è il testo di LEGALES §1, parola per parola', legCasella && cost(U, 'AVISO_FO') === legCasella, [cost(U, 'AVISO_FO'), legCasella]);
ok('Founder: titolo e due righe = LEGALES §3', legTit && cost(U, 'FO_TIT') === legTit && cost(U, 'FO_L1') === legL1 && cost(U, 'FO_L2') === legL2, [cost(U, 'FO_TIT'), cost(U, 'FO_L1'), cost(U, 'FO_L2'), legTit, legL1, legL2]);
ok('Founder: versione founder-aurora-v1, la stessa in unete e lista_enrolar, stesso testo', /const CONSENSO_FO = 'founder-aurora-v1';/.test(U) && /const CONSENSO_FO = 'founder-aurora-v1';/.test(E) && cost(E, 'AVISO_FO') === cost(U, 'AVISO_FO'));
ok('🔴 nessuna casella nasce spuntata (nessun attributo checked) e il blocco Founder nasce nascosto', !/<input[^>]*\bchecked\b/i.test(U) && /<div class="founder hide" id="bFounder">/.test(U) && !/<input[^>]*\bchecked\b/i.test(E) && /<label class="aviso hide" id="lFo">/.test(E) && /<label class="aviso hide" id="lQueFo">/.test(E));
ok('🔴 Founder separato da lista-v1: casella sua (fFo), campo suo (consenso_founder), mandato SOLO se visibile E spuntato', /const fo = ST\.founder && \$\('fFo'\)\.checked;/.test(U) && /\.\.\.\(fo \? \{ consenso_founder: CONSENSO_FO \} : \{\}\)/.test(U) && /ST\.founder && \$\('fFo'\)\.checked \? \{ consenso_founder: CONSENSO_FO \}/.test(E));
ok('Founder visibile solo con /salud flags.miembro_founder_on (levaLocaliPag), in demo sempre; spenta ⇒ casella tolta', /levaLocaliPag\(j && j\.flags && j\.flags\.miembro_founder_on, LOCAL\)/.test(U) && /if \(!on\) \$\('fFo'\)\.checked = false;/.test(U) && /levaLocaliPag\(j && j\.flags && j\.flags\.miembro_founder_on, LOCAL\)/.test(E));
ok('svuota toglie anche la spunta Founder', /\$\('fFo'\)\.checked = false; \$\('fErr'\)/.test(U) && /\$\('fFo'\)\.checked = false; \$\('fErr'\)/.test(E));
ok('🔴 proyectos-v1 TOLTA da unete (né costante né casella né campo)', !/proyectos/i.test(U.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '')));

// lista-v1 e ofertas-v1 invariati rispetto al vivo dd2ae72
let vivo = '';
try { vivo = execSync('git show dd2ae72:unete.html', { cwd: ROOT, encoding: 'utf8' }).replace(/\r\n/g, '\n'); } catch (e) { vivo = ''; }
const riga = (src, n) => (src.match(new RegExp('^const ' + n + ' = .*$', 'm')) || [''])[0];
ok('lista-v1: CONSENSO e AVISO identici a dd2ae72', vivo && riga(U, 'AVISO') === riga(vivo, 'AVISO') && riga(U, 'CONSENSO') === riga(vivo, 'CONSENSO') && riga(U, 'AVISO') !== '', [riga(U, 'AVISO').slice(0, 60)]);
ok('ofertas-v1 identico a dd2ae72', vivo && riga(U, 'AVISO_OF') === riga(vivo, 'AVISO_OF') && riga(U, 'CONSENSO_OF') === riga(vivo, 'CONSENSO_OF'));
/* ✏️ [v0.3.3 · VERTICE 19:53] il testo dopo l'invio NON è più quello di dd2ae72: è quello delle 48 ore (il confronto esatto con la pagina è in smoke_v033) */
ok('dopo l invio: il testo delle 48 ore; riaprendo, «en espera de aprobación» come in dd2ae72', ['¡Gracias por postular a La Lista', 'Revisamos cada postulación en las próximas 48 horas. ', 'Cuando te acepten, este mismo link te mostrará tu tarjeta: guárdalo y ábrelo desde este teléfono.'].every((s) => U.includes(s)) && U.includes('Tu postulación está en espera de aprobación') && vivo.includes('Tu postulación está en espera de aprobación') && !U.includes('¡Postulación recibida'));
ok('il celular è il primo campo, la data obbligatoria', U.indexOf('id="fTel"') < U.indexOf('id="fNom"') && U.indexOf('id="fNom"') < U.indexOf('id="fNacD"') && /if \(!nac\) \{ \$\('fErr'\)\.textContent = MSG\.fecha_vuota; return; \}/.test(U));
ok('🔴 DEVICE-CLASS 1, nessuna risorsa esterna che faccia aspettare (img, link, font, @import, script src, url(http))', /DEVICE-CLASS: 1/.test(U) && !/<img|<link|@import|<script[^>]+src=|url\(\s*['"]?http|fonts\.g/i.test(U));
ok('id="ver" bumpato: unete v0.3.3 · lista_enrolar v0.2.13', /<span id="ver">unete v0\.3\.3 · 07dic · ramo<\/span>/.test(U) && /<span id="ver">lista_enrolar v0\.2\.13 · 07dic · ramo<\/span>/.test(E));

// lista_enrolar: il ritiro del SOLO Founder
ok('lista_enrolar: «Ya no quiere novedades de AURORA» ⇒ POST /miembro/founder/<LOCAL>, frase sua, demo che risponde muto', /<b>Ya no quiere novedades de AURORA\.<\/b>/.test(E) && /post\(\(fo \? '\/miembro\/founder\/' : solo \? '\/miembro\/ofertas\/' : '\/miembro\/olvidame\/'\)/.test(E) && /ya no le escribimos sobre AURORA/.test(E) && /path\.startsWith\('\/miembro\/founder\/'\)\) return \{ ok: true/.test(E));
ok('lista_enrolar: la scelta Founder si azzera all apertura e cambia l uid', /\$\('oQueFo'\)\.checked = false; \$\('oQueTodo'\)/.test(E) && /\['oTel', 'oPre', 'oQueOf', 'oQuePr', 'oQueFo', 'oQueTodo'\]/.test(E) && /if \(!solo && !todo && !fo\)/.test(E));
ok('🔴 lista_enrolar: nessuna parola vietata nei testi NUOVI del Founder', !(cost(E, 'AVISO_FO') + ' Ya no quiere novedades de AURORA. Deja de ser Founder y sigue en La Lista. ya no le escribimos sobre AURORA. Sigue en La Lista.').match(VIETATE));
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
