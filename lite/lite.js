/* CORO Lite — versión ligera: texto primero, poco consumo de datos, funciona sin conexión.
   Sin librerías: habla directo con Supabase (REST). Todo el texto se pinta con textContent (sin HTML de terceros). */
(function () {
  "use strict";
  var CFG = window.CORO_CONFIG || {}, BASE = CFG.supabaseUrl || "", KEY = CFG.supabaseKey || "";
  var main = document.getElementById("main"), nav = document.getElementById("nav"), netEl = document.getElementById("net"), toastEl = document.getElementById("toast");
  var FULL = "../pages/feed.html";
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* lleno */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* ok */ } }
  };
  var set = Object.assign({ fs: 18, hc: false, saver: false }, LS.get("lite_set", {}));
  var sess = LS.get("lite_sess", null);
  var used = 0;                                   /* bytes bajados en esta sesión */

  /* ---------- utilidades ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) { Object.keys(attrs).forEach(function (k) { if (k === "text") { n.textContent = attrs[k]; } else if (k === "on") { Object.keys(attrs.on).forEach(function (ev) { n.addEventListener(ev, attrs.on[ev]); }); } else { n.setAttribute(k, attrs[k]); } }); }
    (kids || []).forEach(function (c) { if (c) { n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); } });
    return n;
  }
  function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.hidden = true; }, 3800); }
  function ago(iso) {
    var s = Math.max(1, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) { return "ahora"; } if (s < 3600) { return "hace " + Math.floor(s / 60) + " min"; }
    if (s < 86400) { return "hace " + Math.floor(s / 3600) + " h"; } return "hace " + Math.floor(s / 86400) + " d";
  }
  function kb(n) { return n < 1024 ? n + " B" : (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB"; }
  function applySet() {
    var r = document.documentElement; r.style.setProperty("--fs", set.fs + "px");
    if (set.hc) { r.setAttribute("data-hc", ""); } else { r.removeAttribute("data-hc"); }
    LS.set("lite_set", set);
  }
  function status() { netEl.textContent = navigator.onLine ? "" : "Sin conexión"; netEl.className = "net" + (navigator.onLine ? "" : " off"); }
  window.addEventListener("online", function () { status(); toast("Volvió la conexión"); flush(); });
  window.addEventListener("offline", status);

  /* ---------- servidor (REST de Supabase) ---------- */
  function friendly(e) { return !navigator.onLine || e.net ? "No hay conexión. Inténtalo cuando tengas señal." : (e.message || "Algo salió mal."); }
  function call(path, opts, retry) {
    opts = opts || {};
    var h = { apikey: KEY, "Content-Type": "application/json" };
    if (sess && sess.access_token && !opts.anon) { h.Authorization = "Bearer " + sess.access_token; }
    if (opts.prefer) { h.Prefer = opts.prefer; }
    return fetch(BASE + path, { method: opts.method || "GET", headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined }).then(function (res) {
      return res.text().then(function (t) {
        used += t.length; LS.set("lite_bytes", (LS.get("lite_bytes", 0) || 0) + t.length);
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
        if (res.status === 401 && !retry && sess && sess.refresh_token) { return refresh().then(function () { return call(path, opts, true); }); }
        if (!res.ok) { var er = new Error((j && (j.msg || j.message || j.error_description)) || "Error " + res.status); er.status = res.status; throw er; }
        return j;
      });
    }, function () { var er = new Error("net"); er.net = true; throw er; });
  }
  function refresh() {
    return call("/auth/v1/token?grant_type=refresh_token", { method: "POST", anon: true, body: { refresh_token: sess.refresh_token } }).then(function (j) { saveSess(j, sess.name); }, function (e) { if (!e.net) { sess = null; LS.del("lite_sess"); } throw e; });
  }
  function saveSess(j, name) { sess = { access_token: j.access_token, refresh_token: j.refresh_token, uid: j.user && j.user.id, email: j.user && j.user.email, name: name || (sess && sess.name) || "Usuario CORO" }; LS.set("lite_sess", sess); }

  /* ---------- salida sin conexión (cola de publicaciones) ---------- */
  function outbox() { return LS.get("lite_out", []); }
  var flushing = false;
  function flush() {
    var q = outbox(); if (!q.length || !sess || !navigator.onLine || flushing) { return Promise.resolve(); }
    flushing = true;
    var item = q[0];
    return call("/rest/v1/posts", { method: "POST", prefer: "return=minimal", body: { body: item.body, author_name: sess.name, lang: "es" } }).then(function () {
      LS.set("lite_out", outbox().filter(function (x) { return x.id !== item.id; })); flushing = false; toast("Publicación enviada ✓");
      if (outbox().length) { return flush(); } if (location.hash === "#/inicio" || location.hash === "") { route(); }
    }, function (e) { flushing = false; if (e.status === 400 || e.status === 403) { LS.set("lite_out", outbox().filter(function (x) { return x.id !== item.id; })); toast("Una publicación no se pudo enviar y se descartó."); } });
  }

  /* ---------- leer en voz alta ---------- */
  var canSpeak = "speechSynthesis" in window;
  function speak(txt) {
    if (!canSpeak) { return; } speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(txt); u.lang = "es-MX"; u.rate = 0.95; speechSynthesis.speak(u);
  }
  function readBtn(getText) {
    if (!canSpeak) { return null; }
    return el("button", { type: "button", "aria-label": "Leer en voz alta", text: "🔊 Leer", on: { click: function () { if (speechSynthesis.speaking) { speechSynthesis.cancel(); } else { speak(getText()); } } } });
  }

  /* ---------- vistas ---------- */
  function setTab(t) { [].forEach.call(nav.querySelectorAll("a"), function (a) { if (a.dataset.t === t) { a.setAttribute("aria-current", "page"); } else { a.removeAttribute("aria-current"); } }); }
  function show(nodes, tab, title) {
    main.textContent = ""; nodes.forEach(function (n) { main.appendChild(n); }); setTab(tab || ""); document.title = (title ? title + " · " : "") + "CORO Lite";
    window.scrollTo(0, 0); main.focus({ preventScroll: true });
  }
  function needLogin() { return !sess; }

  function vAuth() {
    var mode = "in";
    var msg = el("p", { class: "err", role: "alert" });
    var name = el("input", { id: "nm", autocomplete: "name", maxlength: "60" }), mail = el("input", { id: "em", type: "email", autocomplete: "email", inputmode: "email" }), pw = el("input", { id: "pw", type: "password", autocomplete: "current-password", minlength: "8" });
    var ok = el("input", { id: "ok", type: "checkbox" });
    var wName = el("div", {}, [el("label", { for: "nm", text: "Tu nombre" }), name]);
    var wOk = el("label", { class: "sw", for: "ok" }, [ok, el("span", {}, ["Acepto el ", el("a", { href: "../pages/privacidad.html", text: "aviso de privacidad" }), "."])]);
    var go = el("button", { type: "submit", class: "p", text: "Entrar" });
    var sw = el("button", { type: "button", text: "Crear cuenta nueva" });
    function draw() { wName.hidden = wOk.hidden = mode === "in"; go.textContent = mode === "in" ? "Entrar" : "Crear mi cuenta"; sw.textContent = mode === "in" ? "No tengo cuenta: crear una" : "Ya tengo cuenta: entrar"; pw.setAttribute("autocomplete", mode === "in" ? "current-password" : "new-password"); msg.textContent = ""; }
    sw.addEventListener("click", function () { mode = mode === "in" ? "up" : "in"; draw(); });
    var f = el("form", { novalidate: "" }, [wName, el("label", { for: "em", text: "Correo" }), mail, el("label", { for: "pw", text: "Contraseña (mínimo 8 caracteres)" }), pw, wOk, msg, el("div", { class: "row" }, [go, sw])]);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); msg.textContent = "";
      if (!mail.value.trim() || pw.value.length < 8) { msg.textContent = "Escribe tu correo y una contraseña de 8 o más caracteres."; return; }
      if (mode === "up" && (!ok.checked || !name.value.trim())) { msg.textContent = "Escribe tu nombre y acepta el aviso de privacidad."; return; }
      go.disabled = true;
      var p = mode === "in" ? call("/auth/v1/token?grant_type=password", { method: "POST", anon: true, body: { email: mail.value.trim(), password: pw.value } })
        : call("/auth/v1/signup", { method: "POST", anon: true, body: { email: mail.value.trim(), password: pw.value, data: { name: name.value.trim() } } });
      p.then(function (j) {
        if (!j.access_token) { msg.textContent = "Cuenta creada. Revisa tu correo para confirmarla y luego entra."; mode = "in"; go.disabled = false; return; }
        saveSess(j, name.value.trim() || (j.user && j.user.user_metadata && j.user.user_metadata.name));
        return call("/rest/v1/profiles?id=eq." + sess.uid + "&select=name").then(function (r) { if (r && r[0] && r[0].name) { sess.name = r[0].name; LS.set("lite_sess", sess); } }).catch(function () {}).then(function () { location.hash = "#/inicio"; route(); flush(); });
      }, function (e) { go.disabled = false; msg.textContent = e.net ? friendly(e) : /invalid|credentials/i.test(e.message) ? "Correo o contraseña incorrectos." : e.message; });
    });
    draw();
    show([el("h2", { text: "Entra a CORO Lite" }), el("p", { class: "muted", text: "Pocos datos. Funciona con mala señal. Lecciones y teléfonos de ayuda están disponibles sin cuenta, abajo." }), f], "", "Entrar");
  }

  function postCard(p) {
    var c = el("article", { class: "card" + (p.pinned ? " pin" : "") });
    if (p.pinned) { c.appendChild(el("span", { class: "badge", text: "📌 Fijada" })); }
    c.appendChild(el("p", { class: "meta", text: (p.author_name || "Usuario CORO") + " · " + ago(p.created_at) + (p.community ? " · " + p.community : "") }));
    if (p.body) { c.appendChild(el("p", { class: "body", text: p.body })); }
    var imgs = Array.isArray(p.images) ? p.images.filter(function (u) { return /^https:\/\//.test(u); }) : [];
    if (imgs.length) {
      var holder = el("div");
      holder.appendChild(el("button", { type: "button", text: "📷 Ver " + (imgs.length > 1 ? imgs.length + " fotos" : "la foto") + " (usa datos)", on: { click: function () { holder.textContent = ""; imgs.forEach(function (u) { holder.appendChild(el("img", { class: "ph", src: u, alt: "Foto de la publicación", loading: "lazy" })); }); } } }));
      c.appendChild(holder);
    }
    if (p.video) { c.appendChild(el("p", { class: "small muted" }, ["🎬 Tiene un video. ", el("a", { href: FULL, text: "Ábrelo en CORO completo" }), " cuando tengas buena señal."])); }
    var rb = readBtn(function () { return (p.author_name || "") + " dice: " + p.body; }); if (rb && p.body) { c.appendChild(el("div", { class: "row" }, [rb])); }
    return c;
  }

  var page = 0;
  function vInicio() {
    if (needLogin()) { return vAuth(); }
    var limit = set.saver ? 10 : 20;
    var list = el("div"), more = el("button", { type: "button", text: "Ver más publicaciones", hidden: "" }), info = el("p", { class: "muted small" });
    var q = outbox(), head = [];
    head.push(el("h2", { text: "Inicio" }));
    if (q.length) { head.push(el("div", { class: "card" }, [el("p", { class: "body", text: "⏳ " + q.length + " publicación(es) esperando señal para enviarse." }), el("button", { type: "button", text: "Intentar enviar ahora", on: { click: function () { flush(); } } })])); }
    var cache = LS.get("lite_feed", []); page = 0;
    cache.forEach(function (p) { list.appendChild(postCard(p)); });
    if (cache.length) { info.textContent = "Mostrando lo último guardado en tu teléfono…"; }
    show(head.concat([info, list, more]), "inicio", "Inicio");
    function load() {
      var sel = "id,author_name,body,created_at,pinned,images,video,community";
      var path = function (s) { return "/rest/v1/posts?select=" + s + "&order=pinned.desc,created_at.desc&limit=" + limit + "&offset=" + (page * limit); };
      return call(path(sel)).catch(function (e) { if (e.status === 400) { return call(path("id,author_name,body,created_at,images,community")); } throw e; }).then(function (rows) {
        if (page === 0) { list.textContent = ""; LS.set("lite_feed", rows.slice(0, 15).map(function (p) { return { id: p.id, author_name: p.author_name, body: p.body, created_at: p.created_at, pinned: p.pinned, images: p.images, video: p.video, community: p.community }; })); }
        rows.forEach(function (p) { list.appendChild(postCard(p)); });
        info.textContent = rows.length || page ? "Gastaste " + kb(used) + " de datos en esta visita." : "Aún no hay publicaciones. ¡Escribe la primera!";
        more.hidden = rows.length < limit; page++;
      }, function (e) { info.textContent = (cache.length ? "Sin conexión: te muestro lo último guardado. " : "") + friendly(e); more.hidden = true; });
    }
    more.addEventListener("click", load); load();
  }

  function vEscribir() {
    if (needLogin()) { return vAuth(); }
    var ta = el("textarea", { id: "tx", maxlength: "500", "aria-describedby": "cnt" }), cnt = el("p", { id: "cnt", class: "muted small", text: "0 / 500" });
    var send = el("button", { type: "submit", class: "p", text: "Publicar" });
    ta.addEventListener("input", function () { cnt.textContent = ta.value.length + " / 500"; });
    var f = el("form", {}, [el("label", { for: "tx", text: "¿Qué quieres compartir con la comunidad?" }), ta, cnt, el("div", { class: "row" }, [send]), el("p", { class: "muted small", text: "Si no tienes señal, se guarda en tu teléfono y se envía solo cuando vuelva la conexión." })]);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var t = ta.value.trim(); if (!t) { toast("Escribe algo primero."); return; }
      var q = outbox(); q.push({ id: Date.now().toString(36), body: t }); LS.set("lite_out", q); ta.value = ""; cnt.textContent = "0 / 500";
      toast(navigator.onLine ? "Enviando…" : "Guardado. Se enviará cuando haya señal."); flush().then(function () { if (!outbox().length) { location.hash = "#/inicio"; } });
    });
    show([el("h2", { text: "Escribir" }), f], "escribir", "Escribir");
  }

  var LEC = null;
  function getLec() {
    if (LEC) { return Promise.resolve(LEC); }
    return fetch("lecciones.json").then(function (r) { return r.text(); }).then(function (t) { used += t.length; LS.set("lite_lec", t); LEC = JSON.parse(t); return LEC; }, function () { var t = LS.get("lite_lec", null); if (t) { LEC = JSON.parse(t); return LEC; } throw new Error("Las lecciones no están guardadas todavía. Ábrelas una vez con internet."); });
  }
  function vAprender() {
    var box = el("div", {}, [el("p", { class: "muted", text: "Cargando lecciones…" })]);
    show([el("h2", { text: "Aprender" }), el("p", { class: "muted", text: "Lecciones que se guardan en tu teléfono para leer sin internet." }), box], "aprender", "Aprender");
    getLec().then(function (L) {
      box.textContent = "";
      L.forEach(function (l) { box.appendChild(el("a", { class: "card", href: "#/leccion/" + l.id, style: "display:block;text-decoration:none;color:inherit" }, [el("span", { class: "badge", text: l.c }), el("h3", { text: l.t, style: "margin:.2em 0" }), el("p", { class: "muted small", text: l.s })])); });
    }, function (e) { box.textContent = ""; box.appendChild(el("p", { class: "err", text: e.message })); });
  }
  function vLeccion(id) {
    getLec().then(function (L) {
      var l = L.filter(function (x) { return x.id === id; })[0]; if (!l) { location.hash = "#/aprender"; return; }
      var body = el("div", { class: "lesson" }), ul = null, plain = [];
      l.b.split("\n").forEach(function (ln) {
        if (/^## /.test(ln)) { ul = null; body.appendChild(el("h3", { text: ln.slice(3) })); plain.push(ln.slice(3) + "."); }
        else if (/^- /.test(ln)) { if (!ul) { ul = el("ul"); body.appendChild(ul); } ul.appendChild(el("li", { text: ln.slice(2) })); plain.push(ln.slice(2)); }
        else if (ln.trim()) { ul = null; body.appendChild(el("p", { text: ln })); plain.push(ln); }
      });
      var rb = readBtn(function () { return l.t + ". " + plain.join(" "); });
      show([el("a", { href: "#/aprender", class: "btn", text: "← Lecciones" }), el("h2", { text: l.t }), el("div", { class: "row" }, [rb]), body], "aprender", l.t);
    }, function () { location.hash = "#/aprender"; });
  }

  function vApoyo() {
    var L = [["Emergencias 911", "911", "911", "Si hay peligro inmediato."], ["Línea de la Vida", "800 911 2000", "8009112000", "Salud mental y adicciones. Gratis, 24 horas."], ["SAPTEL", "55 5259 8121", "5552598121", "Apoyo psicológico en crisis. Gratis, 24 horas."], ["UNAM · Atención psicológica", "55 5025 0855", "5550250855", "Orientación psicológica a distancia."]];
    var cards = L.map(function (x) { return el("div", { class: "card" }, [el("h3", { text: x[0], style: "margin:0" }), el("p", { class: "muted small", text: x[3] }), el("a", { class: "btn p tel", href: "tel:" + x[2], "aria-label": "Llamar a " + x[0], text: "📞 " + x[1] })]); });
    show([el("h2", { text: "Apoyo" }), el("p", { class: "body", text: "No estás solo o sola. Si sientes que no puedes más, llama: es gratis y te atiende una persona." })].concat(cards, [el("p", { class: "muted small" }, ["Para hablar con Cora (acompañante virtual) usa ", el("a", { href: "../pages/apoyo.html", text: "CORO completo" }), ". Cora no sustituye a una persona profesional."])]), "apoyo", "Apoyo");
  }

  function vAjustes() {
    function sw(id, label, key) { var i = el("input", { type: "checkbox", id: id }); i.checked = !!set[key]; i.addEventListener("change", function () { set[key] = i.checked; applySet(); }); return el("label", { class: "sw", for: id }, [i, el("span", { text: label })]); }
    var out = el("p", { class: "muted small" });
    var nodes = [el("h2", { text: "Ajustes" }),
      el("h3", { text: "Tamaño de letra" }), el("div", { class: "row" }, [el("button", { type: "button", "aria-label": "Letra más pequeña", text: "A−", on: { click: function () { set.fs = Math.max(15, set.fs - 2); applySet(); } } }), el("button", { type: "button", "aria-label": "Letra más grande", text: "A+", on: { click: function () { set.fs = Math.min(30, set.fs + 2); applySet(); } } })]),
      sw("hc", "Alto contraste (negro y amarillo)", "hc"), sw("sv", "Ahorro extra de datos (menos publicaciones por carga)", "saver"),
      el("h3", { text: "Datos usados" }), out,
      el("div", { class: "row" }, [el("a", { class: "btn", href: FULL, text: "Abrir CORO completo" })])];
    if (sess) { nodes.push(el("p", { class: "muted small", text: "Sesión: " + (sess.email || "") }), el("div", { class: "row" }, [el("button", { type: "button", text: "Cerrar sesión", on: { click: function () { sess = null; LS.del("lite_sess"); LS.del("lite_feed"); toast("Sesión cerrada"); location.hash = "#/inicio"; route(); } } })])); }
    show(nodes, "ajustes", "Ajustes");
    out.textContent = "En esta visita: " + kb(used) + ". En total desde que instalaste: " + kb(LS.get("lite_bytes", 0)) + ". Las lecciones guardadas no vuelven a gastar datos.";
    var sv = document.getElementById("sv"); if (sv) { sv.addEventListener("change", function () { applySet(); }); }
  }

  function route() {
    var h = (location.hash || "#/inicio").replace(/^#\/?/, "").split("/");
    nav.hidden = false;
    switch (h[0]) {
      case "escribir": return vEscribir();
      case "aprender": return vAprender();
      case "leccion": return vLeccion(h[1]);
      case "apoyo": return vApoyo();
      case "ajustes": return vAjustes();
      default: return vInicio();
    }
  }
  window.addEventListener("hashchange", route);
  applySet(); status(); route(); flush();
  if ("serviceWorker" in navigator) { window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {}); }); }
})();
