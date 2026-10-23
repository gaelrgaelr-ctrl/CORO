/* ==================================================
   CORO — EFECTOS VISUALES
   Aparición al desplazarse, ondas en botones, partículas al dar
   "me gusta", barra de progreso y tema claro/oscuro.
   Todo se desactiva con prefers-reduced-motion.
================================================== */

(function (global) {
    "use strict";

    const reduce = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- TEMA ---------- */

    const theme = {
        get() {
            try { return localStorage.getItem("coro_theme") || "light"; }
            catch (error) { return "light"; }
        },
        set(value) {
            const next = value === "dark" ? "dark" : value === "auto" ? "auto" : "light";
            try { localStorage.setItem("coro_theme", next); } catch (error) { /* ok */ }
            const dark = next === "dark" ||
                (next === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
            document.documentElement.dataset.theme = dark ? "dark" : "light";
        }
    };

    /* ---------- APARICIÓN AL DESPLAZARSE ---------- */

    const REVEAL = [
        ".post-card", ".article-card", ".news-card", ".discover-card",
        ".community-card", ".category-card", ".saved-card", ".profile-card",
        ".stats-card", ".security-card", ".account-card", ".language-card",
        ".welcome-banner", ".page-hero", ".create-post-card", ".explore-hero",
        ".communities-hero", ".balance", ".profile-main-card", ".conversation-item"
    ].join(",");

    const LIFT = ".post-card, .article-card, .news-card, .discover-card, .community-card, .category-card, .saved-card";

    let io = null;

    function reveal(el) {
        el.classList.add("fx-in");
        setTimeout(() => el.classList.add("fx-done"), 900);
        if (io) { io.unobserve(el); }
    }

    function prepare(el, index) {

        if (el.__fx) { return; }

        el.__fx = true;

        if (reduce || !io) { return; }

        el.classList.add("fx-reveal");
        if (el.matches(LIFT)) { el.classList.add("fx-lift"); }
        el.style.setProperty("--fx-i", Math.min(index, 8));
        io.observe(el);

        // respaldo: nada se queda oculto
        setTimeout(() => reveal(el), 1800 + index * 40);
    }

    function scan(root) {

        const found = [];

        if (root.matches && root.matches(REVEAL)) { found.push(root); }
        if (root.querySelectorAll) { found.push(...root.querySelectorAll(REVEAL)); }

        found.forEach(prepare);
    }

    function startReveal() {

        if (reduce || !("IntersectionObserver" in window)) { return; }

        io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) { reveal(entry.target); }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });

        scan(document.body);

        new MutationObserver((records) => {
            records.forEach((record) => {
                record.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) { scan(node); }
                });
            });
        }).observe(document.body, { childList: true, subtree: true });
    }

    /* ---------- ONDAS EN BOTONES ---------- */

    const RIPPLE = ".btn, .publish-button, .chip, .create-action, .attach-button, .join-button, .send-button, .lang-option, .filter, .post-action";

    function startRipple() {

        if (reduce) { return; }

        document.addEventListener("pointerdown", (event) => {

            const target = event.target.closest(RIPPLE);

            if (!target || target.disabled) { return; }

            target.classList.add("fx-rip");

            const box = target.getBoundingClientRect();
            const size = Math.max(box.width, box.height);

            const wave = document.createElement("span");
            wave.className = "fx-ripple";
            wave.style.width = wave.style.height = `${size}px`;
            wave.style.left = `${event.clientX - box.left - size / 2}px`;
            wave.style.top = `${event.clientY - box.top - size / 2}px`;

            target.appendChild(wave);
            setTimeout(() => wave.remove(), 750);
        }, { passive: true });
    }

    /* ---------- PARTÍCULAS ---------- */

    function burst(origin, symbols) {

        if (reduce || !origin) { return; }

        const box = origin.getBoundingClientRect();
        const list = symbols || ["❤️", "💙", "✨"];

        for (let i = 0; i < 9; i += 1) {

            const particle = document.createElement("span");
            const angle = (Math.PI * 2 * i) / 9 + Math.random() * 0.5;
            const distance = 36 + Math.random() * 40;

            particle.className = "fx-particle";
            particle.textContent = list[i % list.length];
            particle.style.left = `${box.left + box.width / 2}px`;
            particle.style.top = `${box.top + box.height / 2}px`;
            particle.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
            particle.style.setProperty("--dy", `${Math.sin(angle) * distance - 18}px`);
            particle.style.setProperty("--rot", `${(Math.random() - 0.5) * 90}deg`);

            document.body.appendChild(particle);
            setTimeout(() => particle.remove(), 950);
        }
    }

    function bump(el) {

        if (!el || reduce) { return; }

        el.classList.remove("fx-bump");
        void el.offsetWidth;
        el.classList.add("fx-bump");
    }

    /* ---------- BARRA DE PROGRESO ---------- */

    function startProgress() {

        if (reduce) { return; }

        const bar = document.createElement("div");
        bar.className = "fx-progress";
        bar.setAttribute("aria-hidden", "true");
        document.body.appendChild(bar);

        let ticking = false;

        function update() {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = max > 0 ? window.scrollY / max : 0;
            bar.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
            ticking = false;
        }

        window.addEventListener("scroll", () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        }, { passive: true });

        update();
    }

    /* ---------- BOTÓN CLARO / OSCURO ---------- */

    function isDark() { return document.documentElement.dataset.theme === "dark"; }

    /* iconos de línea (no emojis): sol y luna */
    const ICON_SUN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>';
    const ICON_MOON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z"/></svg>';

    function paintToggle(btn) {
        const dark = isDark();
        if (btn.classList.contains("theme-fab")) {
            btn.querySelector(".tt-icon").innerHTML = dark ? ICON_SUN : ICON_MOON;
            btn.querySelector(".tt-label").textContent = dark ? "Modo claro" : "Modo oscuro";
            btn.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
            btn.title = dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
            return;
        }
        btn.querySelector(".tt-icon").textContent = dark ? "☀️" : "🌙";
        btn.querySelector(".tt-label").textContent = dark ? "Modo claro" : "Modo oscuro";
        btn.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
        btn.title = dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    }

    function startThemeToggle() {
        const bottom = document.querySelector(".sidebar-bottom");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "theme-fab";
        btn.innerHTML = '<span class="tt-icon"></span><span class="tt-label"></span>';
        paintToggle(btn);
        btn.addEventListener("click", () => {
            const next = isDark() ? "light" : "dark";
            const apply = () => { theme.set(next); document.querySelectorAll(".theme-toggle,.theme-fab").forEach(paintToggle); };
            if (document.startViewTransition && !reduce) {
                const r = btn.getBoundingClientRect();
                const x = r.left + r.width / 2, y = r.top + r.height / 2;
                const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
                document.documentElement.classList.add("theme-vt");
                const vt = document.startViewTransition(apply);
                vt.ready.then(() => {
                    document.documentElement.animate(
                        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
                        { duration: 900, easing: "cubic-bezier(.65,0,.25,1)", pseudoElement: "::view-transition-new(root)" }
                    );
                }).catch(() => {});
                vt.finished.finally(() => document.documentElement.classList.remove("theme-vt"));
            } else {
                document.documentElement.classList.add("theme-fade");
                apply();
                setTimeout(() => document.documentElement.classList.remove("theme-fade"), 500);
            }
        });
        document.body.appendChild(btn);
    }

    document.addEventListener("DOMContentLoaded", () => {
        startReveal();
        startRipple();
        startProgress();
    });

    global.CORO = Object.assign(global.CORO || {}, {
        fx: { burst, bump, reduce },
        theme
    });

})(window);

/* ==================================================
   ANIMACIONES ELEGANTES: scroll, foco de luz, transiciones
================================================== */
(function () {
    "use strict";
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ondas al pulsar botones */
    if (!reduce) {
        document.addEventListener("pointerdown", function (e) {
            var b = e.target.closest && e.target.closest("button, .btn, .nav-item, .publish-button, .explore-btn, .primary-btn");
            if (!b || b.disabled) { return; }
            var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
            var s = document.createElement("span");
            s.className = "coro-ripple";
            s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
            if (getComputedStyle(b).position === "static") { b.style.position = "relative"; }
            b.classList.add("ripple-host");
            b.appendChild(s);
            setTimeout(function () { s.remove(); }, 900);
        }, { passive: true });
    }

    function ready() {
        if (reduce) { return; }

        /* numerar el menú para el escalonado */
        document.querySelectorAll(".sidebar .nav-item").forEach(function (n, i) { n.style.setProperty("--i", i); });

        /* barra de progreso */
        var bar = document.createElement("div");
        bar.className = "scroll-progress";
        bar.setAttribute("aria-hidden", "true");
        document.body.appendChild(bar);
        var ticking = false;
        function prog() {
            var h = document.documentElement.scrollHeight - innerHeight;
            bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")";
            ticking = false;
        }
        addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(prog); } }, { passive: true });

        /* aparición escalonada al hacer scroll */
        var SEL = ".post, .post-card, .community-card, .news-card, .article-card, .explore-card, .feature-card, .card, .stat-card, .thought-item, .category-card, .trend-item";
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add("rv-in"); io.unobserve(en.target); }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
        function watch(root) {
            var list = (root.matches && root.matches(SEL) ? [root] : []).concat([].slice.call(root.querySelectorAll ? root.querySelectorAll(SEL) : []));
            list.forEach(function (n) {
                if (n.dataset.rv) { return; }
                n.dataset.rv = "1";
                var r = n.getBoundingClientRect();
                if (r.top > innerHeight * 1.5 || r.top < -50 || true) {
                    var sibs = n.parentElement ? [].indexOf.call(n.parentElement.children, n) : 0;
                    n.style.setProperty("--d", Math.min(sibs, 8));
                    n.classList.add("rv");
                    io.observe(n);
                }
            });
        }
        watch(document.body);
        new MutationObserver(function (muts) {
            muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { watch(n); } }); });
        }).observe(document.body, { childList: true, subtree: true });

        /* foco de luz que sigue al cursor en tarjetas */
        document.addEventListener("pointermove", function (e) {
            var c = e.target.closest && e.target.closest(SEL);
            if (!c) { return; }
            var r = c.getBoundingClientRect();
            c.style.setProperty("--mx", (e.clientX - r.left) + "px");
            c.style.setProperty("--my", (e.clientY - r.top) + "px");
        }, { passive: true });

        /* salida suave al cambiar de página */
        document.addEventListener("click", function (e) {
            var a = e.target.closest && e.target.closest("a[href]");
            if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") { return; }
            var href = a.getAttribute("href");
            if (!href || href.charAt(0) === "#" || /^(https?:|mailto:|tel:|javascript:)/i.test(href)) { return; }
            e.preventDefault();
            document.body.classList.add("page-leave");
            setTimeout(function () { location.href = a.href; }, 260);
        });
        addEventListener("pageshow", function () { document.body.classList.remove("page-leave"); });

        /* ---- MENÚ DE 3 LÍNEAS (celular): un solo control para todas las páginas ----
           Cada página usaba un nombre de clase distinto (open / active) y en varias no abría.
           Aquí se captura el toque, se abre/cierra con ambas clases y se cierra al tocar fuera,
           al elegir una sección, con Escape o al ensanchar la pantalla. */
        var side = document.getElementById("sidebar");
        var burger = document.getElementById("mobileMenu");
        if (side && burger) {
            var setMenu = function (on) {
                side.classList.toggle("open", on);
                side.classList.toggle("active", on);
                burger.classList.toggle("active", on);
                burger.setAttribute("aria-expanded", on ? "true" : "false");
                document.body.classList.toggle("menu-open", on);
            };
            var isOpen = function () { return side.classList.contains("open"); };
            var narrow = function () { return window.innerWidth <= 900; };

            burger.setAttribute("aria-controls", "sidebar");
            burger.setAttribute("aria-expanded", "false");

            document.addEventListener("click", function (e) {
                if (e.target.closest && e.target.closest("#mobileMenu")) {
                    e.stopPropagation();           /* evita que el código de cada página lo vuelva a alternar */
                    e.preventDefault();
                    setMenu(!isOpen());
                    return;
                }
                if (!isOpen() || !narrow()) { return; }
                if (e.target.closest && e.target.closest("#sidebar .nav-item")) { setMenu(false); return; }
                if (!(e.target.closest && e.target.closest("#sidebar"))) { setMenu(false); }
            }, true);

            document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) { setMenu(false); } });
            addEventListener("resize", function () { if (!narrow() && isOpen()) { setMenu(false); } });
        }
    }
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", ready); } else { ready(); }
})();
