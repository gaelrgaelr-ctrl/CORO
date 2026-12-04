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
    const DEFAULTS = { size: 100, contrast: false, spacing: false, links: false, motion: false, touch: false, rate: 1, font: false, easy: false, ruler: false, big: false, voice: false, cb: "", fab: true, saver: false };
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
        root.toggleAttribute("data-a11y-nofab", S.fab === false);
        if (S.cb) { ensureCbFilters(); root.setAttribute("data-a11y-cb", S.cb); } else { root.removeAttribute("data-a11y-cb"); }
        syncRuler();
    }
    /* ayuda para daltonismo: filtros de color (matrices que mueven la diferencia que no se distingue a otros canales) */
    const CB_MATRIX = {
        prot: "1 0 0 0 0  0.4789 0.4769 0.0442 0 0  0.5973 -0.6887 1.0914 0 0  0 0 0 1 0",
        deut: "1 0 0 0 0  0.1628 0.7250 0.1122 0 0  0.4547 -0.6454 1.1907 0 0  0 0 0 1 0",
        trit: "0.7412 -0.4072 0.6660 0 0  0.0751 0.5852 0.3397 0 0  0 0 1 0 0  0 0 0 1 0"
    };
    function ensureCbFilters() {
        if (document.getElementById("a11yCbSvg")) { return; }
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("id", "a11yCbSvg"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
        svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
        svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
        Object.keys(CB_MATRIX).forEach((k) => {
            const f = document.createElementNS(NS, "filter");
            f.setAttribute("id", "a11yCb-" + k); f.setAttribute("color-interpolation-filters", "sRGB");
            const m = document.createElementNS(NS, "feColorMatrix");
            m.setAttribute("type", "matrix"); m.setAttribute("values", CB_MATRIX[k]);
            f.appendChild(m); svg.appendChild(f);
        });
        (document.body || document.documentElement).appendChild(svg);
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
    <div class="a11y-group" role="group" aria-label="Asistente de ajustes">
      <p class="a11y-h">Asistente <small>(te va guiando paso a paso)</small></p>
      <div class="a11y-row wrap">
        <button type="button" class="a11y-big" id="a11yWizard">✨ Ajustar texto, botones y colores</button>
        <button type="button" id="a11yColorTest">🎨 Test de colores</button>
      </div>
      <label class="a11y-sw"><input type="checkbox" id="a11ySaverSw"><span>Ahorro de datos (las fotos se cargan al tocarlas)</span></label>
      <p class="a11y-hint">¿Poca señal o pocos datos? Usa <a href="LITEURL">CORO Lite</a>, una versión ligera que también funciona sin conexión.</p>
      <label class="a11y-sw"><input type="checkbox" id="a11yFabSw"><span>Mostrar el botón ♿ en la pantalla</span></label>
      <p class="a11y-hint">Si lo ocultas, siempre puedes cambiar todo en Configuración → Accesibilidad.</p>
    </div>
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
    <div class="a11y-group" role="group" aria-label="Colores">
      <p class="a11y-h">Ayuda para daltonismo <small>(rojo, verde o azul difíciles de distinguir)</small></p>
      <label class="a11y-rate"><span>Corrección de color</span>
        <select id="a11yCb" class="a11y-select" aria-label="Corrección de color para daltonismo">
          <option value="">Ninguna</option>
          <option value="prot">Protanopia (cuesta ver el rojo)</option>
          <option value="deut">Deuteranopia (cuesta ver el verde)</option>
          <option value="trit">Tritanopia (cuesta ver el azul)</option>
        </select></label>
      <p class="a11y-hint">Elige la opción con la que se vean más distintos los colores. Es una ayuda, no un diagnóstico.</p>
    </div>
    <div class="a11y-group" role="group" aria-label="Control por voz">
      <p class="a11y-h">Control por voz <small>(para manos con poca movilidad o baja visión)</small></p>
      <label class="a11y-sw"><input type="checkbox" id="a11yVoiceSw"><span>Controlar CORO hablando</span></label>
      <p class="a11y-hint" id="a11yVoiceInfo">Di, por ejemplo: «ir a mensajes», «bajar», «toca publicar» o «ayuda». El reconocimiento de voz lo hace el servicio de voz de tu navegador; CORO no guarda tu voz.</p>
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
        /* Dock fijo (abajo a la derecha, por encima de la etiqueta de Netlify): ♿ y acceso directo a Cora */
        const dock = el('<div id="coroDock"></div>');
        const logged = sessionStorage.getItem("coro_logged_in") === "true";
        const onPage = (n) => new RegExp("/pages/" + n).test(location.pathname);
        if (logged && !onPage("apoyo") && !onPage("login") && !onPage("registro")) {
            const base = /\/pages\//.test(location.pathname) ? "" : "pages/";
            dock.appendChild(el('<a id="coraFab" href="' + base + 'apoyo.html#chat" aria-label="Hablar con Cora, tu acompañante de apoyo emocional"><span aria-hidden="true">💬</span><b>Cora</b></a>'));
        }
        dock.appendChild(fab);
        document.body.append(dock, panel, bar);

        const $ = (id) => document.getElementById(id);
        const sync = () => {
            $("a11yPct").textContent = S.size + "%";
            $("a11yContrast").checked = S.contrast; $("a11ySpacing").checked = S.spacing;
            $("a11yLinks").checked = S.links; $("a11yMotion").checked = S.motion;
            $("a11yFabSw").checked = S.fab !== false; $("a11ySaverSw").checked = !!S.saver; $("a11yCb").value = S.cb || ""; $("a11yVoiceSw").checked = !!S.voice;
            $("a11yFont").checked = S.font; $("a11yEasy").checked = S.easy; $("a11yRuler").checked = S.ruler; $("a11yBig").checked = S.big;
            $("a11yTouch").checked = S.touch; $("a11yRate").value = S.rate;
            $("a11yMinus").disabled = S.size <= SIZES[0]; $("a11yPlus").disabled = S.size >= SIZES[SIZES.length - 1];
        };
        const change = (patch) => { Object.assign(S, patch); save(); apply(); sync(); };
        const open = () => { panel.hidden = false; fab.setAttribute("aria-expanded", "true"); sync(); $("a11yClose").focus(); };
        const close = () => { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); if (!mount) { fab.focus(); } };

        const mount = document.getElementById("a11ySettingsMount");
        if (mount) {                                   /* en Configuración el panel vive dentro de la página, no flota */
            mount.appendChild(panel.querySelector(".a11y-body"));
            panelSync = sync; sync();
            fab.addEventListener("click", () => { const t = document.querySelector('.settings-tab[data-section="accesibilidad"]'); if (t) { t.click(); t.scrollIntoView({ block: "center" }); } mount.scrollIntoView({ behavior: "smooth", block: "start" }); });
        } else { fab.addEventListener("click", open); }
        panelSync = sync;
        $("a11yClose").addEventListener("click", close);
        panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); } });
        $("a11yPlus").addEventListener("click", () => { const i = SIZES.indexOf(S.size); change({ size: SIZES[Math.min(SIZES.length - 1, (i < 0 ? 0 : i) + 1)] }); });
        $("a11yMinus").addEventListener("click", () => { const i = SIZES.indexOf(S.size); change({ size: SIZES[Math.max(0, (i < 0 ? 0 : i) - 1)] }); });
        $("a11yContrast").addEventListener("change", (e) => change({ contrast: e.target.checked }));
        $("a11ySpacing").addEventListener("change", (e) => change({ spacing: e.target.checked }));
        $("a11yLinks").addEventListener("change", (e) => change({ links: e.target.checked }));
        $("a11yMotion").addEventListener("change", (e) => change({ motion: e.target.checked }));
        $("a11yCb").addEventListener("change", (e) => change({ cb: e.target.value }));
        $("a11yFabSw").addEventListener("change", (e) => change({ fab: e.target.checked }));
        $("a11ySaverSw").addEventListener("change", (e) => { change({ saver: e.target.checked }); if (e.target.checked) { loadSaver(); } else { location.reload(); } });
        panel.querySelectorAll('a[href="LITEURL"]').forEach((a) => { a.href = (/\/pages\//.test(location.pathname) ? "../" : "") + "lite/"; });
        $("a11yWizard").addEventListener("click", () => { close(); loadSetup().then((m) => m && m.wizard()); });
        $("a11yColorTest").addEventListener("click", () => { close(); loadSetup().then((m) => m && m.colorTest()); });
        $("a11yVoiceSw").addEventListener("change", (e) => { change({ voice: e.target.checked }); if (e.target.checked) { voiceStart(true); } else { voiceStop(); } });
        if (!SR) { $("a11yVoiceSw").disabled = true; $("a11yVoiceInfo").textContent = "Este navegador no permite el control por voz. Prueba con Chrome o Edge."; }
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
       CONTROL POR VOZ
    ========================================================= */
    const SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    let rec = null, voiceOn = false, voiceBar = null, errCount = 0, lastHeard = "";
    const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim();
    const PAGES = [
        [/\b(inicio|principal|feed)\b/, "feed.html", "Inicio"], [/\bexplor/, "explorar.html", "Explorar"], [/\baprendemos\b/, "aprendemos.html", "Aprendemos"],
        [/\bnoticias?\b/, "noticias.html", "Noticias"], [/\bpensamientos?\b/, "pensamientos.html", "Pensamientos"], [/\bcomunidades\b/, "comunidades.html", "Comunidades"],
        [/\bamig/, "amigos.html", "Amigos"], [/\bmensajes?\b/, "mensajes.html", "Mensajes"], [/\bguardados?\b/, "guardados.html", "Guardados"], [/\bperfil\b/, "perfil.html", "Perfil"],
        [/\bapoyo\b|\bcora\b|\bayuda emocional\b/, "apoyo.html", "Apoyo emocional"], [/\b(lluvia de ideas|pizarron|ideas)\b/, "ideas.html", "Lluvia de ideas"],
        [/\bconecta\b/, "conecta.html", "CORO Conecta"], [/\b(etica|filosofia)\b/, "filosofia.html", "Ética y filosofía"], [/\bprivacidad\b/, "privacidad.html", "Privacidad"],
        [/\b(configuracion|ajustes)\b/, "configuracion.html", "Configuración"], [/\b(tutorial|tutoriales|como usar)\b/, "tutorial.html", "Tutoriales"]
    ];
    const inPages = () => /\/pages\//.test(location.pathname);
    const DANGER = /elimin|borrar|cerrar sesion|salir|delete|vaciar|quitar cuenta/;

    function say(msg, heard) {
        if (!voiceBar) { return; }
        voiceBar.querySelector(".v-msg").textContent = msg;
        if (heard !== undefined) { voiceBar.querySelector(".v-heard").textContent = heard ? "Escuché: «" + heard + "»" : ""; }
    }

    function clickables() {
        return [...document.querySelectorAll("a[href],button,[role=button],[role=tab],summary,label.a11y-sw,input[type=checkbox],input[type=radio]")].filter((e) => visible(e) && !e.closest("#a11yVoice") && !e.disabled);
    }
    function clickByName(q) {
        const want = norm(q); if (!want) { return false; }
        let best = null, bestScore = 0;
        clickables().forEach((e) => {
            const n = norm(nameOf(e)); if (!n) { return; }
            let sc = 0;
            if (n === want) { sc = 100; } else if (n.includes(want)) { sc = 60 - Math.min(40, n.length - want.length); } else if (want.includes(n) && n.length > 3) { sc = 30; }
            if (sc > bestScore) { bestScore = sc; best = e; }
        });
        if (!best) { return false; }
        if (DANGER.test(norm(nameOf(best)))) { say("Por seguridad, eso hazlo tocando el botón tú mismo.", ""); speak("Por seguridad, eso hazlo tocando el botón tú mismo."); return true; }
        mark(best); try { best.scrollIntoView({ block: "center" }); } catch (e) { /* ok */ } best.click();
        say("Listo: " + (nameOf(best) || q).slice(0, 40));
        return true;
    }

    function handleVoice(raw) {
        const t = norm(raw); if (!t) { return; }
        lastHeard = raw; say("Procesando…", raw);
        const done = (m, spk) => { say(m, raw); if (spk) { speak(spk); } };
        let m;
        if (/^(ayuda|que puedo decir|comandos)$/.test(t)) { return done("Di: ir a mensajes · bajar · subir · atrás · toca (nombre del botón) · escribe (texto) · leer página · letra más grande · apagar voz", "Puedes decir: ir a mensajes, bajar, subir, atrás, toca y el nombre de un botón, escribe y un texto, leer página, letra más grande, o apagar voz."); }
        if (/^(apagar voz|desactivar voz|apaga el microfono|deja de escuchar)$/.test(t)) { change({ voice: false }); voiceStop(); return; }
        if (/^(baja|bajar|abajo|mas abajo|desplaza abajo)$/.test(t)) { scrollBy({ top: innerHeight * 0.8, behavior: S.motion ? "auto" : "smooth" }); return done("Bajando"); }
        if (/^(sube|subir|arriba|mas arriba|desplaza arriba)$/.test(t)) { scrollBy({ top: -innerHeight * 0.8, behavior: S.motion ? "auto" : "smooth" }); return done("Subiendo"); }
        if (/^(hasta arriba|inicio de la pagina|principio)$/.test(t)) { scrollTo({ top: 0 }); return done("Al principio"); }
        if (/^(hasta abajo|final de la pagina)$/.test(t)) { scrollTo({ top: document.body.scrollHeight }); return done("Al final"); }
        if (/^(atras|regresa|regresar|volver|ve atras)$/.test(t)) { done("Regresando"); history.back(); return; }
        if (/^(recarga|recargar|actualiza|actualizar)( la pagina)?$/.test(t)) { done("Recargando"); location.reload(); return; }
        if (/^(lee|leer|lee la pagina|leer pagina|leer esta pagina|leer la pagina)$/.test(t)) { done("Leyendo la página"); readAll(false); return; }
        if (/^(para|parar|silencio|detente|calla|callate|deja de leer)$/.test(t)) { stopReading(); return done("Detenido"); }
        if (/(letra|texto) (mas grande|grande)|aumenta(r)? (la )?(letra|texto)|agranda/.test(t)) { change({ size: SIZES[Math.min(SIZES.length - 1, Math.max(0, SIZES.indexOf(S.size)) + 1)] }); return done("Letra más grande: " + S.size + "%"); }
        if (/(letra|texto) (mas pequena|mas chica|pequena|chica)|reduce(r)? (la )?(letra|texto)|achica/.test(t)) { change({ size: SIZES[Math.max(0, SIZES.indexOf(S.size) - 1)] }); return done("Letra más pequeña: " + S.size + "%"); }
        if (/^(activa |quita |pon )?(alto )?contraste( alto)?$/.test(t)) { change({ contrast: !/^quita/.test(t) }); return done(S.contrast ? "Alto contraste activado" : "Alto contraste desactivado"); }
        if (/^(abre |abrir )?accesibilidad$/.test(t)) { const f = document.getElementById("a11yFab"); if (f) { f.click(); } return done("Panel de accesibilidad"); }
        if (/^(cierra|cerrar|cancelar|cancela)( ventana| panel)?$/.test(t)) {
            const x = document.getElementById("a11yClose"); const p = document.getElementById("a11yPanel");
            if (p && !p.hidden && x) { x.click(); } else { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); }
            return done("Cerrado");
        }
        if ((m = t.match(/^(?:escribe|escribir|dicta|dictar) (.+)$/))) {
            const a = document.activeElement;
            if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/checkbox|radio|button|submit/.test(a.type || "")) {
                const txt = raw.replace(/^\s*(escribe|escribir|dicta|dictar)\s+/i, "");
                a.value = (a.value ? a.value + " " : "") + txt; a.dispatchEvent(new Event("input", { bubbles: true }));
                return done("Escrito");
            }
            return done("Primero toca el cuadro donde quieres escribir.", "Primero toca el cuadro donde quieres escribir.");
        }
        if ((m = t.match(/^(?:toca|tocar|toque|pulsa|pulsar|presiona|presionar|haz clic en|clic en|abre|abrir|selecciona|elige) (.+)$/))) {
            const target = m[1].replace(/^(el |la |los |las |en |boton |enlace )+/, "");
            const pg = PAGES.find((x) => x[0].test(norm(target)));
            if (clickByName(target)) { return; }
            if (pg) { done("Abriendo " + pg[2]); location.href = (inPages() ? "" : "pages/") + pg[1]; return; }
            return done("No encontré «" + target + "» en esta pantalla.", "No encontré ese botón en esta pantalla.");
        }
        const nav = t.replace(/^(ir a|ve a|vamos a|llevame a|llevame|abre|quiero ir a|ir al|ve al) /, "");
        const pg = PAGES.find((x) => x[0].test(nav));
        if (pg && (nav !== t || nav.split(" ").length <= 3)) { done("Yendo a " + pg[2], "Abriendo " + pg[2]); setTimeout(() => { location.href = (inPages() ? "" : "pages/") + pg[1]; }, 700); return; }
        if (clickByName(t)) { return; }
        done("No entendí. Di «ayuda» para ver qué puedes decir.");
    }

    function ensureVoiceBar() {
        if (voiceBar) { return; }
        voiceBar = el('<div id="a11yVoice" role="status" aria-live="polite"><span class="v-dot" aria-hidden="true">🎙</span><span class="v-text"><b class="v-msg">Escuchando… di «ayuda»</b><small class="v-heard"></small></span><button type="button" class="v-act" hidden>Activar micrófono</button><button type="button" class="v-off" aria-label="Apagar control por voz">Apagar</button></div>');
        document.body.appendChild(voiceBar);
        voiceBar.querySelector(".v-off").addEventListener("click", () => { change({ voice: false }); voiceStop(); });
        voiceBar.querySelector(".v-act").addEventListener("click", () => voiceStart(true));
    }
    let panelSync = null;
    let change = (patch) => { Object.assign(S, patch); save(); apply(); if (panelSync) { panelSync(); } };

    function voiceStart(userGesture) {
        if (!SR) { return; }
        ensureVoiceBar(); voiceOn = true; voiceBar.hidden = false;
        voiceBar.querySelector(".v-act").hidden = true;
        if (!rec) {
            rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.maxAlternatives = 1;
            rec.onresult = (e) => { errCount = 0; const r = e.results[e.results.length - 1]; if (r && r.isFinal) { handleVoice(r[0].transcript); } };
            rec.onerror = (e) => {
                if (e.error === "not-allowed" || e.error === "service-not-allowed") {
                    voiceOn = false; say("Falta permiso para usar el micrófono.", ""); voiceBar.querySelector(".v-act").hidden = false;
                } else if (e.error === "network") {
                    voiceOn = false; change({ voice: false });
                    say("Tu navegador no permite el reconocimiento de voz (Brave lo bloquea). Prueba con Chrome o Edge.", "");
                } else if (e.error !== "no-speech" && e.error !== "aborted") { errCount++; }
            };
            rec.onend = () => { if (voiceOn && S.voice && errCount < 5) { setTimeout(() => { try { rec.start(); } catch (e) { /* ya escuchando */ } }, 350); } };
        }
        rec.lang = LOCALE[(document.documentElement.lang || "es").slice(0, 2)] || "es-MX";
        try { rec.start(); say("Escuchando… di «ayuda»", ""); if (userGesture) { speak("Control por voz activado. Di ayuda para saber qué puedes decir."); } } catch (e) { /* ya estaba escuchando */ }
    }
    function voiceStop() {
        voiceOn = false;
        try { rec && rec.stop(); } catch (e) { /* ok */ }
        if (voiceBar) { voiceBar.hidden = true; }
        speak("Control por voz apagado.");
    }
    document.addEventListener("DOMContentLoaded", () => { if (S.voice && SR) { setTimeout(() => voiceStart(false), 600); } });

    /* =========================================================
       ASISTENTE Y TEST DE COLORES (se descargan solo cuando se necesitan)
    ========================================================= */
    let setupP = null;
    function loadSetup() {
        if (global.CORO && global.CORO.a11ySetup) { return Promise.resolve(global.CORO.a11ySetup); }
        if (!setupP) {
            setupP = new Promise((resolve) => {
                const sc = document.createElement("script");
                sc.src = (/\/pages\//.test(location.pathname) ? "../" : "") + "js/a11y-setup.js";
                sc.onload = () => resolve(global.CORO.a11ySetup || null);
                sc.onerror = () => { setupP = null; resolve(null); };
                document.head.appendChild(sc);
            });
        }
        return setupP;
    }
    /* primera vez: se ofrece ajustar CORO (después de la bienvenida, sin obligar) */
    function maybeOfferSetup() {
        let asked = true; try { asked = !!localStorage.getItem("coro_a11y_asked"); } catch (e) { return; }
        if (asked || sessionStorage.getItem("coro_logged_in") !== "true" || !/\/pages\/(?!login|registro)/.test(location.pathname)) { return; }
        let tries = 0;
        const iv = setInterval(() => {
            tries++;
            if (document.querySelector(".coro-sheet.open, .coro-confirm.open, .a11y-wiz")) { if (tries < 30) { return; } }
            clearInterval(iv);
            if (tries >= 30 && document.querySelector(".coro-sheet.open")) { return; }
            loadSetup().then((m) => m && m.offer());
        }, 1200);
    }
    document.addEventListener("DOMContentLoaded", () => setTimeout(maybeOfferSetup, 800));
    /* ahorro de datos: lo pide la persona, o el teléfono lo pide, o la conexión es muy lenta */
    function loadSaver() {
        if (document.querySelector('script[src*="datasaver.js"]')) { return; }
        const sc = document.createElement("script"); sc.src = (/\/pages\//.test(location.pathname) ? "../" : "") + "js/datasaver.js"; document.head.appendChild(sc);
    }
    function slowLink() { const c = navigator.connection; return !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))); }
    function initSaver() {
        if (S.saver) { loadSaver(); return; }
        if (slowLink() && !localStorage.getItem("coro_lite_hint") && sessionStorage.getItem("coro_logged_in") === "true") {
            try { localStorage.setItem("coro_lite_hint", "1"); } catch (e) { /* ok */ }
            setTimeout(() => { global.CORO && global.CORO.toast && global.CORO.toast("Tu conexión parece lenta", "Prueba CORO Lite (menos datos) o activa «Ahorro de datos» en el botón ♿."); }, 2500);
        }
    }
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", initSaver); } else { initSaver(); }

    /* foto de perfil y cierre por inactividad (solo con sesión iniciada) */
    function loadIdentity() {
        if (sessionStorage.getItem("coro_logged_in") !== "true" || (global.CORO && global.CORO.avatar) || document.querySelector('script[src*="identity.js"]')) { return; }
        const sc = document.createElement("script");
        sc.src = (/\/pages\//.test(location.pathname) ? "../" : "") + "js/identity.js";
        document.head.appendChild(sc);
    }
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", loadIdentity); } else { loadIdentity(); }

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

    global.CORO = Object.assign(global.CORO || {}, { a11y: { speak, stop: stopReading, readAll, settings: () => Object.assign({}, S), set: (p) => change(p), ensureCb: ensureCbFilters, reset: () => { stopReading(); Object.assign(S, DEFAULTS); save(); apply(); if (panelSync) { panelSync(); } }, ask: () => loadSetup().then((m) => m && m.wizard()), colorTest: () => loadSetup().then((m) => m && m.colorTest()) } });
})(window);
