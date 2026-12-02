/* ==================================================
   CORO — ACCESIBILIDAD
   · Texto más grande, alto contraste, espaciado, sin animaciones
   · Lector en voz alta propio (como una versión sencilla de TalkBack):
       - "Leer esta página" de corriente
       - "Modo toque": un toque lee el elemento, otro toque lo activa
       - Botones grandes Anterior / Siguiente / Activar
   · Etiquetas ARIA para que TalkBack / VoiceOver funcionen mejor
   Se carga en TODAS las páginas (incluida la de inicio de sesión).
================================================== */
(function (global) {
    "use strict";

    const KEY = "coro_a11y";
    const DEFAULTS = { size: 100, contrast: false, spacing: false, links: false, motion: false, touch: false, rate: 1, font: false, easy: false, ruler: false, big: false };
    const SIZES = [100, 115, 130, 150, 175, 200];
    let S = Object.assign({}, DEFAULTS);

    try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin almacenamiento */ }
    try { if (!localStorage.getItem(KEY) && global.matchMedia("(prefers-reduced-motion: reduce)").matches) { S.motion = true; } } catch (e) { /* ok */ }

    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ok */ } }

    /* ---------- aplicar ajustes (antes de pintar) ----------
       En el celular el tamaño se logra con la escala de la ventana (como acercar la pantalla):
       la página se acomoda sola y todo se agranda parejo. En computadora se usa "zoom". */
    const touchDevice = () => {
        try { return global.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) <= 900; } catch (e) { return false; }
    };
    function setViewport() {
        let m = document.querySelector('meta[name="viewport"]');
        if (!m) { if (!document.head) { return; } m = document.createElement("meta"); m.name = "viewport"; document.head.appendChild(m); }
        const dw = Math.min(screen.width, screen.height);   // ancho real del teléfono en píxeles CSS
        m.setAttribute("content", S.size === 100 ? "width=device-width, initial-scale=1.0, viewport-fit=cover" : "width=" + Math.round(dw / (S.size / 100)) + ", viewport-fit=cover");
    }
    function apply() {
        const root = document.documentElement;
        if (touchDevice()) {
            root.style.zoom = "";
            if (S.size !== 100 || document.querySelector('meta[name="viewport"][data-a11y]')) {
                setViewport();
                const m = document.querySelector('meta[name="viewport"]'); if (m) { m.setAttribute("data-a11y", "1"); }
            }
            root.style.removeProperty("--az");
        } else {
            root.style.zoom = S.size === 100 ? "" : String(S.size / 100);
            root.style.setProperty("--az", String(S.size / 100));
        }
        root.toggleAttribute("data-a11y-contrast", !!S.contrast);
        root.toggleAttribute("data-a11y-spacing", !!S.spacing);
        root.toggleAttribute("data-a11y-links", !!S.links);
        root.toggleAttribute("data-a11y-motion", !!S.motion);
        root.toggleAttribute("data-a11y-touch", !!S.touch);
        root.toggleAttribute("data-a11y-font", !!S.font);
        root.toggleAttribute("data-a11y-easy", !!S.easy);
        root.toggleAttribute("data-a11y-big", !!S.big);
        syncRuler();
    }
    /* regla de lectura: una franja que sigue al dedo o al mouse y oscurece el resto */
    let ruler = null, rulerY = -200;
    function moveRuler(y) { rulerY = y; if (ruler) { ruler.style.transform = "translateY(" + Math.round(y - 28) + "px)"; } }
    function syncRuler() {
        if (!document.body) { return; }
        if (S.ruler && !ruler) {
            ruler = document.createElement("div"); ruler.id = "a11yRulerBand"; ruler.setAttribute("aria-hidden", "true");
            document.body.appendChild(ruler); moveRuler(Math.round(innerHeight / 2));
        } else if (!S.ruler && ruler) { ruler.remove(); ruler = null; }
    }
    ["pointermove", "touchmove", "touchstart"].forEach((t) => document.addEventListener(t, (e) => {
        if (!S.ruler) { return; }
        const p = (e.touches && e.touches[0]) || e; if (p && typeof p.clientY === "number") { moveRuler(p.clientY); }
    }, { passive: true }));
    document.addEventListener("DOMContentLoaded", () => { syncRuler(); if (touchDevice() && S.size !== 100) { setViewport(); } });
    apply();

    /* =========================================================
       VOZ
    ========================================================= */
    const synth = global.speechSynthesis;
    let voices = [];
    function loadVoices() { try { voices = synth ? synth.getVoices() : []; } catch (e) { voices = []; } }
    if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

    const LOCALE = { es: "es-MX", en: "en-US", pt: "pt-BR", fr: "fr-FR", de: "de-DE", it: "it-IT", ja: "ja-JP", zh: "zh-CN", ko: "ko-KR", ar: "ar-SA", ru: "ru-RU" };

    function pickVoice() {
        const code = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
        const want = LOCALE[code] || code;
        return voices.find((v) => v.lang === want) ||
               voices.find((v) => v.lang.toLowerCase().startsWith(code)) ||
               voices.find((v) => v.lang.toLowerCase().startsWith("es")) || null;
    }

    function chunks(text) {
        const out = []; let cur = "";
        String(text).replace(/\s+/g, " ").trim().split(/(?<=[.!?…:;])\s+/).forEach((s) => {
            if ((cur + " " + s).length > 220 && cur) { out.push(cur); cur = s; } else { cur = cur ? cur + " " + s : s; }
        });
        if (cur) { out.push(cur); }
        return out;
    }

    let speakToken = 0;
    function stopSpeaking() { speakToken++; try { synth && synth.cancel(); } catch (e) { /* ok */ } }

    /* habla un texto; devuelve una promesa que termina al acabar (o al cancelar) */
    function speak(text) {
        return new Promise((resolve) => {
            if (!synth || !text) { resolve(); return; }
            stopSpeakingOnly();
            const token = ++speakToken;
            const parts = chunks(text);
            let i = 0;
            const next = () => {
                if (token !== speakToken || i >= parts.length) { resolve(); return; }
                const u = new SpeechSynthesisUtterance(parts[i++]);
                const v = pickVoice();
                if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = LOCALE[(document.documentElement.lang || "es").slice(0, 2)] || "es-MX"; }
                u.rate = S.rate;
                u.onend = next; u.onerror = next;
                try { synth.speak(u); } catch (e) { resolve(); }
            };
            next();
        });
    }
    function stopSpeakingOnly() { try { synth && synth.cancel(); } catch (e) { /* ok */ } }

    /* =========================================================
       ELEMENTOS LEGIBLES
    ========================================================= */
    const READ_SEL = "h1,h2,h3,h4,p,li,button,a[href],input,textarea,select,summary,label,img[alt],[role=button],[role=tab],[role=link]";

    function visible(el) {
        if (!el.isConnected || el.hidden || el.closest("[hidden],[aria-hidden=true],#a11yPanel,#a11yReaderBar,#a11yFab,.a11y-skip")) { return false; }
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) { return false; }
        const cs = getComputedStyle(el);
        return cs.visibility !== "hidden" && cs.display !== "none";
    }

    function nameOf(el) {
        const lab = el.getAttribute("aria-label");
        if (lab) { return lab.trim(); }
        if (el.matches("input,textarea,select")) {
            let t = "";
            if (el.id) { const l = document.querySelector('label[for="' + el.id + '"]'); if (l) { t = l.textContent; } }
            if (!t && el.closest("label")) { t = el.closest("label").textContent; }
            return (t || el.placeholder || el.title || el.name || "").replace(/\s+/g, " ").trim();
        }
        if (el.tagName === "IMG") { return (el.alt || "").trim(); }
        const t = (el.textContent || "").replace(/\s+/g, " ").trim();
        return t || (el.title || "").trim();
    }

    function describe(el) {
        const n = nameOf(el);
        const tag = el.tagName;
        if (/^H[1-4]$/.test(tag)) { return "Título. " + n; }
        if (tag === "BUTTON" || el.getAttribute("role") === "button") { return "Botón. " + (n || "sin nombre"); }
        if (tag === "A" || el.getAttribute("role") === "link") { return "Enlace. " + (n || "sin nombre"); }
        if (tag === "INPUT") {
            const ty = (el.type || "text").toLowerCase();
            if (ty === "checkbox") { return "Casilla. " + n + (el.checked ? ". Marcada." : ". Sin marcar."); }
            if (ty === "radio") { return "Opción. " + n + (el.checked ? ". Seleccionada." : ""); }
            if (ty === "submit" || ty === "button") { return "Botón. " + (el.value || n); }
            return "Campo de texto. " + n + (el.value && ty !== "password" ? ". Contiene: " + el.value : ty === "password" ? ". Contraseña." : ". Vacío.");
        }
        if (tag === "TEXTAREA") { return "Campo de texto. " + n + (el.value ? ". Contiene: " + el.value : ". Vacío."); }
        if (tag === "SELECT") { return "Lista. " + n + ". Seleccionado: " + (el.selectedOptions[0] ? el.selectedOptions[0].textContent.trim() : ""); }
        if (tag === "IMG") { return "Imagen. " + n; }
        return n;
    }

    function collect() {
        const root = document.querySelector("main") || document.body;
        const all = [];
        const sidebar = document.querySelector(".sidebar");
        const roots = sidebar ? [root, sidebar] : [root];
        roots.forEach((r) => r.querySelectorAll(READ_SEL).forEach((el) => all.push(el)));
        const keep = [];
        all.forEach((el) => {
            if (!visible(el)) { return; }
            if (!nameOf(el)) { return; }
            /* evita duplicados: un elemento dentro de otro ya incluido (p dentro de a/button, texto de li con hijos) */
            if (keep.some((k) => k !== el && k.contains(el) && k.matches("a,button,[role=button],[role=link],label,summary"))) { return; }
            if (el.matches("li") && el.querySelector(READ_SEL)) { return; }
            if (el.matches("label") && el.querySelector("input,textarea,select")) { return; }
            keep.push(el);
        });
        return keep;
    }

    /* =========================================================
       LECTOR
    ========================================================= */
    let list = [], pos = -1, reading = false, lastEl = null, lastAt = 0;

    function mark(el) {
        document.querySelectorAll(".a11y-focus").forEach((x) => x.classList.remove("a11y-focus"));
        if (el) { el.classList.add("a11y-focus"); try { el.scrollIntoView({ block: "center", behavior: S.motion ? "auto" : "smooth" }); } catch (e) { /* ok */ } }
    }

    function refresh() { list = collect(); }

    function goTo(i, opts) {
        refresh();
        if (!list.length) { return Promise.resolve(); }
        pos = Math.max(0, Math.min(list.length - 1, i));
        const el = list[pos]; lastEl = el; lastAt = Date.now();
        mark(el);
        updateBar();
        const interactive = el.matches("a,button,input,textarea,select,[role=button],summary");
        return speak(describe(el) + (interactive && !(opts && opts.quiet) ? ". Toca Activar para abrirlo." : ""));
    }

    async function readAll(fromHere) {
        stopReading();
        reading = true; updateBar(); showBar(true);
        refresh();
        let i = fromHere && pos >= 0 ? pos : 0;
        const token = ++readToken;
        while (reading && token === readToken && i < list.length) {
            await goTo(i, { quiet: true });
            if (!reading || token !== readToken) { break; }
            i++;
        }
        if (token === readToken) { reading = false; updateBar(); }
    }
    let readToken = 0;
    function stopReading() { reading = false; readToken++; stopSpeaking(); }
    function pauseToggle() {
        if (!synth) { return; }
        if (synth.paused) { synth.resume(); } else if (synth.speaking) { synth.pause(); }
    }
    function next() { stopReading(); goTo(pos + 1); }
    function prev() { stopReading(); goTo(pos - 1); }
    function again() { stopReading(); goTo(pos < 0 ? 0 : pos); }
    function activate() {
        const el = lastEl || list[pos];
        if (!el) { return; }
        stopReading();
        if (el.matches("input,textarea,select")) { el.focus(); speak("Escribe ahora. Cuando termines, toca Siguiente."); return; }
        speak("Abriendo."); setTimeout(() => el.click(), 250);
    }

    /* modo toque: 1er toque = escuchar, 2º toque en lo mismo = activar */
    function onTap(ev) {
        if (!S.touch) { return; }
        const t = ev.target;
        if (!t || !t.closest) { return; }
        if (t.closest("#a11yPanel,#a11yReaderBar,#a11yFab,.a11y-skip")) { return; }
        let el = t.closest("a[href],button,input,textarea,select,summary,[role=button],[role=tab],[role=link],label");
        if (el && el.matches("label") && el.control) { el = el.control; }
        if (!el) { el = t.closest("h1,h2,h3,h4,p,li,img[alt]") || null; }
        if (!el || !nameOf(el)) { return; }
        const same = el === lastEl && Date.now() - lastAt < 10000;
        if (same) { lastAt = Date.now(); return; }               // segundo toque: deja pasar el clic normal
        ev.preventDefault(); ev.stopPropagation();
        refresh(); const i = list.indexOf(el); if (i >= 0) { pos = i; }
        lastEl = el; lastAt = Date.now(); stopReading(); mark(el); updateBar();
        const interactive = el.matches("a,button,input,textarea,select,summary,[role=button]");
        speak(describe(el) + (interactive ? ". Toca otra vez para abrirlo." : ""));
    }
    document.addEventListener("click", onTap, true);

    /* =========================================================
       INTERFAZ
    ========================================================= */
    let panel, fab, bar;

    function el(html) { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }

    function build() {
        if (document.getElementById("a11yFab")) { return; }

        const skip = document.createElement("a");
        skip.className = "a11y-skip"; skip.href = "#main"; skip.textContent = "Saltar al contenido";
        skip.addEventListener("click", (e) => {
            const m = document.querySelector("main") || document.getElementById("main");
            if (m) { e.preventDefault(); m.setAttribute("tabindex", "-1"); m.focus(); }
        });
        document.body.prepend(skip);

        fab = el(`<button type="button" id="a11yFab" aria-label="Accesibilidad: texto grande, lector en voz alta y más" aria-haspopup="dialog" aria-controls="a11yPanel"><span aria-hidden="true">♿</span><b>Accesibilidad</b></button>`);
        panel = el(`
<section id="a11yPanel" role="dialog" aria-modal="true" aria-labelledby="a11yTitle" hidden>
  <header><h2 id="a11yTitle">Accesibilidad</h2><button type="button" class="a11y-x" id="a11yClose" aria-label="Cerrar">×</button></header>
  <div class="a11y-body">
    <div class="a11y-group" role="group" aria-label="Tamaño del texto">
      <p class="a11y-h">Tamaño del texto</p>
      <div class="a11y-row">
        <button type="button" id="a11yMinus" aria-label="Hacer el texto más pequeño">A−</button>
        <output id="a11yPct" aria-live="polite">100%</output>
        <button type="button" id="a11yPlus" aria-label="Hacer el texto más grande">A+</button>
      </div>
    </div>
    <div class="a11y-group" role="group" aria-label="Lector en voz alta">
      <p class="a11y-h">Lector en voz alta <small>(para personas ciegas o con baja visión)</small></p>
      <div class="a11y-row wrap">
        <button type="button" class="a11y-big" id="a11yReadAll">▶ Leer esta página</button>
        <button type="button" id="a11yStop">⏹ Parar</button>
      </div>
      <label class="a11y-sw"><input type="checkbox" id="a11yTouch"><span>Modo toque: un toque escucha, otro toque abre</span></label>
      <label class="a11y-rate"><span>Velocidad de la voz</span><input type="range" id="a11yRate" min="0.6" max="1.6" step="0.1" value="1" aria-label="Velocidad de la voz"></label>
      <p class="a11y-hint" id="a11yVoiceHint"></p>
    </div>
    <div class="a11y-group" role="group" aria-label="Vista">
      <p class="a11y-h">Vista</p>
      <label class="a11y-sw"><input type="checkbox" id="a11yContrast"><span>Alto contraste</span></label>
      <label class="a11y-sw"><input type="checkbox" id="a11ySpacing"><span>Más espacio entre letras y líneas</span></label>
      <label class="a11y-sw"><input type="checkbox" id="a11yLinks"><span>Subrayar los enlaces</span></label>
      <label class="a11y-sw"><input type="checkbox" id="a11yMotion"><span>Quitar animaciones</span></label>
    </div>
    <div class="a11y-group" role="group" aria-label="Lectura más fácil">
      <p class="a11y-h">Lectura más fácil <small>(dislexia, TDAH, autismo, cansancio visual)</small></p>
      <label class="a11y-sw"><input type="checkbox" id="a11yFont"><span>Letra fácil de leer</span></label>
      <label class="a11y-sw"><input type="checkbox" id="a11yEasy"><span>Lectura sencilla: menos adornos y una sola columna</span></label>
      <label class="a11y-sw"><input type="checkbox" id="a11yRuler"><span>Regla de lectura: una franja sigue tu dedo o mouse</span></label>
    </div>
    <div class="a11y-group" role="group" aria-label="Manos y movimiento">
      <p class="a11y-h">Manos y movimiento <small>(temblor, poca precisión)</small></p>
      <label class="a11y-sw"><input type="checkbox" id="a11yBig"><span>Botones extra grandes y más separados</span></label>
    </div>
    <button type="button" class="a11y-reset" id="a11yReset">Restablecer todo</button>
    <p class="a11y-hint">Tu teléfono también tiene lectores propios: TalkBack (Android) o VoiceOver (iPhone). CORO está preparado para funcionar con ellos.</p>
  </div>
</section>`);
        bar = el(`
<div id="a11yReaderBar" role="toolbar" aria-label="Controles del lector" hidden>
  <button type="button" id="rbPrev" aria-label="Anterior">◀<span>Anterior</span></button>
  <button type="button" id="rbAgain" aria-label="Repetir">🔁<span>Repetir</span></button>
  <button type="button" id="rbGo" class="go" aria-label="Activar">👆<span>Abrir</span></button>
  <button type="button" id="rbNext" aria-label="Siguiente">▶<span>Siguiente</span></button>
  <button type="button" id="rbClose" aria-label="Cerrar lector">✕<span>Cerrar</span></button>
</div>`);
        document.body.append(fab, panel, bar);

        const $ = (id) => document.getElementById(id);
        const sync = () => {
            $("a11yPct").textContent = S.size + "%";
            $("a11yContrast").checked = S.contrast; $("a11ySpacing").checked = S.spacing;
            $("a11yLinks").checked = S.links; $("a11yMotion").checked = S.motion;
            $("a11yFont").checked = S.font; $("a11yEasy").checked = S.easy; $("a11yRuler").checked = S.ruler; $("a11yBig").checked = S.big;
            $("a11yTouch").checked = S.touch; $("a11yRate").value = S.rate;
            $("a11yMinus").disabled = S.size <= SIZES[0]; $("a11yPlus").disabled = S.size >= SIZES[SIZES.length - 1];
        };
        const change = (patch) => { Object.assign(S, patch); save(); apply(); sync(); };
        const open = () => { panel.hidden = false; fab.setAttribute("aria-expanded", "true"); sync(); $("a11yClose").focus(); };
        const close = () => { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); fab.focus(); };

        fab.addEventListener("click", open);
        $("a11yClose").addEventListener("click", close);
        panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); } });
        $("a11yPlus").addEventListener("click", () => { const i = SIZES.indexOf(S.size); change({ size: SIZES[Math.min(SIZES.length - 1, (i < 0 ? 0 : i) + 1)] }); });
        $("a11yMinus").addEventListener("click", () => { const i = SIZES.indexOf(S.size); change({ size: SIZES[Math.max(0, (i < 0 ? 0 : i) - 1)] }); });
        $("a11yContrast").addEventListener("change", (e) => change({ contrast: e.target.checked }));
        $("a11ySpacing").addEventListener("change", (e) => change({ spacing: e.target.checked }));
        $("a11yLinks").addEventListener("change", (e) => change({ links: e.target.checked }));
        $("a11yMotion").addEventListener("change", (e) => change({ motion: e.target.checked }));
        $("a11yFont").addEventListener("change", (e) => change({ font: e.target.checked }));
        $("a11yEasy").addEventListener("change", (e) => change({ easy: e.target.checked }));
        $("a11yRuler").addEventListener("change", (e) => change({ ruler: e.target.checked }));
        $("a11yBig").addEventListener("change", (e) => change({ big: e.target.checked }));
        $("a11yTouch").addEventListener("change", (e) => { change({ touch: e.target.checked }); showBar(e.target.checked); if (e.target.checked) { speak("Modo toque activado. Toca cualquier cosa para escucharla. Tócala otra vez para abrirla."); } });
        $("a11yRate").addEventListener("input", (e) => change({ rate: parseFloat(e.target.value) }));
        $("a11yReset").addEventListener("click", () => { stopReading(); Object.assign(S, DEFAULTS); save(); apply(); sync(); showBar(false); mark(null); });
        $("a11yReadAll").addEventListener("click", () => { close(); setTimeout(() => readAll(false), 200); });
        $("a11yStop").addEventListener("click", () => { stopReading(); updateBar(); });

        $("rbPrev").addEventListener("click", prev);
        $("rbNext").addEventListener("click", next);
        $("rbAgain").addEventListener("click", again);
        $("rbGo").addEventListener("click", activate);
        $("rbClose").addEventListener("click", () => { stopReading(); showBar(false); mark(null); if (S.touch) { change({ touch: false }); } });

        $("a11yVoiceHint").textContent = synth ? "" : "Este navegador no tiene voz integrada. Usa TalkBack o VoiceOver del teléfono.";
        if (S.touch) { showBar(true); }
        sync();
    }

    function showBar(on) { if (bar) { bar.hidden = !on; document.body.classList.toggle("a11y-bar-on", !!on); } }
    function updateBar() {
        const b = document.getElementById("rbAgain"); if (!b) { return; }
        b.querySelector("span").textContent = reading ? "Leyendo…" : "Repetir";
    }

    /* =========================================================
       ARIA AUTOMÁTICO (TalkBack / VoiceOver)
    ========================================================= */
    function fixAria() {
        const nav = document.querySelector("nav.navigation"); if (nav && !nav.getAttribute("aria-label")) { nav.setAttribute("aria-label", "Menú principal"); }
        const main = document.querySelector("main"); if (main) { if (!main.id) { main.id = "main"; } }
        const side = document.querySelector("aside.sidebar"); if (side && !side.getAttribute("aria-label")) { side.setAttribute("aria-label", "Barra lateral"); }
        const top = document.querySelector("header.topbar"); if (top && !top.getAttribute("role")) { top.setAttribute("role", "banner"); }
        document.querySelectorAll(".nav-icon,.logo-symbol,.hero-globe").forEach((n) => n.setAttribute("aria-hidden", "true"));
        document.querySelectorAll("button,a[href],[role=button]").forEach((b) => {
            if (b.getAttribute("aria-label") || b.getAttribute("aria-labelledby")) { return; }
            const txt = (b.textContent || "").replace(/\s+/g, " ").trim();
            if (!txt || /^[\p{Extended_Pictographic}\p{Emoji_Presentation}\s×✕✖+\-–—…⋯☰•]+$/u.test(txt)) {
                const n = b.title || b.getAttribute("data-label") || b.id || "";
                if (b.title) { b.setAttribute("aria-label", b.title); }
                else if (n && /[a-z]/i.test(n)) { b.setAttribute("aria-label", n.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ")); }
            }
        });
        document.querySelectorAll("input:not([type=hidden]),textarea,select").forEach((f) => {
            if (f.getAttribute("aria-label") || f.getAttribute("aria-labelledby")) { return; }
            if (f.id && document.querySelector('label[for="' + f.id + '"]')) { return; }
            if (f.closest("label")) { return; }
            const n = f.placeholder || f.title || f.name; if (n) { f.setAttribute("aria-label", n); }
        });
        document.querySelectorAll("img:not([alt])").forEach((i) => i.setAttribute("alt", ""));
        document.querySelectorAll(".coro-toast,.toast,#toast").forEach((t) => { t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); });
        /* encabezados en orden: un solo h1 y sin saltos (solo cambia lo que leen los lectores de pantalla) */
        const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible);
        let h1s = hs.filter((h) => h.tagName === "H1" && h.getAttribute("role") !== "presentation");
        if (!h1s.length) {
            const t = document.querySelector(".topbar .page-title span, .topbar-title");
            if (t && !t.getAttribute("role")) { t.setAttribute("role", "heading"); t.setAttribute("aria-level", "1"); }
        } else if (h1s.length > 1) { h1s.slice(1).forEach((h) => h.setAttribute("aria-level", "2")); }
        let prev = 1;
        hs.forEach((h) => {
            const lvl = +(h.getAttribute("aria-level") || h.tagName[1]);
            if (lvl > prev + 1) { h.setAttribute("aria-level", String(prev + 1)); prev = prev + 1; } else { prev = lvl; }
        });
        /* ninguna letra menor a 12 px: lo que quede chico se sube a 12 (se revisa una vez por elemento) */
        document.querySelectorAll("span,small,strong,b,em,time,label,a,button,p,h4,h5,h6,li,div:not(:has(*))").forEach((e) => {
            if (e.dataset.a11yFs || e.closest("#a11yPanel,#a11yReaderBar,.ps-phone,.ps-screen")) { return; }
            let own = false; for (const n of e.childNodes) { if (n.nodeType === 3 && n.nodeValue.trim()) { own = true; break; } }
            if (!own) { return; }
            e.dataset.a11yFs = "1";
            if (parseFloat(getComputedStyle(e).fontSize) < 11.9) { e.style.setProperty("font-size", "12px", "important"); }
        });
        document.querySelectorAll("select:not([aria-label]):not([aria-labelledby])").forEach((f) => {
            if ((f.labels && f.labels.length) || f.closest("label")) { return; }
            if (/lang/i.test(f.id + f.name)) { f.setAttribute("aria-label", "Idioma"); }
        });
        document.querySelectorAll(".modal-overlay").forEach((m) => { if (!m.getAttribute("role")) { m.setAttribute("role", "dialog"); } });
    }

    let fixT = null;
    function scheduleFix() { clearTimeout(fixT); fixT = setTimeout(fixAria, 400); }

    function init() {
        build(); fixAria();
        try { new MutationObserver(scheduleFix).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* ok */ }
        global.addEventListener("pagehide", stopSpeakingOnly);
    }
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }

    global.CORO = Object.assign(global.CORO || {}, { a11y: { speak, stop: stopReading, readAll, settings: () => Object.assign({}, S) } });
})(window);
