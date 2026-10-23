/* ==================================================
   CORO — AVISOS EN VIVO Y REPORTES (se carga en todas las páginas)
   - CORO.report(...)  : abre el cuadro "Reportar" y envía el reporte.
   - Avisos: te avisa cuando alguien da me gusta o comenta lo tuyo
     (solo mientras tienes CORO abierto y con conexión).
   - Admin: muestra el enlace "Moderación" con el número de reportes.
================================================== */

(function (global) {
    "use strict";

    const LOCAL_KEY = "coro_reports_local";

    const TYPE_LABEL = {
        post: "Publicación",
        comment: "Comentario",
        thought: "Pensamiento",
        lesson_comment: "Opinión en Aprendemos"
    };

    const REASONS = [
        ["Spam o publicidad", "Spam o publicidad"],
        ["Ofensivo o acoso", "Ofensivo o acoso"],
        ["Información falsa", "Información falsa"],
        ["Contenido inapropiado", "Contenido inapropiado"],
        ["Otro motivo", "Otro motivo"]
    ];

    function backend() {
        return (global.CORO && CORO.backend && CORO.backend.active && CORO.backend.active()) ? CORO.backend : null;
    }

    function toast(title, text) {
        if (global.CORO && CORO.toast) { CORO.toast(title, text); }
    }


    /* ---------- REPORTAR ---------- */

    function readLocal() {
        const list = CORO.readJSON(LOCAL_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    async function submitReport(info, values) {

        const SB = backend();
        const report = {
            type: info.type, id: info.id, reason: values.reason,
            details: values.details || "", excerpt: info.excerpt || "", author: info.author || ""
        };

        if (SB) {
            const res = await SB.social.createReport(report);
            return res && res.duplicate ? "duplicate" : "ok";
        }

        const list = readLocal();

        if (list.some((r) => r.target_type === info.type && r.target_id === String(info.id))) {
            return "duplicate";
        }

        list.unshift({
            id: CORO.makeId("rep"), author_name: localStorage.getItem("coro_profile_name") || "Tú",
            target_type: info.type, target_id: String(info.id), reason: values.reason,
            details: values.details || "", excerpt: (info.excerpt || "").slice(0, 300),
            target_author_name: info.author || "", status: "open", created_at: new Date().toISOString()
        });

        CORO.writeJSON(LOCAL_KEY, list.slice(0, 100));
        return "ok";
    }

    /* info: { type, id, excerpt, author } */
    function report(info) {

        CORO.sheet({
            title: "Reportar " + (TYPE_LABEL[info.type] || "contenido").toLowerCase(),
            intro: "Cuéntanos qué pasa. El equipo de CORO lo revisará.",
            fields: [
                { name: "reason", label: "Motivo", type: "select", options: REASONS },
                { name: "details", label: "Detalles (opcional)", type: "textarea", max: 300 }
            ],
            submit: "Enviar reporte",
            onSubmit: (values, close) => {
                submitReport(info, values).then((result) => {
                    toast(
                        result === "duplicate" ? "Ya lo habías reportado" : "Gracias por avisar",
                        result === "duplicate" ? "Lo estamos revisando." : "Revisaremos este contenido."
                    );
                }).catch(() => {
                    toast("No se pudo enviar", "Revisa tu conexión e inténtalo de nuevo.");
                });
                close();
                return false;
            }
        });
    }


    /* ---------- ENLACE DE MODERACIÓN (solo admin) ---------- */

    let adminNav = null;
    let openCount = 0;

    function paintBadge() {
        if (!adminNav) { return; }
        let badge = adminNav.querySelector(".nav-badge");
        if (!badge) {
            badge = document.createElement("span");
            badge.className = "nav-badge";
            adminNav.appendChild(badge);
        }
        badge.textContent = String(openCount);
        badge.hidden = openCount === 0;
    }

    async function countOpen() {
        const SB = backend();
        try {
            if (SB) {
                const rows = await SB.social.listReports();
                openCount = (rows || []).filter((r) => r.status === "open").length;
            } else {
                openCount = readLocal().filter((r) => r.status === "open").length;
            }
        } catch (error) { openCount = 0; }
        paintBadge();
    }

    async function isAdminNow() {

        if (CORO.isAdmin()) { return true; }

        const SB = backend();
        if (!SB) { return false; }

        try {
            if (sessionStorage.getItem("coro_admin_checked") === "1") { return false; }
            const profile = await SB.getProfile();
            sessionStorage.setItem("coro_admin_checked", "1");
            if (profile && profile.is_admin) {
                sessionStorage.setItem("coro_is_admin", "true");
                return true;
            }
        } catch (error) { /* sin conexión */ }

        return false;
    }

    async function setupAdmin() {

        adminNav = document.querySelector("[data-admin-nav]");

        if (!adminNav || !(await isAdminNow())) { return; }

        adminNav.hidden = false;
        countOpen();

        const SB = backend();
        if (SB) {
            SB.subscribe("reports", (payload) => {
                if (payload.eventType === "INSERT" && payload.new) {
                    notify({
                        icon: "🛡️", title: "Nuevo reporte",
                        text: (payload.new.reason || "") + " · " + (TYPE_LABEL[payload.new.target_type] || ""),
                        href: "moderacion.html"
                    });
                }
                countOpen();
            });
        }
    }


    /* ---------- AVISOS: me gusta y comentarios de otras personas ---------- */

    const seen = new Set();

    function notify(data) {
        if (global.CORO && CORO.notify) { CORO.notify(data); }
    }

    function once(key) {
        if (seen.has(key)) { return false; }
        seen.add(key);
        return true;
    }

    const nameCache = {};

    async function nameOf(SB, uid) {
        if (nameCache[uid]) { return nameCache[uid]; }
        try {
            const p = await SB.getProfile(uid);
            nameCache[uid] = (p && p.name) || "Alguien";
        } catch (error) { nameCache[uid] = "Alguien"; }
        return nameCache[uid];
    }

    function short(text, n) {
        const t = String(text || "").replace(/\s+/g, " ").trim();
        return t.length > n ? t.slice(0, n - 1) + "…" : t;
    }

    async function setupAlerts() {

        const SB = backend();
        if (!SB) { return; }

        let me;
        try { me = await SB.userId(); } catch (error) { return; }
        if (!me) { return; }

        // me gusta en una publicación mía
        SB.subscribe("post_likes", async (payload) => {
            const row = payload.eventType === "INSERT" ? payload.new : null;
            if (!row || row.user_id === me || !once("pl" + row.post_id + row.user_id)) { return; }
            try {
                const post = await SB.social.getPost(row.post_id);
                if (post && post.author === me) {
                    notify({
                        icon: "❤️", title: (await nameOf(SB, row.user_id)) + " le dio me gusta a tu publicación",
                        text: short(post.body, 80) || "📷", href: "feed.html#" + post.id
                    });
                }
            } catch (error) { /* ok */ }
        });

        // me gusta en un pensamiento mío
        SB.subscribe("thought_likes", async (payload) => {
            const row = payload.eventType === "INSERT" ? payload.new : null;
            if (!row || row.user_id === me || !once("tl" + row.thought_id + row.user_id)) { return; }
            try {
                const t = await SB.social.getRow("thoughts", row.thought_id);
                if (t && t.author === me) {
                    notify({
                        icon: "💭", title: (await nameOf(SB, row.user_id)) + " reaccionó a tu pensamiento",
                        text: short(t.body, 80), href: "pensamientos.html"
                    });
                }
            } catch (error) { /* ok */ }
        });

        // comentarios en una publicación mía o respuestas a un comentario mío
        SB.subscribe("comments", async (payload) => {
            const row = payload.eventType === "INSERT" ? payload.new : null;
            if (!row || row.author === me || !once("c" + row.id)) { return; }
            try {
                if (row.parent) {
                    const parent = await SB.social.getComment(row.parent);
                    if (parent && parent.author === me) {
                        notify({
                            icon: "↩️", title: (row.author_name || "Alguien") + " respondió tu comentario",
                            text: short(row.body, 80), href: "feed.html#" + row.post_id
                        });
                        return;
                    }
                }
                const post = await SB.social.getPost(row.post_id);
                if (post && post.author === me) {
                    notify({
                        icon: "💬", title: (row.author_name || "Alguien") + " comentó tu publicación",
                        text: short(row.body, 80), href: "feed.html#" + post.id
                    });
                }
            } catch (error) { /* ok */ }
        });

        // opiniones en un tema mío (admin)
        SB.subscribe("lesson_comments", async (payload) => {
            const row = payload.eventType === "INSERT" ? payload.new : null;
            if (!row || row.author === me || !once("lc" + row.id)) { return; }
            try {
                const lesson = await SB.social.getRow("lessons", row.lesson_id);
                if (lesson && lesson.author === me) {
                    notify({
                        icon: "📚", title: (row.author_name || "Alguien") + " opinó en «" + short(lesson.title, 40) + "»",
                        text: short(row.body, 80), href: "aprendemos.html#" + lesson.id
                    });
                }
            } catch (error) { /* ok */ }
        });
    }


    /* ---------- BIENVENIDA (una sola vez por cuenta, en el Inicio) ---------- */

    function welcome() {

        if (!/feed\.html$/.test(location.pathname)) { return; }

        const key = "coro_welcomed_" + (CORO.userEmail() || "anon");

        try { if (localStorage.getItem(key)) { return; } } catch (error) { return; }

        setTimeout(() => {
            CORO.sheet({
                title: "¡Bienvenida, bienvenido a CORO!",
                intro:
                    "CORO es una comunidad donde caben todas las voces del mundo, " +
                    "también las lenguas y culturas que casi no se escuchan.",
                build: (card) => {
                    const img = document.createElement("img");
                    img.src = "../assets/images/bienvenida.png";
                    img.alt = "Mensajes de saludo en varios idiomas alrededor del logo de CORO";
                    img.style.cssText = "width:100%;border-radius:14px;margin:4px 0 12px;display:block";
                    card.insertBefore(img, card.querySelector(".coro-field") || card.querySelector(".coro-sheet-actions"));

                    const list = document.createElement("ul");
                    list.style.cssText = "margin:0 0 10px 18px;padding:0;font-size:14px;line-height:1.7";
                    [
                        "💬 Comparte lo que piensas en el Inicio y en Pensamientos.",
                        "👥 Haz amistades y escríbeles en Mensajes.",
                        "🌎 Únete a comunidades y cambia el idioma de la página.",
                        "📚 Aprende en Aprendemos y da tu opinión.",
                        "📰 Lee noticias reales y su impacto."
                    ].forEach((text) => {
                        const li = document.createElement("li");
                        li.textContent = text;
                        list.appendChild(li);
                    });
                    card.insertBefore(list, card.querySelector(".coro-sheet-actions"));

                    const care = document.createElement("p");
                    care.style.cssText = "font-size:13px;margin:0 0 6px;color:var(--gray)";
                    care.textContent =
                        "Cuidemos este espacio: respeta, escucha, y si ves algo que no va, repórtalo. " +
                        "Tu voz suma al coro.";
                    card.insertBefore(care, card.querySelector(".coro-sheet-actions"));
                },
                cancel: "Cerrar",
                submit: "¡Empezar!",
                onSubmit: () => true
            });

            try { localStorage.setItem(key, "1"); } catch (error) { /* ok */ }
        }, 900);
    }

    document.addEventListener("DOMContentLoaded", () => {
        if (!global.CORO || !CORO.isLoggedIn || !CORO.isLoggedIn()) { return; }
        setupAdmin();
        setupAlerts();
        welcome();
    });

    global.CORO = Object.assign(global.CORO || {}, { report });

})(window);
