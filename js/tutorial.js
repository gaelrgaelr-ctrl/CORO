/* CORO — Tutorial animado para personas mayores: cómo usar WhatsApp y CORO.
   Letra grande, pasos cortos, la voz del teléfono lee cada paso (si lo activas) y un círculo amarillo muestra dónde tocar. */
(function () {
    "use strict";
    if (!CORO.initShell()) { return; }

    /* ---------- pantallas de teléfono (dibujadas) ---------- */
    const wa = {
        home: () => `<div class="ps-home"><div class="ps-app"><i>📞</i>Teléfono</div><div class="ps-app"><i>✉️</i>Mensajes</div><div class="ps-app"><i>📷</i>Cámara</div><div class="ps-app wa" id="t-wa"><i>💬</i>WhatsApp</div><div class="ps-app"><i>🖼️</i>Fotos</div><div class="ps-app cr"><i>C</i>CORO</div></div>`,
        chats: (fab) => `<div class="ps-wa" style="height:100%;position:relative"><div class="ps-bar">WhatsApp</div><div class="ps-tabs"><span class="on">CHATS</span><span>ESTADOS</span><span>LLAMADAS</span></div><div class="ps-body"><div class="ps-row" id="t-chat"><div class="ps-av">M</div>Mamá</div><div class="ps-row"><div class="ps-av">J</div>Juan</div><div class="ps-row"><div class="ps-av">A</div>Ana (prima)</div></div>${fab ? '<div class="ps-fab" id="t-fab">✚</div>' : ""}</div>`,
        chat: (typed, sent, head) => `<div class="ps-wa" style="height:100%;display:flex;flex-direction:column"><div class="ps-bar" style="display:flex;align-items:center;gap:8px">‹ Mamá${head ? '<span class="ps-icons"><span id="t-video">📹</span><span id="t-call">📞</span></span>' : ""}</div><div class="ps-body" style="flex:1;background:#ece5dd"><div class="ps-msg in">¿Ya comiste?</div>${sent ? '<div class="ps-msg out">Hola, ¿cómo estás?</div>' : ""}</div><div class="ps-field"><div class="ps-input" id="t-input">${typed ? "Hola, ¿cómo estás?" : "Mensaje"}</div><div class="ps-send" id="t-send">➤</div></div></div>`,
        newchat: () => `<div class="ps-wa" style="height:100%"><div class="ps-bar">Seleccionar contacto</div><div class="ps-body"><div class="ps-row" id="t-contact"><div class="ps-av">L</div>Luis</div><div class="ps-row"><div class="ps-av">R</div>Rosa</div><div class="ps-row"><div class="ps-av">T</div>Tío Pedro</div></div></div>`,
        calling: () => `<div style="height:100%;background:#0b2e29;color:#fff;text-align:center;padding-top:64px;font-family:Inter,sans-serif"><div style="font-size:60px">👵</div><div style="font-size:20px;font-weight:800;margin-top:10px">Mamá</div><div style="margin-top:6px;opacity:.8">Llamando…</div><div style="position:absolute;bottom:40px;left:0;right:0;display:flex;justify-content:center"><div id="t-end" style="width:60px;height:60px;border-radius:50%;background:#e53935;display:grid;place-items:center;font-size:26px">📵</div></div></div>`,
        incoming: () => `<div style="height:100%;background:#0b2e29;color:#fff;text-align:center;padding-top:64px;font-family:Inter,sans-serif"><div style="font-size:60px">👵</div><div style="font-size:20px;font-weight:800;margin-top:10px">Mamá</div><div style="margin-top:6px;opacity:.8">Llamada de WhatsApp</div><div style="position:absolute;bottom:40px;left:0;right:0;display:flex;justify-content:space-around;padding:0 30px"><div style="width:60px;height:60px;border-radius:50%;background:#e53935;display:grid;place-items:center;font-size:26px">📵</div><div id="t-ans" style="width:60px;height:60px;border-radius:50%;background:#25d366;display:grid;place-items:center;font-size:26px">📞</div></div></div>`
    };
    const coro = {
        home: () => `<div class="ps-home"><div class="ps-app"><i>📞</i>Teléfono</div><div class="ps-app wa"><i>💬</i>WhatsApp</div><div class="ps-app"><i>📷</i>Cámara</div><div class="ps-app cr" id="t-coro"><i>C</i>CORO</div><div class="ps-app"><i>🖼️</i>Fotos</div><div class="ps-app"><i>🌐</i>Internet</div></div>`,
        feed: (typed, menu) => `<div class="ps-coro" style="height:100%;position:relative;background:#f4f7fb"><div class="ps-bar" style="display:flex;gap:10px;align-items:center"><span id="t-menu" style="font-size:20px">☰</span>Inicio</div><div class="ps-body"><div style="background:#fff;border-radius:12px;padding:10px;border:1px solid #e3e9f2"><div class="ps-input" id="t-post" style="border-radius:10px">${typed ? "¡Hola a todos! 👋" : "¿Qué quieres compartir con la comunidad?"}</div><div style="display:flex;justify-content:flex-end;margin-top:8px"><div id="t-pub" style="background:#0A1A33;color:#fff;border-radius:10px;padding:8px 14px;font-weight:800;font-size:12px">Publicar</div></div></div><div style="background:#fff;border-radius:12px;padding:10px;border:1px solid #e3e9f2;font-size:12px"><b>Ana</b><br>Hoy aprendí palabras en náhuatl 🌎<div style="display:flex;gap:16px;margin-top:8px;font-size:14px"><span id="t-like">👍 Me gusta</span><span>💬 Comentar</span></div></div></div></div>`,
        menu: () => `<div style="height:100%;background:#0A1A33;color:#fff;font-family:Inter,sans-serif;padding:16px 14px"><div style="font-weight:800;font-size:18px;margin-bottom:12px">CORO</div><div class="ps-row" style="background:rgba(255,255,255,.1);color:#fff">🏠 Inicio</div><div class="ps-row" style="background:rgba(255,255,255,.1);color:#fff;margin-top:8px">🔎 Explorar</div><div class="ps-row" id="t-msgs" style="background:#8FB4F5;color:#0A1A33;margin-top:8px">💬 Mensajes</div><div class="ps-row" style="background:rgba(255,255,255,.1);color:#fff;margin-top:8px">🫶 Apoyo emocional</div></div>`,
        msgs: () => `<div class="ps-coro" style="height:100%"><div class="ps-bar">Mensajes</div><div class="ps-body"><div class="ps-row" id="t-friend"><div class="ps-av">L</div>Luis</div><div class="ps-row"><div class="ps-av">R</div>Rosa</div></div></div>`,
        a11y: (open) => `<div class="ps-coro" style="height:100%;position:relative;background:#f4f7fb"><div class="ps-bar">Inicio</div><div class="ps-body"><div style="background:#fff;border-radius:12px;padding:12px;border:1px solid #e3e9f2;font-size:${open ? 18 : 12}px"><b>Ana</b><br>Hoy aprendí palabras en náhuatl 🌎</div></div><div id="t-a11y" style="position:absolute;left:10px;bottom:12px;background:#0A1A33;color:#fff;border-radius:999px;padding:10px 14px;font-weight:800;font-size:13px">♿ Accesibilidad</div></div>`
    };

    /* x, y = % dentro de la pantalla donde se toca (se calcula con el elemento id si existe) */
    const TUTS = {
        whatsapp: {
            title: "Cómo usar WhatsApp", emoji: "💬",
            steps: [
                { t: "Busca el ícono verde de WhatsApp", s: "Está en la pantalla principal de tu celular: un círculo verde con un teléfono blanco. Tócalo una vez con el dedo.", screen: () => wa.home(), tap: "#t-wa" },
                { t: "Aquí están tus chats", s: "Cada nombre es una persona con la que ya hablaste. Toca un nombre para abrir la conversación.", screen: () => wa.chats(false), tap: "#t-chat" },
                { t: "Toca la barra de abajo para escribir", s: "La barra dice «Mensaje». Al tocarla aparece el teclado. Escribe lo que quieras decir.", screen: () => wa.chat(false, false, false), tap: "#t-input" },
                { t: "Toca la flecha verde para enviar", s: "Cuando termines de escribir, toca la flecha verde. Tu mensaje se va y aparece en un globo verde.", screen: () => wa.chat(true, false, false), tap: "#t-send" },
                { t: "¿Quieres escribirle a alguien nuevo?", s: "En la lista de chats, toca el botón verde de abajo a la derecha. Después elige el nombre de la persona.", screen: () => wa.chats(true), tap: "#t-fab" },
                { t: "Elige a la persona", s: "Busca el nombre en tu lista de contactos y tócalo. Se abre un chat vacío y ya puedes escribir.", screen: () => wa.newchat(), tap: "#t-contact" },
                { t: "Para llamar, toca el teléfono", s: "Dentro de la conversación, arriba a la derecha hay una cámara (videollamada) y un teléfono (llamada normal). Toca el teléfono.", screen: () => wa.chat(false, true, true), tap: "#t-call" },
                { t: "Para contestar, toca el botón verde", s: "Cuando alguien te llame, verás este botón verde: tócalo o deslízalo hacia arriba. El botón rojo es para no contestar.", screen: () => wa.incoming(), tap: "#t-ans" },
                { t: "Para terminar la llamada, toca el rojo", s: "Cuando acabes de hablar, toca el botón rojo para colgar. ¡Listo! Ya sabes usar lo básico de WhatsApp.", screen: () => wa.calling(), tap: "#t-end" }
            ]
        },
        coro: {
            title: "Cómo usar CORO", emoji: "🌎",
            steps: [
                { t: "Abre la app CORO", s: "Busca el ícono azul oscuro con una C blanca y tócalo. La primera vez te pedirá tu correo y tu contraseña.", screen: () => coro.home(), tap: "#t-coro" },
                { t: "Toca el cuadro para escribir", s: "En «Inicio» verás un cuadro que dice «¿Qué quieres compartir con la comunidad?». Tócalo: se abre una ventana para escribir.", screen: () => coro.feed(false), tap: "#t-post" },
                { t: "Escribe y toca «Publicar»", s: "Escribe tu mensaje y toca el botón «Publicar». Todas las personas de CORO podrán verlo.", screen: () => coro.feed(true), tap: "#t-pub" },
                { t: "Reacciona a lo que otras personas publican", s: "Debajo de cada publicación está «Me gusta» y «Comentar». Toca «Me gusta» si te gustó.", screen: () => coro.feed(true), tap: "#t-like" },
                { t: "Abre el menú con las 3 rayitas", s: "Arriba a la izquierda están las 3 rayitas ☰. Tócalas para ver todas las secciones de CORO.", screen: () => coro.feed(false), tap: "#t-menu" },
                { t: "Elige «Mensajes»", s: "Aquí están todas las secciones. Toca «Mensajes» para escribirle en privado a un amigo o familiar.", screen: () => coro.menu(), tap: "#t-msgs" },
                { t: "Toca el nombre de tu amigo", s: "Se abre la conversación. Escribe en la barra «Escribe un mensaje…» y toca la flecha → para enviar, igual que en WhatsApp.", screen: () => coro.msgs(), tap: "#t-friend" },
                { t: "¿La letra se ve muy chica?", s: "Toca el botón «♿ Accesibilidad» y usa «A+» para hacer la letra más grande. También puede leerte la pantalla en voz alta.", screen: () => coro.a11y(false), tap: "#t-a11y" }
            ]
        }
    };

    /* ---------- reproductor ---------- */
    const params = new URLSearchParams(location.search);
    let cur = TUTS[params.get("v")] ? params.get("v") : "whatsapp";
    let i = 0, playing = false, timer = null, voice = false;

    const $ = (id) => document.getElementById(id);
    const screen = $("phoneScreen"), tapEl = $("tapDot");

    function placeTap(sel) {
        const target = screen.querySelector(sel);
        if (!target) { tapEl.style.display = "none"; return; }
        const s = screen.getBoundingClientRect(), r = target.getBoundingClientRect();
        tapEl.style.display = "block";
        tapEl.style.left = (r.left - s.left + r.width / 2) + "px";
        tapEl.style.top = (r.top - s.top + r.height / 2) + "px";
    }

    function show(n) {
        const T = TUTS[cur]; i = Math.max(0, Math.min(T.steps.length - 1, n));
        const st = T.steps[i];
        screen.querySelectorAll(":scope > :not(#tapDot)").forEach((x) => x.remove());
        screen.insertAdjacentHTML("afterbegin", st.screen());
        requestAnimationFrame(() => placeTap(st.tap));
        $("tutStep").textContent = st.t; $("tutSub").textContent = st.s;
        $("tutCount").textContent = "Paso " + (i + 1) + " de " + T.steps.length;
        $("tutDots").innerHTML = T.steps.map((_, k) => `<i class="${k < i ? "done" : k === i ? "on" : ""}"></i>`).join("");
        $("btnPrev").disabled = i === 0; $("btnNext").disabled = i === T.steps.length - 1;
        if (voice && CORO.a11y) { CORO.a11y.speak(st.t + ". " + st.s); }
        return st;
    }

    function stepDelay() { const st = TUTS[cur].steps[i]; return Math.max(7000, (st.t.length + st.s.length) * 75); }
    function schedule() {
        clearTimeout(timer);
        if (!playing) { return; }
        timer = setTimeout(() => {
            if (i >= TUTS[cur].steps.length - 1) { setPlaying(false); return; }
            show(i + 1); schedule();
        }, stepDelay());
    }
    function setPlaying(on) { playing = on; $("btnPlay").textContent = on ? "⏸ Pausa" : "▶ Reproducir"; $("btnPlay").setAttribute("aria-pressed", String(on)); if (!on) { clearTimeout(timer); } else { schedule(); } }

    function load(key) {
        cur = key; setPlaying(false);
        document.querySelectorAll("[data-tut]").forEach((b) => { const on = b.getAttribute("data-tut") === key; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
        $("tutTitle").textContent = TUTS[key].title;
        screen.className = "phone-screen " + (key === "whatsapp" ? "ps-wa" : "ps-coro");
        show(0);
    }

    $("btnPlay").addEventListener("click", () => setPlaying(!playing));
    $("btnNext").addEventListener("click", () => { show(i + 1); schedule(); });
    $("btnPrev").addEventListener("click", () => { show(i - 1); schedule(); });
    $("btnVoice").addEventListener("click", (e) => {
        voice = !voice; e.currentTarget.setAttribute("aria-pressed", String(voice));
        e.currentTarget.textContent = voice ? "🔊 Voz activada" : "🔈 Escuchar los pasos";
        if (voice && CORO.a11y) { const st = TUTS[cur].steps[i]; CORO.a11y.speak(st.t + ". " + st.s); } else if (CORO.a11y) { CORO.a11y.stop(); }
    });
    document.querySelectorAll("[data-tut]").forEach((b) => b.addEventListener("click", () => load(b.getAttribute("data-tut"))));
    document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { $("btnNext").click(); } else if (e.key === "ArrowLeft") { $("btnPrev").click(); } });
    window.addEventListener("resize", () => placeTap(TUTS[cur].steps[i].tap));
    load(cur);
})();
