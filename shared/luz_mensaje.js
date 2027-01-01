/* ═══ IL MESSAGGIO DI LUZ · un file solo per tutte le app · v1.0.0 · 01-gen-2027 · PROGRAMMATRICE #125 (D-779) ═══
   Per un messaggio nuovo si cambia SOLO il blocco MENSAJE: id nuovo (chi ha visto quello di prima lo vede), testo, date.
   Lo caricano, con una riga sola: sala_nueva · jl · puerta · caja_cajera · app_ale · kds.

   LE REGOLE
   · Una volta per persona e per telefono: il segno nasce quando la persona chiude il messaggio.
   · Solo fra `desde` e `hasta` compresi, giorno di Santiago. Fuori dalle date non fa niente, nemmeno un timer.
   · Non blocca: il fondo lascia passare i tocchi. Un tocco fuori lo chiude E arriva all'app.
   · Mai sopra un'altra finestra, un cobro o una mesa aperta: aspetta. Se una finestra dell'app si apre, questo si toglie e torna più tardi.
   · Solo nei primi 2 minuti da quando si apre o si riprende l'app, e solo a mani ferme: mai in mezzo al lavoro.
   · Nessuna rete e nessuna scrittura fuori dal telefono. Se qualcosa va in errore, tace. Se il telefono non può ricordare, non mostra niente. */
(function () {
  'use strict';
  var MENSAJE = {
    id: 'feliz_2027',
    desde: '2027-01-01',
    hasta: '2027-01-10',
    titulo: '¡Feliz año nuevo, {nombre}! 🥂',
    titulo_sin_nombre: '¡Feliz año nuevo! 🥂',
    texto: 'Gracias por todo lo que hicimos juntos en 2026. Este 2027 vamos por más, en equipo.',
    cierre: 'Un abrazo, LUZ',
    boton: '¡Feliz año!',
    cocina: '¡Feliz año nuevo, equipo! 🥂 Un abrazo, LUZ'
  };

  var GIRO_MS = 250, VENTANA_MS = 120000, PAUSA_MS = 600000, QUIETO_MS = 1500, LEIDO_MS = 1500, ID = 'luzMensaje';
  var abiertaTs = Date.now(), tocoTs = 0, ocultaTs = 0, personaAntes = null, visto = {}, el = null, elTs = 0, elClave = '', timer = null;

  function diaSantiago(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)); }
  function enFecha(ms) { var d = diaSantiago(ms); return d >= MENSAJE.desde && d <= MENSAJE.hasta; }
  function texto(x) { return String(x == null ? '' : x).trim(); }

  /* ── chi è, e se adesso si può: una funzione per app. ⇒ null (nessuno è entrato, o non è il momento) o { clave, nombre } ── */
  var APPS = {
    sala_nueva: function () {
      if (VV.demo || SNJL) return null;                              // in modo JL saluta l'app del JL
      var l = document.getElementById('vvLogin'); if (!l || !l.hidden) return null;
      if (abierta !== null || vista !== 'msg' || SN.enVuelo) return null;
      /* il foglio «Hola, …» dell'entrata arriva dalla rete: si aspetta la sua risposta, al massimo 12 s */
      if (SN_ENTRADA_ON && !SNE.r && Date.now() - abiertaTs < 12000) return null;
      return { clave: VV.nombre, nombre: VV.nombre };
    },
    jl: function () {
      if (DEMO || !SES.pin || !SES.user) return null;
      if (VISTA.tab !== 0 || VISTA.aperta || VISTA.plz || VISTA.sol || PET.aperta) return null;
      return { clave: SES.nombre || SES.user, nombre: SES.nombre };
    },
    puerta: function () {   // codice e nome il telefono li ricorda anche prima di entrare: vale la mappa a vista
      var m = document.getElementById('vMapa'); if (!m || m.classList.contains('hide')) return null;
      return STATE.codigo && STATE.nombre && !STATE.enviando ? { clave: STATE.nombre, nombre: STATE.nombre } : null;
    },
    caja_cajera: function () {   // le sue variabili sono chiuse: si legge la schermata. Solo le due di apertura, mai il PIN, un conteggio o un deposito
      var k = document.querySelector('#app .kick'), s = window.PinsitaAuth && PinsitaAuth.sesion();
      if (!s || !k || ['Las cajas', 'Sobres en Caja Verde'].indexOf(texto(k.textContent)) < 0) return null;
      return { clave: s.user, nombre: s.user };
    },
    app_ale: function () { var s = window.PinsitaAuth && PinsitaAuth.sesion(); return s ? { clave: s.user, nombre: s.user } : null; }
  };
  var app = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');

  /* il nome da dire: la prima parola, se è un nome. Una sigla (JL2, AAG), un «?» o un numero ⇒ senza nome */
  function nombreDe(x) {
    var p = texto(x).split(/\s+/)[0] || '';
    if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'’-]{3,20}$/.test(p)) return '';
    if (/^[A-ZÁÉÍÓÚÜÑ]{3}$/.test(p)) return '';
    return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
  }
  /* la persona nella chiave è un'impronta, mai il nome in chiaro */
  function claveDe(x) { var s = texto(x).toLowerCase().replace(/\s+/g, ' '), h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return 'luz_msg_' + MENSAJE.id + '_' + ('0000000' + h.toString(16)).slice(-8); }
  function yaVisto(k) { if (visto[k]) return true; try { if (localStorage.getItem(k) === '1') { visto[k] = 1; return true; } return false; } catch (e) { return true; } }
  function marca(k) { visto[k] = 1; try { localStorage.setItem(k, '1'); } catch (e) {} }
  function puedeRecordar() { try { localStorage.setItem('luz_msg_prueba', '1'); localStorage.removeItem('luz_msg_prueba'); return true; } catch (e) { return false; } }

  /* c'è una finestra dell'app sopra la pagina? sei punti dello schermo: un antenato `fixed`, o `absolute` con z-index da 40 in su
     (gli avvisi e i fogli della sala: .alerta, .svq, .pdsheet), che ne copre almeno un terzo */
  function hayVentana() {
    var w = window.innerWidth, h = window.innerHeight, pt = [[.5, .5], [.5, .1], [.5, .25], [.5, .8], [.15, .5], [.85, .5]];
    for (var i = 0; i < pt.length; i++) {
      var n = document.elementFromPoint(w * pt[i][0], h * pt[i][1]);
      if (n && el && el.contains(n)) continue;
      for (; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
        var st = getComputedStyle(n);
        if (st.position !== 'fixed' && !(st.position === 'absolute' && parseInt(st.zIndex, 10) >= 40)) continue;
        var r = n.getBoundingClientRect();
        if (r.width * r.height >= w * h / 3) return true;
      }
    }
    return false;
  }
  function escribiendo() { var a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }

  function quita() { if (el) { el.remove(); el = null; } }
  function cierra() { var k = elClave; quita(); marca(k); }

  function muestra(p) {
    var nb = nombreDe(p.nombre);
    el = document.createElement('div'); el.id = ID;
    el.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:92;pointer-events:none;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
    var c = document.createElement('div'); c.setAttribute('role', 'status');
    c.style.cssText = 'pointer-events:auto;box-sizing:border-box;width:100%;max-width:360px;background:#1d1a16;color:#f4ede1;border:1px solid #F2C274;border-radius:20px;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.55);font-family:inherit;text-align:left';
    function riga(t, css) { var d = document.createElement('div'); d.textContent = t; d.style.cssText = css; c.appendChild(d); }
    riga(nb ? MENSAJE.titulo.replace('{nombre}', function () { return nb; }) : MENSAJE.titulo_sin_nombre, 'font-size:21px;font-weight:800;line-height:1.25;margin:0 0 10px');
    riga(MENSAJE.texto, 'font-size:16px;line-height:1.4;margin:0 0 10px');
    riga(MENSAJE.cierre, 'font-size:16px;line-height:1.4;font-weight:700;color:#F2C274;margin:0 0 16px');
    var b = document.createElement('button'); b.type = 'button'; b.textContent = MENSAJE.boton;
    b.style.cssText = 'display:block;width:100%;min-height:48px;margin:0;border:0;border-radius:14px;background:#F2C274;color:#1a1205;font:inherit;font-size:17px;font-weight:800;cursor:pointer';
    b.onclick = cierra;
    c.appendChild(b); el.appendChild(c);
    elTs = Date.now(); elClave = claveDe(p.clave);
    document.body.appendChild(el);
  }

  /* la cucina: una riga nella schermata d'entrata (il código del turno), mai sulle comande. Nessun timer, nessuna finestra */
  function kds() {
    var s = document.querySelector('#vEntrada .ent-sub'); if (!s) return;
    var d = document.createElement('div'); d.id = ID; d.textContent = MENSAJE.cocina;
    d.style.cssText = 'font-size:15px;line-height:1.35;font-weight:700;color:#F2C274;margin:-12px 0 20px';
    s.parentNode.insertBefore(d, s.nextSibling);
  }

  function giro() {
    var ms = Date.now();
    if (!enFecha(ms)) { quita(); clearInterval(timer); return; }
    if (document.hidden) return;
    var p = APPS[app]();
    if (p && !texto(p.clave)) p = null;
    if (el) { if (!p || claveDe(p.clave) !== elClave || escribiendo() || hayVentana()) quita(); return; }
    if (!p) return;
    var k = claveDe(p.clave);
    if (k !== personaAntes) { personaAntes = k; abiertaTs = Math.max(abiertaTs, ms - 2000); return; }   // qualcuno è appena entrato: i suoi 2 minuti, dal prossimo giro
    if (ms - abiertaTs > VENTANA_MS || yaVisto(k)) return;
    if (ms - tocoTs < QUIETO_MS || escribiendo() || hayVentana()) return;
    muestra(p);
  }
  function seguro(f) { return function (e) { try { f(e); } catch (x) { try { quita(); } catch (y) {} } }; }

  try {
    if (app === 'kds') { if (enFecha(Date.now())) kds(); return; }
    if (!APPS[app] || window.top !== window.self || !enFecha(Date.now()) || !puedeRecordar()) return;
    document.addEventListener('pointerdown', seguro(function (e) {
      tocoTs = Date.now();
      if (!el || el.contains(e.target)) return;
      if (tocoTs - elTs < LEIDO_MS) quita(); else cierra();   // un tocco partito prima che apparisse non vale come letto
    }), true);
    document.addEventListener('keydown', function () { tocoTs = Date.now(); }, true);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) ocultaTs = Date.now(); else if (ocultaTs && Date.now() - ocultaTs > PAUSA_MS) abiertaTs = Date.now();
    });
    timer = setInterval(seguro(giro), GIRO_MS);
  } catch (e) { /* senza messaggio l'app resta quella di ieri */ }
})();
