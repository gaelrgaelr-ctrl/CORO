/* ==================================================
   CORO — NOTIFICACIONES
   Campana de la barra superior: lista, no leídas y avisos nuevos.
   Se guardan en el navegador (localStorage).
================================================== */

(function (global) {
    "use strict";

    const KEY = "coro_notifications";
    const SEEDED = "coro_notifications_seeded";

    let panel = null;
    let list = null;
    let opener = null;

    function load() {
        const data = CORO.readJSON(KEY, []);
        return Array.isArray(data) ? data : [];
    }

    function save(items) {
        CORO.writeJSON(KEY, items.slice(0, 40));
    }

    function seed() {

        let done = false;

        try { done = localStorage.getItem(SEEDED) === "1"; } catch (error) { done = true; }

        if (done) { return; }

        const now = Date.now();

        save([
            {
                id: CORO.makeId("n"), icon: "👋", read: false,
                title: "Te damos la bienvenida a CORO",
                text: "Comparte tu opinión, comenta y descubre comunidades de todo el mundo.",
                ts: new Date(now).toISOString()
            },
            {
                id: CORO.makeId("n"), icon: "🌐", read: false,
                title: "Cambia el idioma de la página",
                text: "Elige un idioma y todo el sitio se traducirá al instante.",
                ts: new Date(now - 60000).toISOString()
            },
            {
                id: CORO.makeId("n"), icon: "📰", read: false,
                title: "Noticias en vivo",
                text: "Mira cómo cada noticia afecta a la globalización.",
                href: "noticias.html",
                ts: new Date(now - 120000).toISOString()
            }
        ]);

        try { localStorage.setItem(SEEDED, "1"); } catch (error) { /* ok */ }
    }

    function unreadCount() {
        return load().filter((item) => !item.read).length;
    }

    function bells() {
        return Array.from(document.querySelectorAll(".notification-dot"))
            .map((dot) => dot.closest("button"))
            .filter(Boolean);
    }

    function refreshBadge() {

        const unread = unreadCount();

        document.querySelectorAll(".notification-dot").forEach((dot) => {
            dot.hidden = unread === 0;
        });

        bells().forEach((bell) => {
            bell.setAttribute("data-unread", String(unread));
        });
    }

    function ring() {
        bells().forEach((bell) => {
            bell.classList.remove("fx-ring");
            void bell.offsetWidth;
            bell.classList.add("fx-ring");
        });
    }

    function textOf(item, field) {

        if (item.ref) {
            return CORO.i18n.content(
                item.ref.group, item.ref.id, field, item[field]
            );
        }

        return item[field];
    }

    function render() {

        if (!list) { return; }

        const items = load();

        list.innerHTML = "";

        if (!items.length) {
            const empty = document.createElement("li");
            empty.className = "notif-empty";
            empty.textContent = "No tienes notificaciones";
            list.appendChild(empty);
            return;
        }

        items.forEach((item, index) => {

            const row = document.createElement("li");
            row.className = "notif-item" + (item.read ? "" : " unread");
            row.style.setProperty("--i", index);
            row.tabIndex = 0;

            const icon = document.createElement("div");
            icon.className = "notif-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = item.icon || "🔔";

            const body = document.createElement("div");
            body.className = "notif-body";

            const title = document.createElement("strong");
            title.textContent = textOf(item, "title");

            const text = document.createElement("p");
            text.textContent = textOf(item, "text");

            const time = document.createElement("time");
            time.dataset.ts = item.ts;
            time.textContent = CORO.timeAgo(item.ts);

            body.append(title, text, time);
            row.append(icon, body);

            if (!item.read) {
                const dot = document.createElement("span");
                dot.className = "notif-dot-unread";
                row.appendChild(dot);
            }

            const open = () => {
                const all = load();
                const found = all.find((entry) => entry.id === item.id);
                if (found) { found.read = true; save(all); }
                refreshBadge();
                if (item.href) {
                    window.location.href = item.href;
                } else {
                    render();
                }
            };

            row.addEventListener("click", open);
            row.addEventListener("keydown", (event) => {
                if (event.key === "Enter") { open(); }
            });

            list.appendChild(row);
        });
    }

    function build() {

        panel = document.createElement("div");
        panel.className = "notif-panel";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Notificaciones");

        const head = document.createElement("div");
        head.className = "notif-head";

        const title = document.createElement("h3");
        title.textContent = "Notificaciones";

        const actions = document.createElement("div");

        const readAll = document.createElement("button");
        readAll.type = "button";
        readAll.textContent = "Marcar todo como leído";
        readAll.addEventListener("click", () => {
            save(load().map((item) => Object.assign(item, { read: true })));
            refreshBadge();
            render();
        });

        actions.appendChild(readAll);
        head.append(title, actions);

        list = document.createElement("ul");
        list.className = "notif-list";

        panel.append(head, list);
        document.body.appendChild(panel);
    }

    function close() {

        if (!panel) { return; }

        panel.classList.remove("open");
        document.removeEventListener("keydown", onKey);
        document.removeEventListener("click", onOutside, true);

        if (opener) { opener.setAttribute("aria-expanded", "false"); }
    }

    function onKey(event) {
        if (event.key === "Escape") { close(); }
    }

    function onOutside(event) {
        if (panel && !panel.contains(event.target) && !event.target.closest(".notification-dot, [data-unread]")) {
            close();
        }
    }

    function open(button) {

        if (!panel) { build(); }

        opener = button;
        render();
        button.setAttribute("aria-expanded", "true");

        requestAnimationFrame(() => panel.classList.add("open"));

        document.addEventListener("keydown", onKey);
        setTimeout(() => document.addEventListener("click", onOutside, true), 0);
    }

    function toggle(button) {
        if (panel && panel.classList.contains("open")) {
            close();
        } else {
            open(button);
        }
    }

    function notify(data) {

        const items = load();

        items.unshift(Object.assign({
            id: CORO.makeId("n"),
            icon: "🔔",
            read: false,
            ts: new Date().toISOString()
        }, data));

        save(items);
        refreshBadge();
        ring();

        if (panel && panel.classList.contains("open")) { render(); }
    }

    function init() {

        seed();

        bells().forEach((bell) => {

            bell.setAttribute("aria-haspopup", "dialog");
            bell.setAttribute("aria-expanded", "false");
            bell.setAttribute("aria-label", "Notificaciones");

            bell.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopImmediatePropagation();
                toggle(bell);
            }, true);
        });

        refreshBadge();

        document.addEventListener("coro:langchange", render);
        window.addEventListener("storage", () => { refreshBadge(); render(); });
    }

    document.addEventListener("DOMContentLoaded", () => {
        if (CORO.isLoggedIn()) { init(); }
    });

    global.CORO = Object.assign(global.CORO || {}, {
        notify,
        notifications: { open, close, refresh: refreshBadge }
    });

})(window);
