/* ==================================================
   CORO — CÁSCARA DE APP
   · Registra el service worker (instalable y sin conexión)
   · Botón "Instalar app" (Android/Chrome) + guía para iPhone
   · Barra inferior de pestañas en el celular
   · Enlaces a las secciones nuevas en el menú
   · Aviso cuando se pierde la conexión
================================================== */
(function (global) {
    "use strict";

    const inPages = /\/pages\//.test(location.pathname);
    const base = inPages ? "" : "pages/";
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const standalone = () => global.matchMedia("(display-mode: standalone)").matches || global.navigator.standalone === true;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !global.MSStream;

    function el(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }

    /* ---------- service worker ---------- */
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
        global.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => { /* sin SW: la página funciona igual */ }); });
    }

    /* ---------- instalación ---------- */
    let deferred = null;
    global.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; showInstall(true); });
    global.addEventListener("appinstalled", () => { deferred = null; showInstall(false); });

    function showInstall(on) {
        document.querySelectorAll(".install-btn,.install-banner").forEach((n) => n.classList.toggle("show", !!on && !standalone()));
    }

    function openGuide() {
        let sheet = document.getElementById("installSheet");
        if (!sheet) {
            sheet = el(`<div class="install-sheet" id="installSheet" role="dialog" aria-modal="true" aria-labelledby="instTitle"><div class="install-card">
                <h2 id="instTitle">Instalar CORO en tu celular</h2>
                <div id="instSteps"></div>
                <div class="row"><button type="button" class="p" id="instClose">Entendido</button></div></div></div>`);
            document.body.appendChild(sheet);
            sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.id === "instClose") { sheet.classList.remove("show"); } });
        }
        sheet.querySelector("#instSteps").innerHTML = isIos
            ? "<p>En iPhone se instala desde Safari:</p><ol><li>Toca el botón <b>Compartir</b> (el cuadro con una flecha hacia arriba).</li><li>Baja y toca <b>Añadir a pantalla de inicio</b>.</li><li>Toca <b>Añadir</b>. ¡Listo! CORO aparece como una app.</li></ol>"
            : "<p>En Android (Chrome):</p><ol><li>Toca los <b>tres puntos ⋮</b> de arriba a la derecha.</li><li>Toca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</li><li>Confirma con <b>Instalar</b>. CORO aparece como una app.</li></ol>";
        sheet.classList.add("show");
    }

    async function install() {
        if (deferred) {
            deferred.prompt();
            try { await deferred.userChoice; } catch (e) { /* ok */ }
            deferred = null; showInstall(false);
        } else { openGuide(); }
    }

    /* ---------- menú: secciones nuevas ---------- */
    const NAV_MAIN = [
        { href: "apoyo.html", icon: "🫶", label: "Apoyo emocional" },
        { href: "ideas.html", icon: "💡", label: "Lluvia de ideas" }
    ];
    const NAV_BOTTOM = [
        { href: "conecta.html", icon: "🎁", label: "CORO Conecta" },
        { href: "filosofia.html", icon: "🧭", label: "Ética y filosofía" },
        { href: "privacidad.html", icon: "🔒", label: "Privacidad" }
    ];

    function link(n) {
        const a = document.createElement("a");
        a.href = base + n.href; a.className = "nav-item";
        a.innerHTML = '<span class="nav-icon" aria-hidden="true">' + n.icon + "</span><span>" + n.label + "</span>";
        if (page === n.href) { a.classList.add("active"); a.setAttribute("aria-current", "page"); }
        return a;
    }

    function menu() {
        const nav = document.querySelector("nav.navigation, nav.nav");
        if (nav && !nav.querySelector('[href$="apoyo.html"]')) {
            const ref = nav.querySelector('[href$="perfil.html"]');
            NAV_MAIN.forEach((n) => { const a = link(n); ref ? nav.insertBefore(a, ref) : nav.appendChild(a); });
        }
        const bottom = document.querySelector(".sidebar-bottom");
        if (bottom && !bottom.querySelector('[href$="conecta.html"]')) {
            const ref = bottom.querySelector('[href$="configuracion.html"]') || bottom.firstChild;
            NAV_BOTTOM.forEach((n) => bottom.insertBefore(link(n), ref));
        }
        if (bottom && !bottom.querySelector(".install-btn") && !standalone()) {
            const b = el('<button type="button" class="install-btn"><span aria-hidden="true">📲</span><span>Instalar app</span></button>');
            b.addEventListener("click", install);
            bottom.insertBefore(b, bottom.firstChild);
            if (isIos) { b.classList.add("show"); }
        }
        /* el enlace de la página actual queda marcado */
        document.querySelectorAll(".sidebar .nav-item").forEach((a) => {
            const h = (a.getAttribute("href") || "").split("/").pop().toLowerCase();
            if (h === page) { a.classList.add("active"); a.setAttribute("aria-current", "page"); }
        });
    }

    /* ---------- barra inferior ---------- */
    function tabbar() {
        if (!document.querySelector(".app .sidebar") || document.querySelector(".app-tabbar")) { return; }
        const items = [
            { href: "feed.html", icon: "🏠", label: "Inicio" },
            { href: "explorar.html", icon: "🔎", label: "Explorar" },
            { href: "apoyo.html", icon: "🫶", label: "Apoyo" },
            { href: "mensajes.html", icon: "💬", label: "Mensajes" }
        ];
        const bar = el('<nav class="app-tabbar" aria-label="Navegación rápida"></nav>');
        items.forEach((n) => {
            const a = document.createElement("a"); a.href = base + n.href;
            a.innerHTML = '<span class="ti" aria-hidden="true">' + n.icon + "</span><span>" + n.label + "</span>";
            if (page === n.href) { a.classList.add("on"); a.setAttribute("aria-current", "page"); }
            bar.appendChild(a);
        });
        const more = document.createElement("button");
        more.type = "button"; more.setAttribute("aria-label", "Abrir menú con todas las secciones");
        more.innerHTML = '<span class="ti" aria-hidden="true">☰</span><span>Más</span>';
        more.addEventListener("click", () => { const b = document.getElementById("mobileMenu"); if (b) { b.click(); } });
        bar.appendChild(more);
        document.body.appendChild(bar);
        document.body.classList.add("has-tabbar");
    }

    /* ---------- conexión ---------- */
    function connection() {
        global.addEventListener("offline", () => { if (global.CORO && global.CORO.toast) { global.CORO.toast("Sin conexión", "Puedes seguir leyendo lo ya abierto. Volveremos a conectar solos."); } });
        global.addEventListener("online", () => { if (global.CORO && global.CORO.toast) { global.CORO.toast("Conexión recuperada", "Ya estás en línea otra vez."); } });
    }


    /* ---------- cierre de sesión por inactividad (opcional, en Configuración) ---------- */
    function idleGuard() {
        let mins = 0;
        try { mins = parseInt(localStorage.getItem("coro_idle_min") || "0", 10) || 0; } catch (e) { /* ok */ }
        if (!mins || !document.querySelector(".app .sidebar")) { return; }
        let t = null;
        const out = async () => {
            try { if (global.CORO && CORO.backend && CORO.backend.signOut) { await CORO.backend.signOut(); } } catch (e) { /* ok */ }
            try { sessionStorage.removeItem("coro_logged_in"); sessionStorage.removeItem("coro_user_email"); } catch (e) { /* ok */ }
            location.href = base + "login.html";
        };
        const reset = () => { clearTimeout(t); t = setTimeout(out, mins * 60000); };
        ["click", "keydown", "touchstart", "scroll", "mousemove"].forEach((ev) => global.addEventListener(ev, reset, { passive: true }));
        reset();
    }

    function init() {
        if (standalone()) { document.body.classList.add("is-app"); }
        menu(); tabbar(); connection(); idleGuard();
        document.querySelectorAll("[data-install]").forEach((b) => b.addEventListener("click", install));
        /* banner de instalación (inicio y login) */
        const slot = document.querySelector("[data-install-banner]");
        if (slot && !standalone()) {
            const b = el('<div class="install-banner" role="region" aria-label="Instalar la app"><span aria-hidden="true" style="font-size:28px">📲</span><div><b>Instala CORO como app</b>Ábrela desde tu pantalla de inicio, sin navegador.</div><button type="button">Instalar</button></div>');
            b.querySelector("button").addEventListener("click", install);
            slot.appendChild(b);
            if (isIos || deferred) { b.classList.add("show"); }
        }
    }
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }

    global.CORO = Object.assign(global.CORO || {}, { app: { install, isStandalone: standalone } });
})(window);
