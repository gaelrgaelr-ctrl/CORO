/* CORO — Apoyo emocional: chat con Cora (IA) + directorio de ayuda real.
   La conversación NO se guarda: vive solo en esta pantalla y se borra al salir. */
(function () {
    "use strict";
    if (!CORO.initShell()) { return; }

    const HELP = window.CORO_HELP || { lines: [], specialists: [], crisis: /$^/, pro: /$^/ };
    const log = document.getElementById("chatLog");
    const form = document.getElementById("chatForm");
    const input = document.getElementById("chatInput");
    const sendBtn = document.getElementById("chatSend");
    const slot = document.getElementById("helpSlot");
    const esc = CORO.esc;

    if (location.hash === "#chat" && input) { setTimeout(() => { input.scrollIntoView({ block: "center" }); input.focus(); }, 400); }

    let history = [];       // { role, content }
    let busy = false;

    /* ---------- tarjetas de ayuda ---------- */
    function lineHtml(l) {
        const web = l.web ? `<a class="alt" href="${esc(l.web)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir sitio de ${esc(l.nombre)}">Sitio</a>` : "";
        return `<div class="help-line"><div class="who"><b>${esc(l.nombre)}</b><small>${esc(l.detalle)}</small></div>${web}<a href="tel:${esc(l.tel)}" aria-label="Llamar a ${esc(l.nombre)} al ${esc(l.mostrar)}">📞 ${esc(l.mostrar)}</a></div>`;
    }
    function specHtml(s) {
        const wa = s.whatsapp ? `<a class="alt" href="https://wa.me/${esc(String(s.whatsapp).replace(/\D/g, ""))}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp de ${esc(s.nombre)}">WhatsApp</a>` : "";
        const tel = s.telefono ? `<a href="tel:${esc(s.telefono)}" aria-label="Llamar a ${esc(s.nombre)}">📞 Llamar</a>` : "";
        const mail = s.correo ? `<a class="alt" href="mailto:${esc(s.correo)}">Correo</a>` : "";
        return `<div class="help-line"><div class="who"><b>${esc(s.nombre)}</b><small>${esc(s.especialidad || "")}${s.horario ? " · " + esc(s.horario) : ""}${s.costo ? " · " + esc(s.costo) : ""}</small></div>${wa}${mail}${tel}</div>`;
    }

    function renderDirectory() {
        const specs = HELP.specialists || [];
        const lines = (HELP.lines || []).filter((l) => !l.urgente);
        slot.innerHTML =
            (specs.length ? `<div class="cx-card"><h2>👩‍⚕️ Especialistas de CORO</h2><p>Personas profesionales que aceptaron atender a la comunidad.</p>${specs.map(specHtml).join("")}</div>` : "") +
            `<div class="cx-card"><h2>📞 Hablar con una persona real, ahora</h2><p>Estos servicios son públicos, atendidos por profesionales y la mayoría son gratuitos.</p>${lines.map(lineHtml).join("")}
             <div class="help-line"><div class="who"><b>Emergencias 911</b><small>Si hay peligro inmediato para ti o para otra persona.</small></div><a href="tel:911" aria-label="Llamar al 911">📞 911</a></div></div>`;
    }

    function addHelpCard(kind) {
        const crisis = kind === "crisis";
        const lines = (HELP.lines || []).filter((l) => crisis ? true : !l.urgente);
        const specs = HELP.specialists || [];
        const div = document.createElement("div");
        div.className = "help-card" + (crisis ? "" : " soft");
        div.setAttribute("role", crisis ? "alert" : "region");
        div.setAttribute("aria-label", crisis ? "Ayuda inmediata" : "Hablar con una persona especialista");
        div.innerHTML = (crisis
            ? `<h3>💛 No estás sola ni solo. Hay personas que quieren ayudarte ahora</h3><p>Por favor llama a uno de estos números. Es gratis y te atiende una persona. Si estás en peligro inmediato, marca el 911.</p>`
            : `<h3>🤝 Puedes hablar con una persona especialista</h3><p>Una persona profesional puede acompañarte mejor que yo. Estos son contactos reales:</p>`)
            + (specs.length && !crisis ? specs.map(specHtml).join("") : "") + lines.map(lineHtml).join("");
        log.appendChild(div); scroll();
    }

    /* ---------- mensajes ---------- */
    function scroll() { log.scrollTop = log.scrollHeight; }
    function bubble(role, text, cls) {
        const d = document.createElement("div");
        d.className = "bubble " + (role === "user" ? "me" : "bot") + (cls ? " " + cls : "");
        d.textContent = text; log.appendChild(d); scroll(); return d;
    }

    function welcome() {
        log.innerHTML = "";
        bubble("assistant", "Hola, soy Cora 💙 Estoy aquí para escucharte, sin juzgar. Soy una inteligencia artificial: no soy psicóloga ni una persona, pero puedo acompañarte y ayudarte a contactar a una persona especialista si lo necesitas.\n\n¿Cómo te sientes hoy?");
        history = [];
    }

    /* ---------- respuestas básicas (sin servidor o sin internet) ---------- */
    const BASIC = [
        { re: /ansied|ansios|nervios|p[aá]nico|angustia|preocup/i, t: "Siento que estés pasando por esa inquietud. Probemos algo pequeño juntas: inhala por la nariz contando 4, sostén 2 y exhala despacio por la boca contando 6. Repítelo 5 veces. ¿Qué es lo que más te preocupa ahora mismo?" },
        { re: /trist|llor|deprim|vac[ií]o|sol[oa]\b|soledad/i, t: "Gracias por contármelo. Sentirse así pesa mucho y no tienes que cargarlo solo o sola. ¿Hay alguien de confianza con quien puedas hablar hoy, aunque sea un mensaje corto? Si esta tristeza dura semanas, hablar con una persona especialista ayuda de verdad." },
        { re: /estr[eé]s|escuela|examen|tarea|trabajo|cansad|agotad/i, t: "Se nota que llevas mucha carga. Prueba esto: escribe en una hoja las 3 cosas más urgentes y haz solo la primera, por 20 minutos, con un descanso después. ¿Qué es lo que más te agobia?" },
        { re: /dormir|insomnio|sue[ñn]o/i, t: "Dormir mal desgasta mucho. Hoy puedes intentar bajar pantallas 30 minutos antes de acostarte y respirar lento. Si pasan varias semanas así, vale la pena consultar a un profesional de la salud." },
        { re: /duelo|muri[oó]|falleci|perd[ií]/i, t: "Lamento mucho tu pérdida. El duelo no tiene prisa ni forma correcta. Puedes contarme sobre esa persona si quieres. Y si el dolor se vuelve muy pesado, una persona especialista puede acompañarte." }
    ];
    function basicReply(text) {
        const hit = BASIC.find((b) => b.re.test(text));
        return hit ? hit.t : "Te escucho. Gracias por confiar en mí para contarlo. ¿Quieres decirme un poco más sobre lo que sientes y desde cuándo?";
    }

    async function ask(text) {
        const be = CORO.backend;
        if (be && be.active && be.active() && be.aiChat) {
            return be.aiChat(history);
        }
        throw new Error("sin servidor");
    }

    async function send(text) {
        text = String(text || "").trim();
        if (!text || busy) { return; }
        busy = true; sendBtn.disabled = true; input.value = ""; autosize();
        bubble("user", text); history.push({ role: "user", content: text });

        const crisisNow = HELP.crisis.test(text);
        const wantsPro = HELP.pro.test(text);
        const typing = bubble("assistant", "Cora está escribiendo…", "typing");

        let reply, flag = null, offline = false;
        try {
            const out = await ask(text);
            reply = out.reply; flag = out.flag;
        } catch (e) {
            offline = true;
            const m = String(e && e.message || "");
            reply = crisisNow
                ? "Lo que me cuentas es muy serio y me importa que estés a salvo. Por favor llama ahora a la Línea de la Vida: 800 911 2000 (gratis, 24 horas). Si estás en peligro, marca el 911. Y si puedes, avisa a alguien cercano para que esté contigo."
                : basicReply(text) + (/429/.test(m) ? "\n\n(Hoy ya llegamos al límite de mensajes del chat.)" : "");
        }
        typing.remove();
        bubble("assistant", reply); history.push({ role: "assistant", content: reply });
        if (offline && !crisisNow) { /* modo básico: sin avisos técnicos */ }

        if (crisisNow || flag === "crisis") { addHelpCard("crisis"); }
        else if (wantsPro || flag === "pro") { addHelpCard("pro"); }

        busy = false; sendBtn.disabled = false; input.focus();
        if (history.length > 24) { history = history.slice(-24); }
    }

    function autosize() { input.style.height = "auto"; input.style.height = Math.min(140, input.scrollHeight) + "px"; }
    input.addEventListener("input", autosize);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
    document.querySelectorAll("[data-quick]").forEach((b) => b.addEventListener("click", () => send(b.getAttribute("data-quick"))));
    document.getElementById("chatClear").addEventListener("click", () => { welcome(); CORO.toast("Conversación borrada", "No se guardó nada de lo que escribiste."); });

    renderDirectory(); welcome();
})();
