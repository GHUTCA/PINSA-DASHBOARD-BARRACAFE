/* ═══ point_cobrar v0.1.0 · 25-dic-2026 · PROGRAMMATRICE #125 P8 · IL VETRO DEL COBRAR DAVANTI ALLA POINT ═══
   Cosa fa: il passo «Enviar a la Point» del COBRAR e la lettura di OGNI risposta che il bordo (via pinsita-pay) può dare, con una frase in
   spagnolo (tú) che dice alla cassa cosa succede e cosa fare. Più il gesto del JL «Revisado en MP · liberar», col PIN scritto qui dal JL
   (il modello di «Autorizar» della sala, snRjApri: il JL scrive il suo PIN sul telefono di chi cobra, il PIN vive solo nel campo e nel corpo
   del tocco e si toglie appena partito).
   Perché un file a parte: nessun vetro chiama oggi la Point (in sala_nueva il passo «ENVIAR A LA MÁQUINA», azione `maqVa`, è una scena di
   prova con un setTimeout). sala_nueva ha due vetri di #125 in coda (.148, .151): il cablaggio (un <script src> e il tocco `maqVa` che chiama
   `PointCobrar.crea(...).monta(el)`) è il passo dopo, sopra la coda.

   🔑 La leva: `point_pago_on` dei flag di /salud (pinsita-borde, ramo p125-point-c2a: la stessa POINT_PAGO_ON del bordo, elenco di locali).
      Spenta, assente, "0", "FALSE", un elenco che non nomina il locale, o /salud non letto ⇒ `monta` non tocca il DOM, `tocca` non chiama la
      rete. Il vetro resta quello di oggi.
   🔑 La chiave d'idempotenza la conia il COBRAR (il lato che ripete, _COME_SI_CODIFICA ①): `idem` nasce al primo tocco del gesto e si RIUSA a
      ogni ritocco finché l'esito non è certo (nessuna risposta, `reintenta`); muore con un sì, con un no definitivo, o se pay dice
      `idem_nuevo` (l'ordine è stato annullato su MP). Lo stesso per `uid_gesto` del JL.
   🔑 Nessun ritento da solo: ogni chiamata parte da un tocco. Nessun errore muto: ogni risposta, anche sconosciuta, ha una frase.
   ⚠️ I campi del 409 che servono al JL (`idem`, `conto_segno`, `mesa`) oggi pay NON li inoltra (pinsita-pay ramo p125-point-c2b @ d8b1d2ed,
      `leggiImportoBordo`: passa solo `error`, `definitivo` e `order_id` di `orden_en_curso`). Qui si leggono se ci sono; senza `idem` il
      cobrado non si può liberare da questo vetro e la frase lo dice.
   Pura dove si può (le funzioni `PC.*` senza DOM né rete); `crea` prende fetch e DOM dal contesto, così si banca senza browser. */
(function (root) {
  'use strict';
  var PC_VER = 'point_cobrar v0.1.0';
  var PAY_DEF = 'https://pinsita-pay.alberto-agostini.workers.dev';
  var TETTO_MS = 10000;   // un tocco aspetta al massimo 10 s, poi «No sé si llegó» (lo stesso idem al ritocco)

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pesos(n) { var v = Math.round(Number(n) || 0); return '$' + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function hora(ts) { var d = new Date(Number(ts) || 0); try { return d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Santiago' }); } catch (e) { return ''; } }

  /* la leva, con la convenzione di casa (levaLocali del bordo, salLocale del jl). `flags` = i flag di /salud; null = non letto ⇒ spenta */
  function levaOn(flags, local) {
    if (!flags || typeof flags !== 'object') return false;
    var s = String(flags.point_pago_on == null ? '' : flags.point_pago_on).trim().toUpperCase();
    if (s === '' || s === '0' || s === 'FALSE') return false;
    if (s === '1' || s === 'TRUE') return true;
    var l = String(local || '').trim().toUpperCase();
    if (!l) return false;
    return s.split(',').map(function (x) { return x.trim(); }).indexOf(l) >= 0;
  }

  /* i sei 409 della guardia della Point (bordo _pointImporto) e gli altri rifiuti per nome. `jl`: quale liberazione offre il gesto del JL */
  var FRASI = {
    orden_en_curso: { tit: 'Ya hay un cobro en la Point para esta cuenta', txt: 'Termínalo en la máquina o anúlalo allí. Cuando la máquina quede libre, vuelve a tocar.' },
    cobro_a_revisar: { tit: 'Hay un cobro en MP que no está en el sistema', txt: 'Revisa en MP y avisa al JL. No cobres de nuevo esta cuenta hasta que el JL la libere.', jl: 'cobrado' },
    famiglia_troppo_lunga: { tit: 'Esta cuenta tiene demasiadas cuentas juntas', txt: 'La Point no puede cobrarla. Cóbrala de otra forma y avisa al JL.' },
    mesa_con_otro_conto: { tit: 'En esta mesa hay otra cuenta abierta', txt: 'La Point no cobra una mesa con dos cuentas. Junta las cuentas o cobra primero la otra; si no sabes cuál es, avisa al JL.' },
    mesa_ignota: { tit: 'No pude ver quién consumió en esta mesa', txt: 'Cobrar con la Point ahora no es seguro. Espera un momento y vuelve a tocar; si sigue igual, avisa al JL.' },
    mesa_da_guardare: { tit: 'Esta mesa hay que mirarla antes de cobrar', txt: 'Un pedido entró sin cuenta. Avisa al JL: revisa la mesa y la libera con su PIN.', jl: 'mesa' },
    nada_que_cobrar: { tit: 'No hay nada que cobrar', txt: 'Esta cuenta ya no tiene saldo. Mira la mesa antes de cobrar.' },
    parte_pagada: { tit: 'Esta cuenta ya tiene un pago', txt: 'La Point cobra solo una cuenta sin pagos. Cobra el resto de otra forma.' },
    parcial_no_disponible: { tit: 'La Point cobra la cuenta entera', txt: 'Por ahora no cobra una parte. Cobra la parte de otra forma.' },
    parte_mayor_que_resta: { tit: 'La parte es más que lo que falta', txt: 'Revisa el monto: es mayor que el saldo de la cuenta.' },
    terminal_otra_plaza: { tit: 'Esta máquina no cobra esta mesa', txt: 'Usa la Point de esta caja.' },
    terminal_no_autorizado: { tit: 'Esta máquina no está en el sistema', txt: 'Usa una Point del local o avisa al JL.' },
    point_off: { tit: 'La Point no está activa en este local', txt: 'Cobra como siempre y avisa al JL.' },
    leva_spenta: { tit: 'La Point no está activa en este local', txt: 'Cobra como siempre y avisa al JL.' },
    conto_desconocido: { tit: 'No encuentro esta cuenta', txt: 'Vuelve a abrir la mesa y toca de nuevo.' },
    conto_vencido: { tit: 'Esta cuenta es de otro día', txt: 'Vuelve a abrir la mesa y toca de nuevo.' },
    token_invalid: { tit: 'Este teléfono no puede cobrar con la Point', txt: 'Recarga la página; si sigue igual, avisa al JL.' },
    monto_cambiado: { tit: 'La máquina recibió otro monto', txt: 'No cobres. El sistema ya pidió anularlo: avisa al JL.' },
    referencia_cambiada: { tit: 'La máquina recibió otra cuenta', txt: 'No cobres. El sistema ya pidió anularlo: avisa al JL.' }
  };

  /* PURA · la lettura di una risposta di /point/orden: `status` HTTP (0 = nessuna risposta), `j` = il JSON o null.
     → { tipo: 'ok'|'dubbio'|'reintenta'|'idem_nuevo'|'rifiuto', tieneIdem: bool, tit, txt, jl, j } */
  function leggiOrden(status, j) {
    if (!j || typeof j !== 'object') return { tipo: 'dubbio', tieneIdem: true, tit: 'No sé si llegó a la máquina', txt: 'Vuelve a tocar: es el mismo cobro, no se duplica.', jl: null, j: null };
    if (j.ok === true) return { tipo: 'ok', tieneIdem: false, tit: 'La Point tiene el cobro', txt: 'Monto ' + pesos(j.monto) + (j.mesa ? ' · mesa ' + j.mesa : '') + '. El cliente paga en la máquina.', jl: null, j: j };
    if (j.idem_nuevo === true) return { tipo: 'idem_nuevo', tieneIdem: false, tit: 'La máquina no quedó lista', txt: 'El sistema anuló ese intento. Vuelve a tocar para mandarlo de nuevo.', jl: null, j: j };
    if (j.reintenta === true) return { tipo: 'reintenta', tieneIdem: true, tit: 'El sistema no está al día', txt: 'Vuelve a tocar en unos segundos: es el mismo cobro, no se duplica.', jl: null, j: j };
    var e = String(j.error || '').slice(0, 40), f = FRASI[e];
    var r = { tipo: 'rifiuto', tieneIdem: false, tit: f ? f.tit : 'La Point no pudo cobrar', txt: f ? f.txt : 'Avisa al JL (' + (e || ('error ' + (Number(status) || '?'))) + ').', jl: f && f.jl ? f.jl : null, j: j };
    if (e === 'orden_en_curso' && j.terminal) r.txt += ' Máquina: ' + String(j.terminal).slice(0, 40) + '.';
    return r;
  }

  /* PURA · cosa serve al JL per liberare: dal 409 (pay ramo futuro) e dal contesto del COBRAR. → { ok, body? , manca? } */
  function datiLiberar(es, ctx) {
    if (!es || es.tipo !== 'rifiuto' || !es.jl) return { ok: false, manca: 'nada' };
    var j = es.j || {};
    if (es.jl === 'cobrado') {
      var conto = String(j.conto_segno || ctx.conto_id || '').trim(), idem = String(j.idem || '').trim();
      if (!idem || !conto) return { ok: false, manca: 'idem' };
      return { ok: true, body: { conto_id: conto, idem: idem } };
    }
    var mesa = String(j.mesa || ctx.mesa || '').trim();
    if (!mesa) return { ok: false, manca: 'mesa' };
    return { ok: true, body: { mesa: mesa } };
  }

  var FRASI_JL = {
    leva_spenta: 'La Point no está activa en este local.', pin_jl_requerido: 'Escribe el PIN del JL.', pin_jl_invalido: 'Ese PIN no es de un JL.',
    uid_gesto_invalido: 'Vuelve a tocar «Liberar».', conto_id_invalido: 'No reconozco la cuenta del cobro.', idem_invalido: 'No reconozco el cobro.',
    mesa_invalida: 'No reconozco la mesa.', famiglia_troppo_lunga: 'La cuenta tiene demasiadas cuentas juntas: no se puede liberar desde aquí.'
  };
  /* PURA · la lettura della risposta del verbo `revisadoMpLiberar`. → { tipo: 'ok'|'dubbio'|'no', tieneUid, msg } */
  function leggiLiberar(j) {
    if (!j || typeof j !== 'object') return { tipo: 'dubbio', tieneUid: true, msg: 'No sé si llegó: el JL vuelve a escribir su PIN y toca «Liberar», no se duplica.' };
    if (j.ok === true) {
      var que = j.liberado_cobrado && j.liberada_mesa ? 'Cobro y mesa liberados' : j.liberado_cobrado ? 'Cobro liberado' : j.liberada_mesa ? 'Mesa ' + j.liberada_mesa + ' liberada' : 'Liberado';
      return { tipo: 'ok', tieneUid: false, msg: '✓ ' + que + (j.quien ? ' por ' + j.quien : '') + (j.ts ? ' a las ' + hora(j.ts) : '') + '. Ya puedes volver a cobrar con la Point.' };
    }
    var e = String(j.error || '');
    if (/^pin_(jl_)?bloqueado/.test(e)) return { tipo: 'no', tieneUid: false, msg: '✋ PIN bloqueado' + (+j.faltan_s ? ' · espera ' + Math.ceil(+j.faltan_s / 60) + ' min' : '') + '.' };
    if (e === 'nada_que_liberar') return { tipo: 'no', tieneUid: false, msg: '✋ No había nada que liberar' + (j.cobrado === 'sin_cobrado' ? ': ese cobro ya no está pendiente' : j.mesa === 'sin_marca' ? ': la mesa ya no está marcada' : '') + '. Vuelve a tocar «Enviar a la Point».' };
    return { tipo: 'no', tieneUid: !(j.definitivo || j.borde), msg: '✋ ' + (FRASI_JL[e] || ('No se pudo liberar (' + (e || 'sin respuesta').slice(0, 40) + ').')) };
  }

  function uidCasuale(pre) {
    var r = '';
    try { var a = new Uint8Array(8); (root.crypto || globalThis.crypto).getRandomValues(a); for (var i = 0; i < a.length; i++) r += ('0' + a[i].toString(16)).slice(-2); }
    catch (e) { r = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
    return pre + '-' + r;
  }

  /* il COBRAR di UNA cuenta. ctx: { local, conto_id, mesa, parte?, terminal, token (pay), payUrl?, borde, bordeToken, flags, dispositivo_id?,
     fetch?, uid?(pre), app? }. Lo stato vive qui, in memoria: niente storage (il PIN mai). */
  function crea(ctx) {
    ctx = ctx || {};
    var F = ctx.fetch || (typeof fetch === 'function' ? fetch.bind(root) : null);
    var U = ctx.uid || uidCasuale;
    var S = { idem: '', vuelo: false, es: null, jl: { aperto: false, uid: '', vuelo: false, msg: '' }, el: null };

    function on() { return levaOn(ctx.flags, ctx.local); }

    async function chiama(url, corpo) {
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null, to = ctrl ? setTimeout(function () { ctrl.abort(); }, TETTO_MS) : null, st = 0, j = null;
      try {
        var r = await F(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(corpo), cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
        st = r && r.status || 0;
        j = r ? await r.json().catch(function () { return null; }) : null;
      } catch (e) { j = null; st = 0; }
      if (to) clearTimeout(to);
      return { status: st, j: j };
    }

    /* il tocco «Enviar a la Point» */
    async function tocca() {
      if (!on() || !F) return 'spenta';
      if (S.vuelo) return 'in_volo';
      if (!S.idem) S.idem = U('pc');
      S.vuelo = true; S.jl = { aperto: false, uid: '', vuelo: false, msg: '' }; pinta();
      var r = await chiama(String(ctx.payUrl || PAY_DEF) + '/point/orden', { local: ctx.local, conto_id: ctx.conto_id, parte: ctx.parte == null ? null : ctx.parte, terminal: ctx.terminal, idem: S.idem, token: ctx.token });
      S.vuelo = false;
      var es = leggiOrden(r.status, r.j);
      if (!es.tieneIdem) S.idem = '';
      S.es = es; pinta();
      return es.tipo;
    }

    function jlApri() { if (!on() || !S.es || !datiLiberar(S.es, ctx).ok) return false; S.jl.aperto = true; S.jl.msg = ''; pinta(); return true; }
    function jlChiudi() { if (S.jl.vuelo) return; var u = S.jl.uid; S.jl = { aperto: false, uid: u, vuelo: false, msg: '' }; pinta(); }

    /* il tocco «Liberar» del JL: il PIN arriva dal campo, parte nel corpo, e si toglie da tutti e due */
    async function jlVai(pinDato) {
      if (!on() || !F || S.jl.vuelo) return 'no';
      var d = datiLiberar(S.es, ctx); if (!d.ok) return 'no';
      var inp = S.el && S.el.querySelector ? S.el.querySelector('#pcPin') : null;
      var pin = String(pinDato != null ? pinDato : (inp && inp.value) || '').replace(/\D/g, ''); if (inp) inp.value = '';
      if (pin.length < 4) { S.jl.msg = 'Escribe el PIN del JL.'; pinta(); return 'pin'; }
      if (!S.jl.uid) S.jl.uid = U('ptrev');
      var corpo = { action: 'revisadoMpLiberar', local: ctx.local, app: ctx.app || 'sala', cli_ver: PC_VER, uid_gesto: S.jl.uid, pin_jl: pin };
      if (ctx.dispositivo_id) corpo.dispositivo_id = String(ctx.dispositivo_id);
      for (var k in d.body) corpo[k] = d.body[k];
      pin = '';
      S.jl.vuelo = true; S.jl.msg = ''; pinta();
      var r = await chiama(String(ctx.borde || '') + '/pedido-staff/' + encodeURIComponent(ctx.local) + '?t=' + encodeURIComponent(ctx.bordeToken || ''), corpo);
      corpo.pin_jl = '';
      S.jl.vuelo = false;
      var l = leggiLiberar(r.j);
      if (!l.tieneUid) S.jl.uid = '';
      if (l.tipo === 'ok') { S.es = null; S.jl = { aperto: false, uid: '', vuelo: false, msg: l.msg }; }
      else S.jl.msg = l.msg;
      pinta();
      return l.tipo;
    }

    function html() {
      if (!on()) return '';
      var es = S.es, h = '<div class="pcBox" data-ver="' + esc(PC_VER) + '">';
      if (es) h += '<div class="pcEsito pc-' + esc(es.tipo) + '"><div class="pcTit"><b>' + esc(es.tit) + '</b></div><div class="pcTxt">' + esc(es.txt) + '</div></div>';
      if (!S.jl.aperto && S.jl.msg) h += '<div class="pcJlMsg">' + esc(S.jl.msg) + '</div>';
      var bloccato = es && es.tipo === 'rifiuto' && es.jl;   // cobro_a_revisar / mesa_da_guardare: prima il JL
      if (es && es.tipo === 'ok') { /* l'ordine è sulla macchina: da qui nessun secondo tocco (il bordo direbbe comunque orden_en_curso) */ }
      else if (bloccato) {
        var d = datiLiberar(es, ctx);
        if (!d.ok) h += '<div class="pcTxt">Para liberarlo desde aquí falta el dato del cobro: el JL lo revisa en MP.</div>';
        else if (!S.jl.aperto) h += '<button type="button" class="vb filo full" data-pc="jlApri">REVISADO EN MP · LIBERAR<small>lo firma el JL con su PIN</small></button>';
        else h += '<div class="pcJl"><div class="pcTxt">' + (es.jl === 'cobrado' ? 'Solo después de mirar el cobro en MP.' : 'Solo después de mirar la mesa.') + ' El JL escribe aquí su PIN: queda a su nombre.</div>' +
          (S.jl.msg ? '<div class="pcJlMsg">' + esc(S.jl.msg) + '</div>' : '') +
          '<input id="pcPin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" data-1p-ignore data-lpignore="true" placeholder="PIN del JL">' +
          '<button type="button" class="vb pieno full" data-pc="jlVai"' + (S.jl.vuelo ? ' disabled' : '') + '>' + (S.jl.vuelo ? '…' : 'Liberar') + '</button>' +
          '<button type="button" class="vb sec full" data-pc="jlNo"' + (S.jl.vuelo ? ' disabled' : '') + '>Cancelar</button></div>';
      } else h += '<button type="button" class="vb maq full" data-pc="tocca"' + (S.vuelo ? ' disabled' : '') + '>' + (S.vuelo ? 'Enviando a la Point…' : (S.idem ? 'VOLVER A ENVIAR A LA POINT' : 'ENVIAR A LA POINT')) + '<small>' + (S.idem ? 'es el mismo cobro, no se duplica' : 'el monto lo pone el sistema') + '</small></button>';
      return h + '</div>';
    }

    function pinta() { if (S.el && on()) S.el.innerHTML = html(); }

    function clic(ev) {
      var t = ev && ev.target, b = t && t.closest ? t.closest('[data-pc]') : null;
      if (!b || b.disabled) return;
      var a = b.getAttribute('data-pc');
      if (a === 'tocca') tocca(); else if (a === 'jlApri') jlApri(); else if (a === 'jlVai') jlVai(); else if (a === 'jlNo') jlChiudi();
    }

    /* `el` = il posto nel COBRAR. Leva spenta ⇒ false e il DOM non si tocca */
    function monta(el) {
      if (!on() || !el) return false;
      if (S.el !== el) { S.el = el; el.addEventListener('click', clic); }
      pinta(); return true;
    }

    return { monta: monta, tocca: tocca, jlApri: jlApri, jlVai: jlVai, jlChiudi: jlChiudi, html: html, on: on, stato: function () { return S; } };
  }

  var PC = { VER: PC_VER, levaOn: levaOn, leggiOrden: leggiOrden, leggiLiberar: leggiLiberar, datiLiberar: datiLiberar, FRASI: FRASI, crea: crea };
  root.PointCobrar = PC;
  if (typeof module === 'object' && module && module.exports) module.exports = PC;
})(typeof window !== 'undefined' ? window : globalThis);
