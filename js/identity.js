/* CORO — Foto de perfil y cierre de sesión por inactividad.
   La foto se reduce y se recorta en tu navegador (192×192 JPEG): así se borran los datos ocultos de la cámara (ubicación, fecha). */
(function (global) {
    "use strict";
    const C = global.CORO;
    if (!C || !C.isLoggedIn || !C.isLoggedIn()) { return; }
    const be = () => C.backend;
    const online = () => !!(be() && be().active && be().active() && be().profileDetails);
    const key = () => "coro_avatar_" + ((C.userEmail && C.userEmail()) || "anon");
    const SEL = ".mini-avatar,.top-avatar,#miniAvatar,#topAvatar,#profileAvatar,#modalProfileAvatar,#createAvatar,#modalAvatar";
    const cache = {};

    const mine = () => { try { return localStorage.getItem(key()) || ""; } catch (e) { return ""; } };
    const setMine = (d) => { try { if (d) { localStorage.setItem(key(), d); } else { localStorage.removeItem(key()); } } catch (e) { /* ok */ } apply(); document.dispatchEvent(new CustomEvent("coro:avatar")); };

    function paint(node, url) {
        if (!node) { return; }
        if (url) { node.style.backgroundImage = "url(" + url + ")"; node.classList.add("has-photo"); }
        else { node.style.backgroundImage = ""; node.classList.remove("has-photo"); }
    }
    function apply() { const u = mine(); document.querySelectorAll(SEL).forEach((n) => paint(n, u)); }

    /* si el contenido de la página reescribe la inicial, se vuelve a pintar la foto */
    let busy = false;
    const mo = new MutationObserver(() => { if (busy) { return; } busy = true; setTimeout(() => { busy = false; apply(); }, 50); });
    function watch() { document.querySelectorAll(SEL).forEach((n) => mo.observe(n, { childList: true, characterData: true, subtree: true })); }

    /* recorta al centro y reduce: el JPEG nuevo no trae EXIF */
    function fromFile(file) {
        return new Promise((resolve, reject) => {
            if (!file || !/^image\//.test(file.type)) { reject(new Error("Elige una imagen (JPG, PNG o WebP).")); return; }
            if (file.size > 12 * 1024 * 1024) { reject(new Error("La imagen pesa demasiado (máx. 12 MB).")); return; }
            const url = URL.createObjectURL(file), img = new Image();
            img.onload = () => {
                const S = 192, cv = document.createElement("canvas"); cv.width = cv.height = S;
                const m = Math.min(img.width, img.height), sx = (img.width - m) / 2, sy = (img.height - m) / 2, ctx = cv.getContext("2d");
                ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, S, S); ctx.drawImage(img, sx, sy, m, m, 0, 0, S, S);
                URL.revokeObjectURL(url);
                let q = 0.82, out = cv.toDataURL("image/jpeg", q);
                while (out.length > 60000 && q > 0.4) { q -= 0.1; out = cv.toDataURL("image/jpeg", q); }
                resolve(out);
            };
            img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo leer esa imagen.")); };
            img.src = url;
        });
    }

    /* foto de otra persona (solo si ella te permite verla; lo decide el servidor) */
    async function of(userId) {
        if (cache[userId] !== undefined) { return cache[userId]; }
        let v = "";
        try { if (online()) { const d = await be().profileDetails.view(userId); v = (d && d.avatar) || ""; } } catch (e) { v = ""; }
        cache[userId] = v; return v;
    }

    /* ---------- cierre por inactividad (opcional, lo elige la persona) ---------- */
    const IKEY = "coro_idle_min";
    function idleMinutes() { try { return Math.max(0, parseInt(localStorage.getItem(IKEY) || "0", 10) || 0); } catch (e) { return 0; } }
    let idleT = null, warnT = null;
    function resetIdle() {
        clearTimeout(idleT); clearTimeout(warnT);
        const m = idleMinutes(); if (!m) { return; }
        warnT = setTimeout(() => { C.toast && C.toast("¿Sigues ahí?", "Por seguridad cerraré tu sesión en 1 minuto si no haces nada."); }, Math.max(1, m - 1) * 60000);
        idleT = setTimeout(() => { try { sessionStorage.removeItem("coro_logged_in"); sessionStorage.removeItem("coro_user_email"); } catch (e) { /* ok */ } location.href = (/\/pages\//.test(location.pathname) ? "" : "pages/") + "login.html"; }, m * 60000);
    }
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach((ev) => document.addEventListener(ev, resetIdle, { passive: true }));
    const setIdle = (m) => { try { localStorage.setItem(IKEY, String(m)); } catch (e) { /* ok */ } resetIdle(); };

    /* ---------- recordatorio de descanso (opcional) ---------- */
    const BKEY = "coro_break_min";
    const breakMinutes = () => { try { return Math.max(0, parseInt(localStorage.getItem(BKEY) || "0", 10) || 0); } catch (e) { return 0; } };
    const setBreak = (m) => { try { localStorage.setItem(BKEY, String(m)); sessionStorage.setItem("coro_break_ref", String(Date.now())); } catch (e) { /* ok */ } };
    setInterval(() => {
        const m = breakMinutes(); if (!m) { return; }
        let ref = 0; try { ref = parseInt(sessionStorage.getItem("coro_break_ref") || "0", 10); if (!ref) { ref = Date.now(); sessionStorage.setItem("coro_break_ref", String(ref)); } } catch (e) { return; }
        if (Date.now() - ref >= m * 60000) {
            try { sessionStorage.setItem("coro_break_ref", String(Date.now())); } catch (e) { /* ok */ }
            C.toast && C.toast("Hora de descansar 🌿", "Llevas " + m + " minutos en CORO. Estira el cuerpo, descansa la vista y toma agua.");
        }
    }, 30000);

    /* al entrar, si el servidor tiene mi foto y este dispositivo no, se trae */
    async function sync() {
        try { if (online() && !mine()) { const r = await be().profileDetails.get(); if (r && r.avatar) { setMine(r.avatar); } } } catch (e) { /* ok */ }
    }

    C.avatar = { mine, setMine, fromFile, of, apply, idleMinutes, setIdle, breakMinutes, setBreak };
    document.addEventListener("DOMContentLoaded", () => { apply(); watch(); resetIdle(); setTimeout(sync, 800); });
    if (document.readyState !== "loading") { apply(); watch(); resetIdle(); setTimeout(sync, 800); }
})(window);
