/* CORO — Configuración → Seguridad: descargar mis datos, eliminar mi cuenta, cierre por inactividad. */
(function () {
    "use strict";
    const be = () => window.CORO && CORO.backend;
    const $ = (id) => document.getElementById(id);
    const toast = (t, m) => { if (window.CORO && CORO.toast) { CORO.toast(t, m); } };

    function download(name, obj) {
        const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }

    $("exportData").addEventListener("click", async () => {
        const out = { exportado: new Date().toISOString(), dispositivo: {}, servidor: null };
        try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^coro_/.test(k) && !/token|sb_|supabase|password|clave/i.test(k)) { out.dispositivo[k] = localStorage.getItem(k); } } } catch (e) { /* ok */ }
        try { if (be() && be().active && be().active() && be().exportMine) { out.servidor = await be().exportMine(); } } catch (e) { out.servidor = "No se pudo leer del servidor"; }
        download("mis-datos-coro.json", out);
        toast("Descarga lista", "Se guardó el archivo mis-datos-coro.json en tu dispositivo.");
    });

    $("deleteAccount").addEventListener("click", async () => {
        const ok = await CORO.confirm("¿Eliminar tu cuenta de CORO? Se borrarán tu perfil, mensajes, publicaciones, ideas y solicitudes. Esto NO se puede deshacer.", { ok: "Sí, eliminar mi cuenta", icon: "⚠️" });
        if (!ok) { return; }
        try {
            if (be() && be().active && be().active()) { await be().deleteAccount(); }
            const keep = localStorage.getItem("coro_lang"); localStorage.clear(); if (keep) { localStorage.setItem("coro_lang", keep); }
            sessionStorage.clear();
            toast("Cuenta eliminada", "Tus datos fueron borrados. Gracias por haber sido parte de CORO.");
            setTimeout(() => { location.href = "../index.html"; }, 1800);
        } catch (e) { toast("No se pudo eliminar", String(e && e.message || "Intenta de nuevo más tarde.")); }
    });

    const sel = $("idleSel");
    try { sel.value = localStorage.getItem("coro_idle_min") || "0"; } catch (e) { /* ok */ }
    sel.addEventListener("change", () => { try { localStorage.setItem("coro_idle_min", sel.value); } catch (e) { /* ok */ } toast("Guardado", sel.value === "0" ? "No se cerrará la sesión sola." : "Se cerrará tu sesión tras " + sel.value + " minutos sin usar CORO."); });
})();

/* abre la pestaña indicada en el enlace (#security, #privacy…) */
(function () {
    const h = (location.hash || "").replace("#", "");
    if (!h) { return; }
    const tab = document.querySelector('.settings-tab[data-section="' + h + '"]');
    if (tab) { setTimeout(() => tab.click(), 150); }
})();
