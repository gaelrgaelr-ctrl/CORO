/* ==================================================
   CORO — UTILIDADES COMPARTIDAS
   Se carga antes del JS de cada página.
================================================== */

(function (global) {
    "use strict";

    /* ---------- CONFIGURACIÓN ---------- */

    const CONFIG = {

        /*
         * Correos con permisos de administrador.
         * IMPORTANTE: sin servidor esto es solo visual (cualquiera
         * puede modificar su navegador). Para producción, valida el
         * rol en un backend. Cambia este correo por el tuyo.
         */
        adminEmails: ["admin@coro.com"],

        news: {
            /* "rss" = noticias reales sin clave | "demo" = ejemplos | "gnews" = API con clave */
            provider: "rss",
            gnewsApiKey: "",
            query: "globalización OR comercio internacional",
            lang: "es",
            refreshSeconds: 45
        }
    };


    /* ---------- TEXTO / FECHAS ---------- */

    function esc(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function timeAgo(iso) {
        const time = new Date(iso).getTime();
        if (Number.isNaN(time)) { return ""; }

        const seconds = Math.max(0, (Date.now() - time) / 1000);

        if (seconds < 60) { return "Ahora"; }
        if (seconds < 3600) { return `hace ${Math.floor(seconds / 60)} min`; }
        if (seconds < 86400) { return `hace ${Math.floor(seconds / 3600)} h`; }
        if (seconds < 604800) { return `hace ${Math.floor(seconds / 86400)} d`; }

        const locale = global.CORO && global.CORO.i18n
            ? global.CORO.i18n.locale()
            : "es-MX";

        return new Date(time).toLocaleDateString(locale, {
            day: "numeric", month: "short", year: "numeric"
        });
    }

    function makeId(prefix) {
        return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    }


    /* ---------- ALMACENAMIENTO ---------- */

    function readJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) { return fallback; }
            const parsed = JSON.parse(raw);
            return parsed ?? fallback;
        } catch (error) {
            return fallback;
        }
    }

    /* Devuelve false si el almacenamiento está lleno o bloqueado. */
    function writeJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            return false;
        }
    }


    /* ---------- SESIÓN Y ADMIN ---------- */

    function isLoggedIn() {
        return sessionStorage.getItem("coro_logged_in") === "true";
    }

    function userEmail() {
        return (sessionStorage.getItem("coro_user_email") || "").toLowerCase();
    }

    function isAdmin() {
        return isLoggedIn() && (
            CONFIG.adminEmails.some((mail) => mail.toLowerCase() === userEmail()) ||
            sessionStorage.getItem("coro_is_admin") === "true"
        );
    }


    /* ---------- AVISOS (TOAST) ---------- */

    let toastTimer = null;

    function toast(title, message) {

        let box = document.getElementById("coroToast");

        if (!box) {
            box = document.createElement("div");
            box.id = "coroToast";
            box.className = "coro-toast";
            box.setAttribute("role", "status");
            box.setAttribute("aria-live", "polite");
            document.body.appendChild(box);
        }

        box.innerHTML = "";

        const strong = document.createElement("strong");
        strong.textContent = title || "";
        box.appendChild(strong);

        if (message) {
            const p = document.createElement("p");
            p.textContent = message;
            box.appendChild(p);
        }

        box.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => box.classList.remove("show"), 3200);
    }


    /* ---------- PORTAPAPELES Y COMPARTIR ---------- */

    async function copyText(text) {

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (error) { /* se intenta el método alternativo */ }

        try {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            const ok = document.execCommand("copy");
            area.remove();
            return ok;
        } catch (error) {
            return false;
        }
    }

    /* Usa el menú nativo del dispositivo; si no existe, copia el enlace. */
    async function share({ title, text, url }) {

        const tr = (value) =>
            global.CORO && global.CORO.i18n && value
                ? global.CORO.i18n.t(value)
                : value;

        title = tr(title);

        if (navigator.share) {
            try {
                await navigator.share({ title, text, url });
                return "shared";
            } catch (error) {
                if (error && error.name === "AbortError") { return "cancelled"; }
            }
        }

        const copied = await copyText(url || text || "");

        if (copied) {
            toast("Enlace copiado", "Pégalo donde quieras compartirlo.");
            return "copied";
        }

        toast("No se pudo compartir", "Copia el enlace desde la barra del navegador.");
        return "failed";
    }


    /* ---------- IMÁGENES ---------- */

    /*
     * Reduce la imagen (lado máximo y calidad JPEG) para que quepa
     * en el almacenamiento del navegador. Devuelve un data URL.
     */
    function compressImage(file, maxSide = 1280, quality = 0.78) {

        return new Promise((resolve, reject) => {

            if (!file || !file.type.startsWith("image/")) {
                reject(new Error("not-image"));
                return;
            }

            if (file.size > 20 * 1024 * 1024) {
                reject(new Error("too-big"));
                return;
            }

            const reader = new FileReader();

            reader.onerror = () => reject(new Error("read"));

            reader.onload = () => {

                const img = new Image();

                img.onerror = () => reject(new Error("decode"));

                img.onload = () => {

                    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
                    const w = Math.max(1, Math.round(img.width * scale));
                    const h = Math.max(1, Math.round(img.height * scale));

                    const canvas = document.createElement("canvas");
                    canvas.width = w;
                    canvas.height = h;

                    const ctx = canvas.getContext("2d");
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, w, h);
                    ctx.drawImage(img, 0, 0, w, h);

                    resolve(canvas.toDataURL("image/jpeg", quality));
                };

                img.src = reader.result;
            };

            reader.readAsDataURL(file);
        });
    }

    /* Ampliar imagen al hacer clic. */
    function openLightbox(src, alt) {

        const overlay = document.createElement("div");
        overlay.className = "coro-lightbox";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "Imagen ampliada");

        const img = document.createElement("img");
        img.src = src;
        img.alt = alt || "Imagen ampliada";

        const close = document.createElement("button");
        close.type = "button";
        close.className = "coro-lightbox-close";
        close.setAttribute("aria-label", "Cerrar");
        close.textContent = "×";

        overlay.append(img, close);
        document.body.appendChild(overlay);

        function remove() {
            overlay.remove();
            document.removeEventListener("keydown", onKey);
        }

        function onKey(event) {
            if (event.key === "Escape") { remove(); }
        }

        overlay.addEventListener("click", remove);
        document.addEventListener("keydown", onKey);
        close.focus();
    }


    /* ---------- COMUNIDADES (base + creadas por la persona) ---------- */

    const BASE_COMMUNITIES = [
        { id: "raices-america", name: "Raíces de América" },
        { id: "european-voices", name: "European Voices" },
        { id: "asia-digital", name: "Asia Digital" },
        { id: "african-knowledge", name: "African Knowledge" },
        { id: "pacific-creators", name: "Pacific Creators" },
        { id: "lenguas-vivas", name: "Lenguas Vivas" }
    ];

    function customCommunities() {
        const be = global.CORO && global.CORO.backend;
        const remote = !!(be && be.active && be.active());
        const list = readJSON(remote ? "coro_remote_communities" : "coro_custom_communities", []);
        return Array.isArray(list) ? list : [];
    }

    function communities() {
        return BASE_COMMUNITIES.concat(
            customCommunities().map((item) => ({ id: item.id, name: item.name }))
        );
    }

    /* ---------- CONFIRMACIÓN (reemplaza a window.confirm) ---------- */

    function confirmDialog(message, options) {

        const opts = Object.assign({
            ok: "Eliminar", cancel: "Cancelar", icon: "🗑️"
        }, options || {});

        return new Promise((resolve) => {

            const overlay = document.createElement("div");
            overlay.className = "coro-confirm";
            overlay.setAttribute("role", "alertdialog");
            overlay.setAttribute("aria-modal", "true");

            const card = document.createElement("div");
            card.className = "coro-confirm-card";

            const icon = document.createElement("div");
            icon.className = "coro-confirm-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = opts.icon;

            const text = document.createElement("p");
            text.textContent = message;

            const actions = document.createElement("div");
            actions.className = "coro-confirm-actions";

            const cancel = document.createElement("button");
            cancel.type = "button";
            cancel.className = "confirm-cancel";
            cancel.textContent = opts.cancel;

            const ok = document.createElement("button");
            ok.type = "button";
            ok.className = "confirm-ok";
            ok.textContent = opts.ok;

            actions.append(cancel, ok);
            card.append(icon, text, actions);
            overlay.appendChild(card);
            document.body.appendChild(overlay);

            requestAnimationFrame(() => overlay.classList.add("open"));
            cancel.focus();

            function finish(value) {
                document.removeEventListener("keydown", onKey, true);
                overlay.classList.remove("open");
                setTimeout(() => overlay.remove(), 260);
                resolve(value);
            }

            function onKey(event) {
                if (event.key === "Escape") {
                    event.stopPropagation();
                    finish(false);
                }
            }

            document.addEventListener("keydown", onKey, true);
            cancel.addEventListener("click", () => finish(false));
            ok.addEventListener("click", () => finish(true));
            overlay.addEventListener("click", (event) => {
                if (event.target === overlay) { finish(false); }
            });
        });
    }

    /* ---------- HOJAS EMERGENTES (formularios e información) ---------- */

    /*
     * sheet({ title, intro, fields, submit, cancel, onSubmit, build })
     *   fields: [{ name, label, type: text|textarea|select|email,
     *              options: [[valor, texto]], max, required, placeholder, value }]
     *   onSubmit(valores, cerrar) → devuelve false para no cerrar.
     *   build(contenedor): permite añadir contenido propio (perfil, etc.).
     */
    function sheet(config) {

        const overlay = document.createElement("div");
        overlay.className = "coro-sheet";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");

        const card = document.createElement("form");
        card.className = "coro-sheet-card";
        card.noValidate = true;

        const close = document.createElement("button");
        close.type = "button";
        close.className = "coro-sheet-close";
        close.setAttribute("aria-label", "Cerrar");
        close.textContent = "×";

        const title = document.createElement("h2");
        title.textContent = config.title || "";

        card.append(close, title);

        if (config.intro) {
            const intro = document.createElement("p");
            intro.className = "coro-sheet-intro";
            intro.textContent = config.intro;
            card.appendChild(intro);
        }

        const inputs = {};

        (config.fields || []).forEach((field) => {

            const label = document.createElement("label");
            label.className = "coro-field";

            const text = document.createElement("span");
            text.textContent = field.label;

            let input;

            if (field.type === "textarea") {
                input = document.createElement("textarea");
                input.rows = 3;
            } else if (field.type === "select") {
                input = document.createElement("select");
                (field.options || []).forEach(([value, name]) => {
                    const option = document.createElement("option");
                    option.value = value;
                    option.textContent = name;
                    input.appendChild(option);
                });
            } else {
                input = document.createElement("input");
                input.type = field.type || "text";
            }

            if (field.max) { input.maxLength = field.max; }
            if (field.placeholder) { input.placeholder = field.placeholder; }
            if (field.value != null) { input.value = field.value; }
            input.name = field.name;

            label.append(text, input);
            card.appendChild(label);
            inputs[field.name] = input;
        });

        if (config.build) { config.build(card); }

        const actions = document.createElement("div");
        actions.className = "coro-sheet-actions";

        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "coro-sheet-cancel";
        cancel.textContent = config.cancel || "Cancelar";

        actions.appendChild(cancel);

        if (config.submit) {
            const submit = document.createElement("button");
            submit.type = "submit";
            submit.className = "coro-sheet-submit";
            submit.textContent = config.submit;
            actions.appendChild(submit);
        }

        card.appendChild(actions);
        overlay.appendChild(card);
        document.body.appendChild(overlay);

        requestAnimationFrame(() => overlay.classList.add("open"));

        function finish() {
            document.removeEventListener("keydown", onKey, true);
            overlay.classList.remove("open");
            setTimeout(() => overlay.remove(), 320);
        }

        function onKey(event) {
            if (event.key === "Escape") {
                event.stopPropagation();
                finish();
            }
        }

        document.addEventListener("keydown", onKey, true);
        close.addEventListener("click", finish);
        cancel.addEventListener("click", finish);

        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) { finish(); }
        });

        card.addEventListener("submit", (event) => {

            event.preventDefault();

            if (!config.onSubmit) { finish(); return; }

            const values = {};
            Object.keys(inputs).forEach((name) => {
                values[name] = inputs[name].value.trim();
            });

            if (config.onSubmit(values, finish) !== false) { finish(); }
        });

        const first = card.querySelector("input, textarea, select");
        setTimeout(() => (first || close).focus(), 120);

        return { close: finish, inputs, card };
    }

    /* ---------- ESTRUCTURA COMÚN (páginas nuevas) ---------- */

    function initShell() {

        if (!isLoggedIn()) {
            window.location.href = "login.html";
            return false;
        }

        const name = localStorage.getItem("coro_profile_name") || "Usuario CORO";
        const country = localStorage.getItem("coro_profile_country") || "Comunidad global";
        const initial = name.charAt(0).toUpperCase() || "C";

        const set = (id, value) => {
            const node = document.getElementById(id);
            if (node) { node.textContent = value; }
        };

        set("miniName", name);
        set("miniCountry", country);
        set("miniAvatar", initial);
        set("topAvatar", initial);

        const sidebar = document.getElementById("sidebar");
        const menu = document.getElementById("mobileMenu");

        if (menu && sidebar) {
            menu.addEventListener("click", () => {
                sidebar.classList.toggle("active");
                menu.classList.toggle("active");
            });
        }

        const logout = document.getElementById("logoutButton");

        if (logout) {
            logout.addEventListener("click", () => {
                sessionStorage.removeItem("coro_logged_in");
                sessionStorage.removeItem("coro_user_email");
                window.location.href = "login.html";
            });
        }

        return true;
    }


    global.CORO = Object.assign(global.CORO || {}, {
        config: CONFIG,
        esc, timeAgo, makeId,
        readJSON, writeJSON,
        isLoggedIn, isAdmin, userEmail,
        toast, copyText, share,
        compressImage, openLightbox,
        confirm: confirmDialog,
        sheet,
        communities, customCommunities,
        initShell
    });

})(window);
