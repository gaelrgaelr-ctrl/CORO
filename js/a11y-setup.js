/* CORO — Asistente de accesibilidad: tamaño del texto, tamaño de botones, test de colores y lector.
   Se descarga solo cuando hace falta (primera vez o desde ♿ / Configuración). */
(function (global) {
    "use strict";
    const A = global.CORO && global.CORO.a11y;
    if (!A || (global.CORO && global.CORO.a11ySetup)) { return; }

    const SIZES = [100, 115, 130, 150, 175, 200];
    const S = () => A.settings();
    const set = (p) => A.set(p);
    const asked = () => { try { localStorage.setItem("coro_a11y_asked", "1"); } catch (e) { /* ok */ } };
    const $ = (root, sel) => root.querySelector(sel);

    /* ---------- ventana base ---------- */
    function dialog(html, opts) {
        opts = opts || {};
        const back = document.createElement("div");
        back.className = "a11y-wiz";
        back.innerHTML = `<div class="a11y-wiz-card" role="dialog" aria-modal="true" aria-labelledby="wizT">${html}</div>`;
        document.body.appendChild(back);
        const card = back.firstElementChild, prev = document.activeElement;
        const close = () => { back.remove(); document.body.classList.remove("a11y-wiz-open"); if (prev && prev.focus && !opts.noRefocus) { try { prev.focus(); } catch (e) { /* ok */ } } };
        document.body.classList.add("a11y-wiz-open");
        back.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !opts.noEsc) { close(); }
            if (e.key === "Tab") {                                       /* el foco no sale de la ventana */
                const f = [...card.querySelectorAll("button,input,select,[tabindex]:not([tabindex='-1'])")].filter((x) => !x.disabled && x.offsetParent !== null);
                if (!f.length) { return; }
                const first = f[0], last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });
        const t = card.querySelector("h2"); if (t) { t.id = "wizT"; t.setAttribute("tabindex", "-1"); setTimeout(() => t.focus(), 30); }
        return { back, card, close };
    }
    const speakIf = (txt) => { try { if (S().touch || S().voiceHints) { A.speak(txt); } } catch (e) { /* ok */ } };

    /* =========================================================
       PRIMERA VEZ: invitación corta
    ========================================================= */
    function offer() {
        if (document.querySelector(".a11y-wiz")) { return; }
        const d = dialog(`
            <h2>¿Quieres ajustar CORO para que se vea y se escuche mejor?</h2>
            <p class="wiz-p">Te tomará 1 minuto. Puedes cambiar el tamaño de la letra y de los botones, hacer un test de colores y pedir que CORO te lea en voz alta.</p>
            <p class="wiz-hint">Lo podrás cambiar cuando quieras en <b>Configuración → Accesibilidad</b>.</p>
            <div class="wiz-actions col">
                <button type="button" class="wiz-btn primary" data-go>Sí, ajustar ahora</button>
                <button type="button" class="wiz-btn" data-no>Ahora no, así está bien</button>
            </div>`, { noRefocus: true });
        $(d.card, "[data-go]").addEventListener("click", () => { d.close(); asked(); wizard(); });
        $(d.card, "[data-no]").addEventListener("click", () => { asked(); d.close(); try { global.CORO.toast && global.CORO.toast("Sin problema", "Cuando quieras: botón ♿ o Configuración → Accesibilidad."); } catch (e) { /* ok */ } });
    }

    /* =========================================================
       ASISTENTE (5 pasos)
    ========================================================= */
    function wizard(startAt) {
        document.querySelectorAll(".a11y-wiz").forEach((x) => x.remove());
        const total = 5; let step = startAt || 1;
        const d = dialog(`<div class="wiz-top"><span class="wiz-count" aria-live="polite"></span><button type="button" class="wiz-x" aria-label="Cerrar asistente">×</button></div><div class="wiz-body"></div>`, { noEsc: false });
        const body = $(d.card, ".wiz-body"), count = $(d.card, ".wiz-count");
        $(d.card, ".wiz-x").addEventListener("click", () => { asked(); d.close(); });
        d.back.addEventListener("keydown", (e) => { if (e.key === "Escape") { asked(); } });
        const nav = (back, next, nextLabel) => `<div class="wiz-actions">${back ? `<button type="button" class="wiz-btn" data-back>← Atrás</button>` : ""}<button type="button" class="wiz-btn primary" data-next>${nextLabel || "Siguiente →"}</button></div>`;
        const go = (n) => { step = Math.max(1, Math.min(total, n)); draw(); };

        function draw() {
            count.textContent = "Paso " + step + " de " + total;
            const s = S();
            if (step === 1) {
                body.innerHTML = `<h2>Tamaño del texto</h2>
                    <p class="wiz-p">¿Se lee bien esto? Toca <b>A+</b> hasta que quede cómodo.</p>
                    <div class="wiz-sample"><b>Hola 👋</b> Así se verá el texto en CORO. Puedes hacerlo más grande o más pequeño.</div>
                    <div class="wiz-row"><button type="button" class="wiz-btn" id="wMinus" aria-label="Hacer el texto más pequeño">A−</button><output class="wiz-out" aria-live="polite">${s.size}%</output><button type="button" class="wiz-btn primary" id="wPlus" aria-label="Hacer el texto más grande">A+</button></div>
                    ${nav(false)}`;
                const out = $(body, ".wiz-out"), up = (n) => { set({ size: n }); out.textContent = n + "%"; $(body, "#wMinus").disabled = n <= SIZES[0]; $(body, "#wPlus").disabled = n >= SIZES[SIZES.length - 1]; };
                up(s.size);
                $(body, "#wPlus").addEventListener("click", () => { const i = Math.max(0, SIZES.indexOf(S().size)); up(SIZES[Math.min(SIZES.length - 1, i + 1)]); });
                $(body, "#wMinus").addEventListener("click", () => { const i = Math.max(0, SIZES.indexOf(S().size)); up(SIZES[Math.max(0, i - 1)]); });
            } else if (step === 2) {
                body.innerHTML = `<h2>Tamaño de los botones</h2>
                    <p class="wiz-p">Elige el tamaño con el que te sea más fácil tocar.</p>
                    <div class="wiz-choices" role="radiogroup" aria-label="Tamaño de los botones">
                        <button type="button" role="radio" class="wiz-choice" data-big="0" aria-checked="${!s.big}"><span class="demo-btn">Botón normal</span><small>Normal</small></button>
                        <button type="button" role="radio" class="wiz-choice" data-big="1" aria-checked="${!!s.big}"><span class="demo-btn big">Botón grande</span><small>Extra grandes y más separados</small></button>
                    </div>
                    ${nav(true)}`;
                body.querySelectorAll("[data-big]").forEach((b) => b.addEventListener("click", () => { set({ big: b.dataset.big === "1" }); draw(); }));
            } else if (step === 3) {
                const cb = s.cb ? { prot: "ayuda para el rojo", deut: "ayuda para el verde", trit: "ayuda para el azul" }[s.cb] : "ninguna";
                body.innerHTML = `<h2>Colores</h2>
                    <p class="wiz-p">Un test corto con puntos de colores te ayuda a ver si te conviene una ayuda para distinguir rojos, verdes o azules.</p>
                    <p class="wiz-hint">No es un diagnóstico médico. Si crees que tienes daltonismo, consulta a un o una especialista en visión.</p>
                    <p class="wiz-p">Ayuda de color ahora: <b>${cb}</b></p>
                    <div class="wiz-actions col"><button type="button" class="wiz-btn primary" data-test>🎨 Hacer el test de colores</button></div>
                    ${nav(true, true, "Saltar →")}`;
                $(body, "[data-test]").addEventListener("click", () => { d.back.style.display = "none"; colorTest({ onDone: () => { d.back.style.display = ""; draw(); }, inWizard: true }); });
            } else if (step === 4) {
                body.innerHTML = `<h2>Que CORO te lea en voz alta</h2>
                    <p class="wiz-p">Útil si ves poco o te cansa leer. CORO puede leerte cada página y los botones.</p>
                    <div class="wiz-actions col"><button type="button" class="wiz-btn primary" data-say>🔊 Probar la voz</button></div>
                    <label class="wiz-sw"><input type="checkbox" id="wTouch" ${s.touch ? "checked" : ""}><span>Modo toque: un toque escucha, otro toque abre</span></label>
                    <label class="wiz-sw"><input type="checkbox" id="wFab" ${s.fab !== false ? "checked" : ""}><span>Mostrar el botón ♿ en la pantalla (ahí está «Leer esta página»)</span></label>
                    <p class="wiz-hint">En cualquier página: botón ♿ → «Leer esta página».</p>
                    ${nav(true)}`;
                $(body, "[data-say]").addEventListener("click", () => A.speak("Hola. Así es la voz de CORO. Puedo leerte las páginas, los botones y los mensajes."));
                $(body, "#wTouch").addEventListener("change", (e) => set({ touch: e.target.checked }));
                $(body, "#wFab").addEventListener("change", (e) => set({ fab: e.target.checked }));
            } else {
                const x = S(), cbn = { prot: "ayuda para el rojo", deut: "ayuda para el verde", trit: "ayuda para el azul" }[x.cb] || "ninguna";
                body.innerHTML = `<h2>¡Listo! 🎉</h2>
                    <ul class="wiz-sum"><li>Texto: <b>${x.size}%</b></li><li>Botones: <b>${x.big ? "extra grandes" : "normales"}</b></li><li>Ayuda de color: <b>${cbn}</b></li><li>Modo toque: <b>${x.touch ? "activado" : "apagado"}</b></li></ul>
                    <p class="wiz-p">Puedes cambiar todo cuando quieras en <b>Configuración → Accesibilidad</b>.</p>
                    ${nav(true, true, "Terminar ✓")}`;
            }
            const b = $(body, "[data-back]"); if (b) { b.addEventListener("click", () => go(step - 1)); }
            const n = $(body, "[data-next]"); if (n) { n.addEventListener("click", () => { if (step >= total) { asked(); d.close(); CORO.toast && CORO.toast("Ajustes guardados", "Puedes cambiarlos en Configuración → Accesibilidad."); } else { go(step + 1); } }); }
            const h = $(body, "h2"); if (h) { h.id = "wizT"; h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
        }
        draw();
    }

    /* =========================================================
       TEST DE COLORES (placas de puntos propias, no las oficiales)
       Los colores se eligieron con una simulación de daltonismo para que las
       parejas de tonos se confundan; no sustituye una revisión con especialistas.
    ========================================================= */
    function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const PLATES = [
        { n: "12", fig: ["#1f4fa8", "#2a5db0", "#3b6cc0"], gnd: ["#e6a84a", "#f0b95c", "#d99a3c"], kind: "control", seed: 11 },
        { n: "8",  fig: ["#39b50c", "#43c01a", "#2fa80a"], gnd: ["#a6a31d", "#b5b229", "#9a9718"], kind: "rg", seed: 22 },
        { n: "29", fig: ["#bac02d", "#c6cc3a", "#acb226"], gnd: ["#1ed219", "#27dd22", "#17c412"], kind: "rg", seed: 33 },
        { n: "5",  fig: ["#ea1e51", "#f03060", "#dc1648"], gnd: ["#2e9c44", "#38a84e", "#269038"], kind: "rg", seed: 44 },
        { n: "6",  fig: ["#c2014f", "#cc1259", "#b6004a"], gnd: ["#c83d13", "#d24a1e", "#bc340d"], kind: "by", seed: 55 }
    ];
    function drawPlate(cv, p) {
        const size = cv.width, r = rng(p.seed), ctx = cv.getContext("2d");
        const m = document.createElement("canvas"); m.width = m.height = size; const mc = m.getContext("2d");
        mc.fillStyle = "#000"; mc.fillRect(0, 0, size, size); mc.fillStyle = "#fff";
        mc.font = "900 " + Math.round(size * (p.n.length > 1 ? 0.56 : 0.74)) + "px Arial Black, Arial, Helvetica, sans-serif";
        mc.textAlign = "center"; mc.textBaseline = "middle"; mc.fillText(p.n, size / 2, size / 2 + size * 0.04);
        const md = mc.getImageData(0, 0, size, size).data, R = size / 2 - 3, dots = [];
        ctx.clearRect(0, 0, size, size); ctx.fillStyle = "#f3efe6"; ctx.beginPath(); ctx.arc(size / 2, size / 2, R + 2, 0, 7); ctx.fill();
        for (let k = 0; k < 9000 && dots.length < 1300; k++) {
            const a = r() * 6.2832, d = Math.sqrt(r()) * R, x = size / 2 + Math.cos(a) * d, y = size / 2 + Math.sin(a) * d, rad = 3 + r() * 6.5;
            if (d + rad > R) { continue; }
            let ok = true; for (let i = 0; i < dots.length; i++) { const q = dots[i], dx = q[0] - x, dy = q[1] - y, mr = q[2] + rad + 0.8; if (dx * dx + dy * dy < mr * mr) { ok = false; break; } }
            if (ok) { dots.push([x, y, rad]); }
        }
        dots.forEach(([x, y, rad]) => {
            const inside = md[((Math.round(y) * size) + Math.round(x)) * 4] > 128;
            const pal = inside ? p.fig : p.gnd, c = hex(pal[Math.floor(r() * pal.length)]), f = 0.82 + r() * 0.3;
            ctx.fillStyle = "rgb(" + c.map((v) => Math.max(0, Math.min(255, Math.round(v * f)))).join(",") + ")";
            ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
        });
    }
    function options(correct, seed) {
        const r = rng(seed + 7), pool = ["3", "5", "6", "8", "9", "12", "15", "21", "29", "42", "45", "57", "74", "96"].filter((v) => v !== correct);
        const out = [correct]; while (out.length < 4) { const v = pool.splice(Math.floor(r() * pool.length), 1)[0]; out.push(v); }
        return out.sort(() => r() - 0.5);
    }

    function colorTest(opts) {
        opts = opts || {};
        /* durante el test se quita la ayuda de color puesta, para que los círculos se vean tal cual */
        const prevCb = S().cb || ""; let chosen = false; if (prevCb) { set({ cb: "" }); }
        const d = dialog(`<div class="wiz-top"><span class="wiz-count"></span><button type="button" class="wiz-x" aria-label="Cerrar test">×</button></div><div class="wiz-body"></div>`);
        const body = $(d.card, ".wiz-body"), count = $(d.card, ".wiz-count");
        const finish = () => { if (!chosen && prevCb) { set({ cb: prevCb }); } d.close(); if (opts.onDone) { opts.onDone(); } };
        $(d.card, ".wiz-x").addEventListener("click", finish);
        let i = -1; const res = [];

        function intro() {
            count.textContent = "Test de colores";
            body.innerHTML = `<h2>Test de colores</h2>
                <p class="wiz-p">Verás ${PLATES.length} círculos de puntos con un número escondido. Elige el número que veas. Si no ves ninguno, toca «No veo número».</p>
                <p class="wiz-hint">Es solo una guía, no un diagnóstico médico. Sube el brillo de la pantalla y no uses modo oscuro ni ahorro de batería.</p>
                <div class="wiz-actions col"><button type="button" class="wiz-btn primary" data-start>Empezar</button><button type="button" class="wiz-btn" data-skip>Ahora no</button></div>`;
            $(body, "[data-start]").addEventListener("click", () => { i = 0; plate(); });
            $(body, "[data-skip]").addEventListener("click", finish);
            const h = $(body, "h2"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
        }
        function plate() {
            const p = PLATES[i]; count.textContent = "Círculo " + (i + 1) + " de " + PLATES.length;
            const opts4 = options(p.n, p.seed);
            body.innerHTML = `<h2>¿Qué número ves?</h2>
                <div class="plate-wrap"><canvas class="plate" width="300" height="300" role="img" aria-label="Círculo de puntos de colores con un número escondido. Elige abajo el número que ves."></canvas></div>
                <div class="wiz-choices num" role="group" aria-label="Opciones de número">${opts4.map((v) => `<button type="button" class="wiz-btn" data-v="${v}">${v}</button>`).join("")}<button type="button" class="wiz-btn ghost" data-v="none">No veo número</button></div>`;
            drawPlate($(body, "canvas"), p);
            body.querySelectorAll("[data-v]").forEach((b) => b.addEventListener("click", () => { res.push({ p, ok: b.dataset.v === p.n }); i++; if (i < PLATES.length) { plate(); } else { result(); } }));
            const h = $(body, "h2"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
        }
        function result() {
            count.textContent = "Resultado";
            const rg = res.filter((x) => x.p.kind === "rg" && !x.ok).length, by = res.filter((x) => x.p.kind === "by" && !x.ok).length, ctl = res.find((x) => x.p.kind === "control");
            let msg, recs = [];
            if (ctl && !ctl.ok) { msg = "No pudiste ver el primer círculo, que casi todas las personas ven. Puede ser la pantalla, el brillo o la vista. Prueba de nuevo con más brillo, o usa las otras ayudas (letra grande, alto contraste y lector)."; }
            else if (rg >= 2) { msg = "Tuviste dificultad con los círculos de rojos y verdes. Una ayuda de color puede servirte."; recs = ["deut", "prot"]; }
            else if (rg === 1 || by) { msg = (by ? "Tuviste dificultad con un círculo de tonos azules y rojizos. " : "Fallaste en uno de los círculos de rojos y verdes. ") + "Prueba si alguna ayuda de color te hace ver más claro."; recs = by ? ["trit", "deut"] : ["deut", "prot"]; }
            else { msg = "¡Viste todos los números! No notamos dificultades con estos colores. Si quieres, aun así puedes probar las ayudas."; recs = ["deut", "prot", "trit"]; }
            const failed = (res.find((x) => !x.ok && x.p.kind !== "control") || { p: PLATES[1] }).p;
            const names = { "": "Sin ayuda", prot: "Ayuda para el rojo", deut: "Ayuda para el verde", trit: "Ayuda para el azul" };
            const order = ["", ...(recs.length ? recs : ["deut", "prot", "trit"]), ...["deut", "prot", "trit"].filter((k) => !recs.includes(k))];
            const uniq = order.filter((k, n) => order.indexOf(k) === n).slice(0, 4);
            body.innerHTML = `<h2>Resultado</h2>
                <p class="wiz-p">${msg}</p>
                <p class="wiz-hint">Es una guía, no un diagnóstico. Para saberlo con certeza, consulta a una persona especialista en visión.</p>
                <p class="wiz-p"><b>Mira este círculo con cada ayuda y elige con la que se vea más claro el número ${failed.n}:</b></p>
                <div class="wiz-choices cb" role="radiogroup" aria-label="Ayuda de color">${uniq.map((k) => `<button type="button" role="radio" class="wiz-choice" data-cb="${k}" aria-checked="${(S().cb || "") === k}"><span class="pw"><canvas width="300" height="300" aria-hidden="true"></canvas></span><small>${names[k]}</small></button>`).join("")}</div>
                <div class="wiz-actions"><button type="button" class="wiz-btn primary" data-done>Listo</button></div>`;
            body.querySelectorAll("[data-cb]").forEach((b) => {
                const cv = $(b, "canvas"); drawPlate(cv, failed); const k = b.dataset.cb;
                if (k) { cv.style.filter = "url(#a11yCb-" + k + ")"; }
                if (k === (S().cb || "")) { b.setAttribute("aria-checked", "true"); } else { b.setAttribute("aria-checked", "false"); }
                b.addEventListener("click", () => { chosen = true; set({ cb: k }); body.querySelectorAll("[data-cb]").forEach((x) => x.setAttribute("aria-checked", x === b ? "true" : "false")); });
            });
            ensureFilters();
            $(body, "[data-done]").addEventListener("click", () => { finish(); CORO.toast && CORO.toast("Ayuda de color guardada", "Cámbiala cuando quieras en Configuración → Accesibilidad."); });
            const h = $(body, "h2"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
        }
        intro();
    }
    function ensureFilters() { if (A.ensureCb) { A.ensureCb(); } }

    global.CORO = Object.assign(global.CORO || {}, { a11ySetup: { offer, wizard, colorTest } });
})(window);
