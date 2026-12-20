// [15-dic · PROGRAMMATRICE #125 · G1 cumpleaños · jl v0.6.100 + sala_nueva v0.15.98.129] smoke della PRIMA testa (l'autrice): le funzioni VERE
// dei due vetri estratte per nome, con stub di esc/pesos/jlPinta/fetch/document. Non è il banco: il banco lo fa programmatrice-banco.
// Uso: node smoke_cumple_vetro_15DIC2026.mjs [jl.html] [sala_nueva.html]
import fs from 'fs';
const leggi = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const JL = leggi(process.argv[2] || 'jl.html'), SNH = leggi(process.argv[3] || 'sala_nueva.html');
const fnDi = (src) => (name) => { const a = src.search(new RegExp('(^|\\n)(async )?function ' + name + '\\(')); if (a < 0) throw new Error('manca ' + name); let i = src.indexOf('{', a), d = 0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { d--; if (d === 0) break; } } return src.slice(a, i + 1); };
const varDi = (src) => (name) => { const a = src.indexOf('var ' + name + ' = '); if (a < 0) throw new Error('manca var ' + name); let i = a, d = 0, q = null; for (; i < src.length; i++) { const ch = src[i]; if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; } if (ch === "'" || ch === '"') { q = ch; continue; } if (ch === '{' || ch === '[' || ch === '(') d++; else if (ch === '}' || ch === ']' || ch === ')') d--; else if (ch === ';' && d === 0) break; } return src.slice(a, i + 1); };
const fJ = fnDi(JL), vJ = varDi(JL), fS = fnDi(SNH);
let v = 0, r = 0; const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, String(JSON.stringify(x)).slice(0, 500)); } };

// ── il JL ──────────────────────────────────────────────────────────────────────────────────────────────
const FN_JL = ['jlEntraLeva', 'salFlag', 'salLocale', 'jlLevaLocali', 'cuOn', ...(/function cuOnP\(/.test(JL) ? ['cuMesaOk', 'cuOnP'] : []), 'cuEs', 'cuDati', 'cuMontoEsito', 'cuNombre', 'cuDia', 'cuMaxRol', 'cuMax', 'cuEleg', 'cuSel', 'cuUnitaRol',
  'cuUnita', 'cuRegalo', 'cuConsumo', 'cuFalta', 'cuInDubbio', 'cuPiu', 'cuCard', 'cuGesto', 'petPend', 'petMesas', 'petPost', 'petGesto', 'petEsito', 'petTipoOk', 'petEsFam',
  'petSinPorque', 'petDettaglio', 'petClase', 'petTitolo', 'petMotivo', 'petCosa', 'petEsce', 'petApri', 'petLista', 'petPorqueHtml'];
const mondoJL = ({ salud, qs = '', demo = false, rete = null }) => {
  const inviati = [], campi = { petPin: { value: '' }, cuMot: { value: '' } };
  const corpo = [
    'var DEMO = ' + demo + ', SES = { pin: "1234", codigo: "JL2", user: "Eduardo" }, CFG = { BORDE: "https://b", LOCAL: "BKS", T: "t" }, LOC_PG = { BKS: "BKS", RIESCO: "RSC", CANDELARIA: "CDL" };',
    'var ENTRA = {}, SAL = {}, SAL_LETTO = false, SAL_TS = 0, SAL_MUTO = false, JL_DOPO_GESTO_MS = 4000, JL_DEMO = { peticiones: [] };',
    'var location = { search: ' + JSON.stringify(qs) + ' };',
    vJ('PET'), vJ('PET_MOT'), vJ('SOL_OK'), vJ('CU'), vJ('CU_ESITO'), vJ('CU_QS'), vJ('CU_MAX'),
    'function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c];})} function pesos(n){return "$"+Math.round(Number(n)||0)}',
    'function jlPinta(){} function jlLeggi(){} function jlDisp(){return "disp"} function servicio(){return "<SERVICIO>"} function jlVerMin(){} function petDemo(b){return {ok:true,borde:true,stato:"confirmada"}}',
    'var document = { getElementById: function (k) { return CAMPI[k] || null; } };',
    ...FN_JL.map(fJ),
    'return { PET: PET, CU: CU, ' + FN_JL.map((n) => n + ': ' + n).join(', ') + ' };'];
  const fetch = async (url, o) => {
    if (/\/salud$/.test(url)) return { json: async () => salud };
    const b = JSON.parse(o.body); inviati.push({ url, b });
    if (rete) return rete(b);
    if (b.verbo === 'confirmar') return { json: async () => ({ ok: true, borde: true, peticion_id: b.peticion_id, stato: 'confirmada', esito: 'scritto', regalo: { monto: 26190, productos: [] }, foto: { tipo: 'cumple', tot: 58090, regalo: 26190, monto: 31900 } }) };
    return { json: async () => ({ ok: true, borde: true, peticion_id: b.peticion_id, stato: b.verbo === 'rechazar' ? 'rechazada' : 'pendiente' }) };
  };
  const M = new Function('fetch', 'CAMPI', 'setTimeout', 'clearTimeout', 'AbortController', corpo.join('\n'))(fetch, campi, () => 0, () => {}, class { constructor() { this.signal = {}; } abort() {} });
  return { M, inviati, campi };
};
const CUMPLE = () => ({ id: 'cna-abc', tipo: 'cumple', stato: 'pendiente', mesa: '81', min: 2, chi_pide: 'Gabriel', leida_ts: null, conto_id: 'C81',
  cumple: { socio: { miembro_id: 'MID-SEGRETO-77', nombre_visible: 'Camila' }, semana_desde: '2026-12-14', semana_hasta: '2026-12-20', consumo_total: 58090, max: { menu: 1, coctel: 3 },
    elegibles: [{ id: 'BKS-NOC-001', nombre: 'Menú de la Noche', precio: 20990, qty: 1, rol: 'menu' }, { id: 'BKS-COC-020', nombre: 'Pisco sour', precio: 5200, qty: 2, rol: 'coctel' },
      { id: 'BKS-COC-031', nombre: 'Mojito', precio: 5900, qty: 1, rol: 'coctel' }, { id: 'BKS-COC-044', nombre: 'Aperol spritz', precio: 6400, qty: 1, rol: 'coctel' }] } });
const ELIM = { id: 'pet-e1', tipo: 'eliminar', stato: 'pendiente', mesa: '79', min: 3, chi_pide: 'Diego', pedido_uuid: 'p1', motivo: 'no_le_gusto' };

// L · la leva: spenta (assente, "", "0", altro locale, ?cumple=0) ⇒ niente cumple da nessuna parte
for (const [nome, salud, qs] of [['assente', { flags: {} }, ''], ['vuota', { flags: { cumple_on: '' } }, ''], ['"0"', { flags: { cumple_on: '0' } }, ''], ['"RSC"', { flags: { cumple_on: 'RSC' } }, ''],
  ['?cumple=0 vince su "BKS"', { flags: { cumple_on: 'BKS' } }, '?cumple=0'], ['?cumple=1 senza /salud non accende', { flags: {} }, '?cumple=1']]) {
  const w = mondoJL({ salud, qs }); await w.M.jlEntraLeva();
  w.M.PET.lista = [CUMPLE(), ELIM];
  ok('L spenta ' + nome + ': cuOn falso', w.M.cuOn() === false);
  ok('L spenta ' + nome + ': petPend ha solo l\'eliminar (campanello, «!» e mesa)', JSON.stringify(w.M.petPend().map((x) => x.id)) === '["pet-e1"]', w.M.petPend());
  ok('L spenta ' + nome + ': petMesas non ha la 81', !w.M.petMesas()['81'] && !!w.M.petMesas()['79']);
  w.M.PET.aperta = 'cna-abc';
  ok('L spenta ' + nome + ': il dettaglio aperto torna a Servicio', w.M.petDettaglio() === '<SERVICIO>' && w.M.PET.aperta === null);
  w.M.PET.aperta = 'cna-abc'; w.campi.petPin.value = '1234';
  await w.M.petGesto('confirmar', { items: [{ id: 'BKS-NOC-001', qty: 1 }], vi_carnet: true });
  await w.M.cuGesto('confirmar');
  ok('L spenta ' + nome + ': nessun verbo parte', w.inviati.length === 0, w.inviati);
  ok('L spenta ' + nome + ': la lista di ieri (petLista) senza cumple', !/Cumpleaños/.test(w.M.petLista()));
}
// L+ · accesa: "1", "BKS", "BKS,RSC"
for (const val of ['1', 'BKS', 'BKS, RSC']) {
  const w = mondoJL({ salud: { flags: { cumple_on: val } } }); await w.M.jlEntraLeva(); w.M.PET.lista = [CUMPLE(), ELIM];
  ok('L accesa "' + val + '": la petición è pendiente e sulla mesa 81', w.M.cuOn() && w.M.petPend().length === 2 && w.M.petMesas()['81'] && w.M.petMesas()['81'].id === 'cna-abc');
}
// C · la card
{
  const w = mondoJL({ salud: { flags: { cumple_on: 'BKS' } } }); await w.M.jlEntraLeva(); w.M.PET.lista = [CUMPLE()];
  const p = w.M.PET.lista[0];
  let h = w.M.cuCard(p);
  ok('C chiusa: «Ver el cumpleaños», niente PIN né «Dar el regalo»', /Ver el cumpleaños/.test(h) && !/petPin/.test(h) && !/cuSi/.test(h), h);
  ok('C lista: titolo e classe', w.M.petClase(p) === '🎂 Cumpleaños' && w.M.petTitolo(p) === 'Cumpleaños de Camila', [w.M.petClase(p), w.M.petTitolo(p)]);
  w.M.PET.aperta = p.id; h = w.M.cuCard(p);
  ok('C aperta: Vi el carnet, PIN, i 4 elegibili, «Dar el regalo» spento con «Elige el regalo»', /Vi el carnet/.test(h) && /id="petPin"/.test(h) && (h.match(/data-a="cuMas"/g) || []).length === 4 && /data-a="cuSi" disabled>Elige el regalo/.test(h), h);
  ok('🩸 C nessun dato personale: niente miembro_id, niente anno di nascita, la settimana come dd-mm', !/MID-SEGRETO/.test(h) && !/2026-12-14/.test(h) && /del 14-12 al 20-12/.test(h) && !/RUT|rut|nacimiento/.test(h), h);
  ok('C la stessa card dal dettaglio (petDettaglio)', w.M.petDettaglio().indexOf('Vi el carnet') > 0);
  // la scelta: tetti per ruolo
  w.M.cuPiu(p, 'BKS-NOC-001', 1); w.M.cuPiu(p, 'BKS-NOC-001', 1);
  ok('C il menú si ferma a 1', w.M.cuSel(p)['BKS-NOC-001'] === 1);
  w.M.cuPiu(p, 'BKS-COC-020', 1); w.M.cuPiu(p, 'BKS-COC-020', 1); w.M.cuPiu(p, 'BKS-COC-020', 1);
  ok('C il pisco sour si ferma alla sua qty (2)', w.M.cuSel(p)['BKS-COC-020'] === 2);
  w.M.cuPiu(p, 'BKS-COC-031', 1); w.M.cuPiu(p, 'BKS-COC-044', 1);
  ok('C i cócteles si fermano a 3', w.M.cuUnitaRol(p, 'coctel') === 3 && !w.M.cuSel(p)['BKS-COC-044'], w.M.cuSel(p));
  ok('C senza «Vi el carnet»: «Dar el regalo» spento e dice «Marca «Vi el carnet»»', w.M.cuFalta(p) === 'Marca «Vi el carnet»' && /data-a="cuSi" disabled>Marca «Vi el carnet»/.test(w.M.cuCard(p)));
  w.campi.petPin.value = '1234';
  await w.M.cuGesto('confirmar');
  ok('🩸 C senza «Vi el carnet» nessun verbo parte', w.inviati.length === 0 && /Vi el carnet/.test(w.M.PET.msg), [w.inviati, w.M.PET.msg]);
  w.M.CU.carnet[p.id] = true;
  ok('C col carnet: «Dar el regalo» acceso, regalo −$37290 e il conto 58090 − 37290 = 20800', /data-a="cuSi">Dar el regalo/.test(w.M.cuCard(p)) && /−\$37290/.test(w.M.cuCard(p)) && /Paga la mesa.*\$20800/.test(w.M.cuCard(p)), w.M.cuCard(p));
  w.campi.petPin.value = '';
  await w.M.cuGesto('confirmar');
  ok('C senza PIN nessun verbo parte', w.inviati.length === 0 && /PIN/.test(w.M.PET.msg), w.M.PET.msg);
  w.campi.petPin.value = '1234';
  await w.M.cuGesto('confirmar');
  const b = (w.inviati[0] || {}).b || {};
  ok('🩸 C il verbo: confirmar, peticion_id, vi_carnet true, items per unità regalate, PIN del campo', w.inviati.length === 1 && /\/peticion\/BKS$/.test(w.inviati[0].url) && b.verbo === 'confirmar' && b.peticion_id === 'cna-abc' && b.vi_carnet === true && b.pin_jl === '1234' &&
    JSON.stringify(b.items) === JSON.stringify([{ id: 'BKS-COC-020', qty: 2 }, { id: 'BKS-COC-031', qty: 1 }, { id: 'BKS-NOC-001', qty: 1 }]), b);
  ok('C l\'esito: «✓ Regalo aplicado · $26190 · cobra $31900» e la card si chiude', /^✓ Regalo aplicado · \$26190 · cobra \$31900$/.test(w.M.PET.msg) && w.M.PET.aperta === null, w.M.PET.msg);
}
// N · il no: rechazar con motivo, mai senza
{
  const w = mondoJL({ salud: { flags: { cumple_on: '1' } } }); await w.M.jlEntraLeva(); w.M.PET.lista = [CUMPLE()]; w.M.PET.aperta = 'cna-abc';
  w.campi.petPin.value = '1234'; w.campi.cuMot.value = 'no';
  await w.M.cuGesto('rechazar');
  ok('N senza motivo nessun verbo', w.inviati.length === 0 && /por qué/.test(w.M.PET.msg));
  w.campi.cuMot.value = 'No trae carnet';
  await w.M.cuGesto('rechazar');
  const b = (w.inviati[0] || {}).b || {};
  ok('🩸 N il verbo: rechazar + motivo, niente items né vi_carnet', b.verbo === 'rechazar' && b.motivo === 'No trae carnet' && !('items' in b) && !('vi_carnet' in b), b);
}
// R · la rete incerta: stesso uid con la stessa scelta, la scelta non cambia
{
  let n = 0;
  const w = mondoJL({ salud: { flags: { cumple_on: '1' } }, rete: (b) => { n++; return n === 1 ? { json: async () => null } : { json: async () => ({ ok: true, borde: true, stato: 'confirmada', regalo: { monto: 20990 } }) }; } });
  await w.M.jlEntraLeva(); w.M.PET.lista = [CUMPLE()]; const p = w.M.PET.lista[0]; w.M.PET.aperta = p.id; w.M.CU.carnet[p.id] = true; w.campi.petPin.value = '1234';
  w.M.cuPiu(p, 'BKS-NOC-001', 1);
  await w.M.cuGesto('confirmar');
  ok('R incerta: «No sé si llegó»', /No sé si llegó/.test(w.M.PET.msg), w.M.PET.msg);
  w.M.cuPiu(p, 'BKS-COC-020', 1);
  ok('R incerta: la scelta non cambia', !w.M.cuSel(p)['BKS-COC-020'] && /sin cambiar el regalo/.test(w.M.PET.msg));
  w.campi.petPin.value = '1234';
  await w.M.cuGesto('confirmar');
  ok('R il ritocco riusa lo stesso uid_gesto', w.inviati.length === 2 && w.inviati[0].b.uid_gesto === w.inviati[1].b.uid_gesto, w.inviati.map((x) => x.b.uid_gesto));
}
// E · un no del bordo: la frase del bordo
{
  const w = mondoJL({ salud: { flags: { cumple_on: '1' } }, rete: () => ({ json: async () => ({ ok: false, borde: true, error: 'ya_usado', mensaje: 'Ya usó su regalo el 03-12', usado_el: '2026-12-03' }) }) });
  await w.M.jlEntraLeva(); w.M.PET.lista = [CUMPLE()]; const p = w.M.PET.lista[0]; w.M.PET.aperta = p.id; w.M.CU.carnet[p.id] = true; w.campi.petPin.value = '1234'; w.M.cuPiu(p, 'BKS-NOC-001', 1);
  await w.M.cuGesto('confirmar');
  ok('E «ya_usado»: la frase del bordo', w.M.PET.msg === '⚠️ Ya usó su regalo el 03-12', w.M.PET.msg);
  const w2 = mondoJL({ salud: { flags: { cumple_on: '1' } }, rete: () => ({ json: async () => ({ ok: false, error: 'pin_jl_invalido' }) }) });
  await w2.M.jlEntraLeva(); w2.M.PET.lista = [CUMPLE()]; const p2 = w2.M.PET.lista[0]; w2.M.PET.aperta = p2.id; w2.M.CU.carnet[p2.id] = true; w2.campi.petPin.value = '9999'; w2.M.cuPiu(p2, 'BKS-NOC-001', 1);
  await w2.M.cuGesto('confirmar');
  ok('E il PIN che non vale resta la frase di ieri', /Tu PIN no vale/.test(w2.M.PET.msg), w2.M.PET.msg);
}
// I · ieri intatto: l'eliminar e il descuento non passano extra
{
  const w = mondoJL({ salud: { flags: { cumple_on: '1' } } }); await w.M.jlEntraLeva(); w.M.PET.lista = [ELIM]; w.M.PET.aperta = 'pet-e1'; w.campi.petPin.value = '1234';
  await w.M.petGesto('confirmar');
  ok('I l\'eliminar: le chiavi del corpo di ieri', JSON.stringify(Object.keys(w.inviati[0].b)) === JSON.stringify(['verbo', 'uid_gesto', 'peticion_id', 'pin_jl', 'codigo', 'nombre', 'dispositivo_id']), w.inviati[0] && w.inviati[0].b);
}
ok('V jl v0.6.100', /id="ver">jl v0\.6\.100</.test(JL));

// ── la sala del garzón ───────────────────────────────────────────────────────────────────────────────
const mondoSN = ({ cumple, pet, jl = false, local = 'BKS' }) => new Function([
  'var VV = { LOCAL: ' + JSON.stringify(local) + ' }, SNJL = ' + jl + ';',
  fS('snSoloPlazaLeva'), 'var SN = { cumple: snSoloPlazaLeva(' + JSON.stringify(cumple) + '), pet: ' + JSON.stringify(pet) + ' };',
  fS('snJlEsc'), fS('snPetOn'), fS('snCumpleOn'), ...(/function snSocioProvaMesa\(/.test(SNH) ? [fS('snSocioProvaLista'), fS('snSocioProvaMesa')] : []), fS('snCumpleRigaHtml'), 'return { SN: SN, snCumpleRigaHtml: snCumpleRigaHtml };'].join('\n'))();
const MESA = { m: '81', juntas: [] };
for (const val of ['', '0', 'RSC']) ok('S spenta "' + val + '": nessuna riga', mondoSN({ cumple: val, pet: [CUMPLE()] }).snCumpleRigaHtml(MESA) === '');
ok('S PETICION spenta (pet null): nessuna riga', mondoSN({ cumple: '1', pet: null }).snCumpleRigaHtml(MESA) === '');
ok('S modo JL: nessuna riga', mondoSN({ cumple: '1', pet: [CUMPLE()], jl: true }).snCumpleRigaHtml(MESA) === '');
{
  const h = mondoSN({ cumple: 'BKS', pet: [CUMPLE()] }).snCumpleRigaHtml(MESA);
  ok('S accesa: la riga col primo nome', h.indexOf('🎁 Semana de cumpleaños de Camila · avísale al JL') > 0, h);
  ok('🩸 S nessun dato personale, nessun bottone', !/MID-SEGRETO|2026-|button|data-a/.test(h), h);
  ok('S la junta: la petición della 82 si vede dalla 81', mondoSN({ cumple: '1', pet: [Object.assign(CUMPLE(), { mesa: '82' })] }).snCumpleRigaHtml({ m: '81', juntas: ['82'] }) !== '');
  ok('S un\'altra mesa: niente', mondoSN({ cumple: '1', pet: [CUMPLE()] }).snCumpleRigaHtml({ m: '79' }) === '');
  ok('S confermata: niente (il cobro mostra il regalo)', mondoSN({ cumple: '1', pet: [Object.assign(CUMPLE(), { stato: 'confirmada' })] }).snCumpleRigaHtml(MESA) === '');
  ok('S un nome con <b>: escapato', /de &lt;b&gt;X · avísale/.test(mondoSN({ cumple: '1', pet: [Object.assign(CUMPLE(), { cumple: { socio: { nombre_visible: '<b>X' } } })] }).snCumpleRigaHtml(MESA)));
  ok('S senza nome: «Semana de cumpleaños · avísale al JL»', /🎁 Semana de cumpleaños · avísale al JL/.test(mondoSN({ cumple: '1', pet: [Object.assign(CUMPLE(), { cumple: {} })] }).snCumpleRigaHtml(MESA)));
}
{
  const mh = fS('snMarcheHtml'), iJ = mh.indexOf('return snJlPedidosHtml(x)'), iC = mh.indexOf('h += snCumpleRigaHtml(x)');
  ok('S la riga sta nel conto del garzón, dopo l\'uscita del modo JL', iJ > 0 && iC > iJ, [iJ, iC]);
}
ok('V sala_nueva v0.15.98.134', /<meta name="ver" content="sala_nueva v0\.15\.98\.134 /.test(SNH));   // [15-dic notte] ribasata sulla .133: la .129 di ac4dc6e è diventata la .134
console.log(v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
