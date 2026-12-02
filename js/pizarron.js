/* CORO — Pizarrón de ideas: notas y dibujos de pixeles que se guardan y ve toda la comunidad.
   Con servidor (Supabase) se comparten; sin servidor se guardan solo en este dispositivo. */
(function () {
    "use strict";
    if (!window.CORO || !CORO.isLoggedIn || !CORO.isLoggedIn()) { return; }

    const esc = CORO.esc;
    const be = CORO.backend;
    const online = () => !!(be && be.active && be.active() && be.community && be.community.listBoard);
    const LKEY = "coro_board_local";
    const N = 32;                       // el dibujo es de 32 x 32 pixeles
    const BOARD_W = 1800, BOARD_H = 1200;
    const NOTE_W = 210, DRAW_W = 184;
    const PAL = ["#ffffff", "#1b1b1f", "#7f7f8c", "#e53935", "#fb8c00", "#fdd835", "#43a047", "#00897b",
                 "#1e88e5", "#3949ab", "#8e24aa", "#ec407a", "#8d5524", "#f1c27d", "#b3e5fc", "#c5e1a5"];
    const PAL_NAMES = ["blanco", "negro", "gris", "rojo", "naranja", "amarillo", "verde", "turquesa",
                       "azul", "índigo", "morado", "rosa", "café", "piel", "celeste", "verde claro"];
    const NOTE_COLORS = { amarillo: "#fff176", rosa: "#f8bbd0", azul: "#b3e5fc", verde: "#c8e6c9", naranja: "#ffe0b2", morado: "#e1bee7" };

    const scroller = document.getElementById("pzScroll");
    const board = document.getElementById("pzBoard");
    const note = document.getElementById("pzNote");
    const emptyMsg = document.getElementById("pzEmpty");
    if (!board) { return; }

    let items = [], uid = null, z = 10, dragging = false, modalOpen = false, lastSig = "";

    /* ---------- pestañas ---------- */
    const tabs = document.querySelectorAll("[data-pane]");
    function showPane(id) {
        tabs.forEach((t) => { const on = t.getAttribute("data-pane") === id; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); });
        ["panePz", "paneLista"].forEach((p) => { const el = document.getElementById(p); if (el) { el.hidden = p !== id; } });
        if (id === "panePz") { refresh(true); }
    }
    tabs.forEach((t) => t.addEventListener("click", () => showPane(t.getAttribute("data-pane"))));
    if (location.hash === "#lista") { showPane("paneLista"); }

    /* ---------- guardar / cargar ---------- */
    function localLoad() { try { return JSON.parse(localStorage.getItem(LKEY) || "[]"); } catch (e) { return []; } }
    function localSave() { try { localStorage.setItem(LKEY, JSON.stringify(items)); } catch (e) { /* ok */ } }
    const signature = (arr) => arr.map((i) => i.id + ":" + i.x + ":" + i.y).join("|");

    async function refresh(force) {
        if (dragging || modalOpen) { return; }
        try {
            if (online()) {
                uid = await be.userId();
                items = await be.community.listBoard();
                note.textContent = "El pizarrón es de toda la comunidad CORO: lo que pongas aquí lo ven todas las personas.";
            } else {
                uid = "local"; items = localLoad();
                note.textContent = "Modo sin servidor: tus tarjetas se guardan solo en este dispositivo.";
            }
        } catch (e) {
            uid = uid || "local"; if (!items.length) { items = localLoad(); }
            note.textContent = "No se pudo conectar con el servidor. Mostrando lo último que se guardó en este dispositivo.";
        }
        const sig = signature(items);
        if (force || sig !== lastSig) { lastSig = sig; render(); }
    }

    /* ---------- dibujar una tarjeta ---------- */
    function paintPix(cv, pix) {
        const ctx = cv.getContext("2d");
        for (let i = 0; i < N * N; i++) {
            ctx.fillStyle = PAL[parseInt(pix.charAt(i), 16)] || PAL[0];
            ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
        }
    }

    function canEdit(it) { return it.user_id === uid || CORO.isAdmin(); }

    function render() {
        board.innerHTML = "";
        emptyMsg.hidden = items.length > 0;
        items.forEach((it) => {
            const el = document.createElement("article");
            el.className = "pz-card " + (it.kind === "draw" ? "pz-draw" : "pz-note");
            el.dataset.id = it.id;
            el.style.left = it.x + "px"; el.style.top = it.y + "px";
            const who = esc(it.author_name || "Anónimo"), when = esc(CORO.timeAgo(it.created_at));
            const mine = canEdit(it);
            let inner = "";
            if (it.kind === "draw") {
                inner = `<canvas width="${N}" height="${N}" role="img" aria-label="Dibujo de ${who}${it.body ? ": " + esc(it.body) : ""}"></canvas>` +
                        (it.body ? `<p class="pz-text">${esc(it.body)}</p>` : "");
            } else {
                el.style.background = NOTE_COLORS[it.color] || NOTE_COLORS.amarillo;
                inner = `<p class="pz-text">${esc(it.body)}</p>`;
            }
            el.innerHTML =
                `<div class="pz-head">${mine ? `<button type="button" class="pz-move" aria-label="Mover esta tarjeta de ${who}. Con el dedo o las flechas del teclado." title="Mover">✥</button>` : "<span></span>"}` +
                `${mine ? `<button type="button" class="pz-del" aria-label="Eliminar esta tarjeta de ${who}" title="Eliminar">🗑</button>` : ""}</div>` +
                inner + `<div class="pz-who">${who} · ${when}</div>`;
            if (it.kind === "draw") { paintPix(el.querySelector("canvas"), it.pix); }
            board.appendChild(el);
        });
    }

    /* ---------- mover tarjetas (dedo, mouse o flechas) ---------- */
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const itemById = (id) => items.find((i) => i.id === id);
    const saveTimers = {};
    function persistMove(it) {
        if (!online()) { localSave(); return; }
        clearTimeout(saveTimers[it.id]);
        saveTimers[it.id] = setTimeout(() => {
            be.community.moveBoard(it.id, it.x, it.y).catch(() => CORO.toast("No se pudo guardar la posición", "Revisa tu conexión."));
        }, 400);
    }
    function setPos(el, it, x, y) {
        it.x = clamp(Math.round(x), 0, BOARD_W - (it.kind === "draw" ? DRAW_W : NOTE_W));
        it.y = clamp(Math.round(y), 0, BOARD_H - 200);
        el.style.left = it.x + "px"; el.style.top = it.y + "px";
    }

    board.addEventListener("pointerdown", (e) => {
        const h = e.target.closest(".pz-move");
        if (!h) { return; }
        const el = h.closest(".pz-card"), it = itemById(el.dataset.id);
        if (!it) { return; }
        e.preventDefault();
        dragging = true; el.classList.add("lift"); el.style.zIndex = ++z;
        const sx = e.clientX, sy = e.clientY, ox = it.x, oy = it.y, sl = scroller.scrollLeft, st = scroller.scrollTop;
        try { h.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
        const move = (ev) => {
            // si el pizarrón se desplazó mientras arrastras, se suma
            setPos(el, it, ox + (ev.clientX - sx) + (scroller.scrollLeft - sl), oy + (ev.clientY - sy) + (scroller.scrollTop - st));
            const r = scroller.getBoundingClientRect(), edge = 40;
            if (ev.clientX > r.right - edge) { scroller.scrollLeft += 14; } else if (ev.clientX < r.left + edge) { scroller.scrollLeft -= 14; }
            if (ev.clientY > r.bottom - edge) { scroller.scrollTop += 14; } else if (ev.clientY < r.top + edge) { scroller.scrollTop -= 14; }
        };
        const up = () => {
            h.removeEventListener("pointermove", move); h.removeEventListener("pointerup", up); h.removeEventListener("pointercancel", up);
            dragging = false; el.classList.remove("lift"); lastSig = signature(items); persistMove(it);
        };
        h.addEventListener("pointermove", move); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
    });

    board.addEventListener("keydown", (e) => {
        const h = e.target.closest(".pz-move");
        if (!h) { return; }
        const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
        if (!d) { return; }
        e.preventDefault();
        const el = h.closest(".pz-card"), it = itemById(el.dataset.id);
        setPos(el, it, it.x + d[0], it.y + d[1]); lastSig = signature(items); persistMove(it);
    });

    board.addEventListener("click", async (e) => {
        const b = e.target.closest(".pz-del");
        if (!b) { return; }
        const id = b.closest(".pz-card").dataset.id;
        const ok = await CORO.confirm("¿Eliminar esta tarjeta del pizarrón? Se borrará para todas las personas.", { ok: "Eliminar" });
        if (!ok) { return; }
        try {
            if (online()) { await be.community.deleteBoard(id); }
            items = items.filter((i) => i.id !== id); if (!online()) { localSave(); }
            lastSig = signature(items); render();
        } catch (err) { CORO.toast("No se pudo eliminar", "Intenta de nuevo."); }
    });

    /* ---------- crear tarjetas ---------- */
    function spot(w) {
        return { x: clamp(scroller.scrollLeft + 24 + Math.floor(Math.random() * 90), 0, BOARD_W - w),
                 y: clamp(scroller.scrollTop + 24 + Math.floor(Math.random() * 70), 0, BOARD_H - 200) };
    }
    async function addItem(row) {
        row.author_name = localStorage.getItem("coro_profile_name") || "Usuario CORO";
        if (online()) {
            const saved = await be.community.addBoard(row);
            items.push(saved);
        } else {
            items.push(Object.assign({ id: CORO.makeId ? CORO.makeId() : String(Date.now()), user_id: "local", created_at: new Date().toISOString() }, row));
            localSave();
        }
        lastSig = signature(items); render();
        const last = board.lastElementChild; if (last) { last.style.zIndex = ++z; }
    }
    function friendly(err) {
        const m = String((err && err.message) || "");
        if (/60 tarjetas/.test(m)) { return "Llegaste al máximo de 60 tarjetas. Borra alguna para poner otra."; }
        if (/board_items|relation|does not exist/.test(m)) { return "Falta crear la tabla del pizarrón en Supabase (archivo pizarron.sql)."; }
        return "Revisa tu conexión e inténtalo otra vez.";
    }

    /* ---------- ventanas (nota y dibujo) ---------- */
    function openModal(html, onReady) {
        modalOpen = true;
        const back = document.createElement("div");
        back.className = "pz-modal";
        back.innerHTML = `<div class="pz-box" role="dialog" aria-modal="true">${html}</div>`;
        document.body.appendChild(back);
        const box = back.firstElementChild;
        const prev = document.activeElement;
        const close = () => { back.remove(); modalOpen = false; if (prev && prev.focus) { prev.focus(); } };
        back.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); } });
        back.addEventListener("pointerdown", (e) => { if (e.target === back) { close(); } });
        onReady(box, close);
        const f = box.querySelector("textarea,input,button"); if (f) { f.focus(); }
        return close;
    }

    document.getElementById("pzAddNote").addEventListener("click", () => {
        openModal(`
            <h2 id="pzNoteT">📝 Nueva nota</h2>
            <label class="form-field"><span>Escribe tu idea o comentario</span><textarea id="pzNoteText" maxlength="400" rows="4" placeholder="Ej.: Me gustaría poder poner fotos en los comentarios"></textarea></label>
            <div class="pz-count" id="pzNoteCount">0 / 400</div>
            <div class="pz-colors" role="radiogroup" aria-label="Color de la nota">
                ${Object.keys(NOTE_COLORS).map((k, i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="pz-sw${i === 0 ? " on" : ""}" data-c="${k}" aria-label="${k}" style="background:${NOTE_COLORS[k]}"></button>`).join("")}
            </div>
            <div class="pz-actions"><button type="button" class="btn" data-x>Cancelar</button><button type="button" class="btn btn-primary" data-ok>Pegar en el pizarrón</button></div>`,
        (box, close) => {
            let color = "amarillo";
            const ta = box.querySelector("#pzNoteText"), cnt = box.querySelector("#pzNoteCount");
            ta.addEventListener("input", () => { cnt.textContent = ta.value.length + " / 400"; });
            box.querySelector(".pz-colors").addEventListener("click", (e) => {
                const b = e.target.closest("[data-c]"); if (!b) { return; }
                color = b.dataset.c;
                box.querySelectorAll(".pz-sw").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
            });
            box.querySelector("[data-x]").addEventListener("click", close);
            box.querySelector("[data-ok]").addEventListener("click", async (e) => {
                const text = ta.value.trim();
                if (!text) { CORO.toast("Falta el texto", "Escribe algo en la nota."); ta.focus(); return; }
                e.target.disabled = true;
                try { const p = spot(NOTE_W); await addItem({ kind: "note", body: text.slice(0, 400), color, x: p.x, y: p.y }); close(); CORO.toast("Nota pegada", "Ya la ve toda la comunidad."); }
                catch (err) { CORO.toast("No se pudo guardar", friendly(err)); e.target.disabled = false; }
            });
        });
    });

    document.getElementById("pzAddDraw").addEventListener("click", () => {
        openModal(`
            <h2>🎨 Dibuja con pixeles</h2>
            <div class="pz-ed">
                <div class="pz-cvwrap" id="pzCvWrap"><canvas id="pzCv" width="${N}" height="${N}" aria-label="Lienzo de dibujo de ${N} por ${N} pixeles" tabindex="0"></canvas></div>
                <div class="pz-tools">
                    <div class="pz-row" role="radiogroup" aria-label="Herramienta">
                        <button type="button" class="pz-tool on" data-t="pen" role="radio" aria-checked="true">✏️ Lápiz</button>
                        <button type="button" class="pz-tool" data-t="erase" role="radio" aria-checked="false">🧽 Borrador</button>
                        <button type="button" class="pz-tool" data-t="fill" role="radio" aria-checked="false">🪣 Rellenar</button>
                    </div>
                    <div class="pz-pal" id="pzPal" role="radiogroup" aria-label="Colores">
                        ${PAL.map((c, i) => `<button type="button" role="radio" aria-checked="${i === 1}" class="pz-sw${i === 1 ? " on" : ""}" data-i="${i}" aria-label="${PAL_NAMES[i]}" style="background:${c}"></button>`).join("")}
                    </div>
                    <div class="pz-row">
                        <button type="button" class="btn" data-undo>↩️ Deshacer</button>
                        <button type="button" class="btn" data-clear>🗑 Limpiar</button>
                        <button type="button" class="btn" data-grid aria-pressed="true">▦ Cuadrícula</button>
                    </div>
                    <label class="form-field"><span>Texto corto (opcional)</span><input type="text" id="pzCap" maxlength="40" autocomplete="off" placeholder="Ej.: Mi idea de logo"></label>
                </div>
            </div>
            <div class="pz-actions"><button type="button" class="btn" data-x>Cancelar</button><button type="button" class="btn btn-primary" data-ok>Pegar en el pizarrón</button></div>`,
        (box, close) => {
            const cv = box.querySelector("#pzCv"), ctx = cv.getContext("2d"), wrap = box.querySelector("#pzCvWrap");
            let px = new Array(N * N).fill(0), tool = "pen", col = 1, down = false, last = null, undo = [];
            const draw = () => { px.forEach((v, i) => { ctx.fillStyle = PAL[v]; ctx.fillRect(i % N, Math.floor(i / N), 1, 1); }); };
            const snap = () => { undo.push(px.slice()); if (undo.length > 40) { undo.shift(); } };
            draw();

            const cell = (e) => {
                const r = cv.getBoundingClientRect();
                return { x: clamp(Math.floor((e.clientX - r.left) / r.width * N), 0, N - 1), y: clamp(Math.floor((e.clientY - r.top) / r.height * N), 0, N - 1) };
            };
            const put = (x, y) => { px[y * N + x] = tool === "erase" ? 0 : col; };
            const line = (a, b) => {                          // une dos puntos para que no queden huecos al dibujar rápido
                let x0 = a.x, y0 = a.y; const dx = Math.abs(b.x - x0), dy = -Math.abs(b.y - y0), sx = x0 < b.x ? 1 : -1, sy = y0 < b.y ? 1 : -1;
                let err = dx + dy;
                for (;;) { put(x0, y0); if (x0 === b.x && y0 === b.y) { break; } const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
            };
            const fill = (x, y) => {
                const target = px[y * N + x], to = tool === "erase" ? 0 : col; if (target === to) { return; }
                const st = [[x, y]];
                while (st.length) {
                    const [cx, cy] = st.pop();
                    if (cx < 0 || cy < 0 || cx >= N || cy >= N || px[cy * N + cx] !== target) { continue; }
                    px[cy * N + cx] = to; st.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
                }
            };
            cv.addEventListener("pointerdown", (e) => {
                e.preventDefault(); const c = cell(e); snap();
                if (tool === "fill") { fill(c.x, c.y); draw(); return; }
                down = true; last = c; line(c, c); draw();
                try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
            });
            cv.addEventListener("pointermove", (e) => { if (!down) { return; } const c = cell(e); line(last, c); last = c; draw(); });
            const end = () => { down = false; last = null; };
            cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);

            box.querySelector(".pz-row[role=radiogroup]").addEventListener("click", (e) => {
                const b = e.target.closest("[data-t]"); if (!b) { return; }
                tool = b.dataset.t;
                box.querySelectorAll(".pz-tool").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
            });
            box.querySelector("#pzPal").addEventListener("click", (e) => {
                const b = e.target.closest("[data-i]"); if (!b) { return; }
                col = +b.dataset.i; if (tool === "erase") { tool = "pen"; box.querySelectorAll(".pz-tool").forEach((x) => { const on = x.dataset.t === "pen"; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); }); }
                box.querySelectorAll("#pzPal .pz-sw").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
            });
            box.querySelector("[data-undo]").addEventListener("click", () => { if (undo.length) { px = undo.pop(); draw(); } });
            box.querySelector("[data-clear]").addEventListener("click", () => { snap(); px.fill(0); draw(); });
            const gb = box.querySelector("[data-grid]");
            gb.addEventListener("click", () => { const on = wrap.classList.toggle("nogrid"); gb.setAttribute("aria-pressed", !on); });

            box.querySelector("[data-x]").addEventListener("click", close);
            box.querySelector("[data-ok]").addEventListener("click", async (e) => {
                if (px.every((v) => v === 0)) { CORO.toast("El dibujo está vacío", "Dibuja algo antes de pegarlo."); return; }
                e.target.disabled = true;
                const cap = box.querySelector("#pzCap").value.trim().slice(0, 40);
                try {
                    const p = spot(DRAW_W);
                    await addItem({ kind: "draw", pix: px.map((v) => v.toString(16)).join(""), body: cap || null, color: "amarillo", x: p.x, y: p.y });
                    close(); CORO.toast("Dibujo pegado", "Ya lo ve toda la comunidad.");
                } catch (err) { CORO.toast("No se pudo guardar", friendly(err)); e.target.disabled = false; }
            });
        });
    });

    /* ---------- arranque y actualización ---------- */
    refresh(true);
    setInterval(() => { if (!document.hidden && !document.getElementById("panePz").hidden) { refresh(false); } }, 12000);
})();
