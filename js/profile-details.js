/* CORO — Mi perfil y privacidad: datos extra y quién ve cada uno (todos / amigos / amigos específicos / solo yo).
   Con servidor se guardan en profile_details; sin servidor, solo en este dispositivo. */
(function (global) {
    "use strict";
    const C = global.CORO;
    if (!C || !C.isLoggedIn || !C.isLoggedIn()) { return; }
    const esc = C.esc, be = C.backend;
    const online = () => !!(be && be.active && be.active() && be.profileDetails);
    const LKEY = "coro_profile_details";
    const FIELDS = [
        { k: "full_name", label: "Nombre completo", type: "text", max: 80, ph: "Como quieres que te conozcan" },
        { k: "age", label: "Edad", type: "number", ph: "Ej. 21" },
        { k: "occupation", label: "A qué te dedicas", type: "text", max: 80, ph: "Estudiante, diseñadora, ..." },
        { k: "city", label: "Dónde vives", type: "text", max: 80, ph: "Ciudad o región (no pongas tu dirección)" },
        { k: "pronouns", label: "Pronombres", type: "text", max: 30, ph: "Ej. ella, él, elle" },
        { k: "about", label: "Sobre mí", type: "area", max: 500, ph: "Cuenta algo de ti" },
        { k: "interests", label: "Gustos y etiquetas", type: "tags" }
    ];
    const LEVELS = [["me", "🔒 Solo yo"], ["some", "👥 Amigos específicos"], ["friends", "🤝 Todos mis amigos"], ["all", "🌎 Todos en CORO"]];
    const LVL_TXT = { me: "solo tú", some: "solo los amigos que elijas", friends: "tus amigos", all: "todas las personas de CORO" };

    let data = { vis: {}, allow: {}, interests: [] };
    const mount = document.getElementById("profileDetailsMount");

    async function load() {
        let row = null;
        try { if (online()) { row = await be.profileDetails.get(); } } catch (e) { row = null; }
        if (!row) { try { row = JSON.parse(localStorage.getItem(LKEY) || "null"); } catch (e) { row = null; } }
        data = Object.assign({ vis: {}, allow: {}, interests: [] }, row || {});
        data.vis = data.vis || {}; data.allow = data.allow || {}; data.interests = Array.isArray(data.interests) ? data.interests : [];
    }
    function friendsList() { try { return (C.friends && C.friends.friends && C.friends.friends()) || []; } catch (e) { return []; } }

    function render() {
        if (!mount) { return; }
        const fr = friendsList();
        mount.innerHTML = `
            <div class="pd-note" role="note"><b>Tú decides.</b> Cada dato empieza en <b>🔒 Solo yo</b>. Elige quién puede verlo: nadie, amigos específicos, todos tus amigos o todo CORO. Tu correo nunca se muestra. Puedes cambiar o borrar todo cuando quieras.</div>
            <form id="pdForm" class="pd-form" novalidate>
            ${FIELDS.map((f) => `
                <div class="pd-field" data-k="${f.k}">
                    <label class="pd-label" for="pd_${f.k}">${f.label}</label>
                    ${f.type === "area" ? `<textarea id="pd_${f.k}" maxlength="${f.max}" rows="3" placeholder="${esc(f.ph || "")}">${esc(data[f.k] || "")}</textarea>`
                    : f.type === "tags" ? `<div class="pd-tags" id="pd_tags"></div><div class="pd-tagadd"><input id="pd_${f.k}" type="text" maxlength="24" placeholder="Escribe un gusto y pulsa Enter (máx. 15)"><button type="button" id="pdAddTag">Agregar</button></div>`
                    : `<input id="pd_${f.k}" type="${f.type === "number" ? "number" : "text"}" ${f.type === "number" ? 'min="13" max="120" inputmode="numeric"' : `maxlength="${f.max}"`} placeholder="${esc(f.ph || "")}" value="${esc(data[f.k] == null ? "" : data[f.k])}">`}
                    <div class="pd-vis"><label for="vis_${f.k}">¿Quién lo ve?</label>
                        <select id="vis_${f.k}" data-vis="${f.k}">${LEVELS.map((l) => `<option value="${l[0]}" ${((data.vis[f.k] || "me") === l[0]) ? "selected" : ""}>${l[1]}</option>`).join("")}</select></div>
                    <div class="pd-some" data-some="${f.k}" hidden></div>
                </div>`).join("")}
                <div class="pd-actions"><button type="submit" class="btn-primary">Guardar perfil</button><button type="button" id="pdPreview" class="btn-ghost">👁 Ver cómo me ve un amigo</button></div>
                <p id="pdMsg" class="pd-msg" role="status" aria-live="polite"></p>
            </form>`;
        FIELDS.forEach((f) => someBox(f.k, fr));
        drawTags();
        mount.querySelectorAll("[data-vis]").forEach((s) => s.addEventListener("change", () => { data.vis[s.dataset.vis] = s.value; someBox(s.dataset.vis, fr); }));
        const ti = document.getElementById("pd_interests");
        const addTag = () => { const v = ti.value.trim().replace(/^#/, "").slice(0, 24); if (!v) { return; } if (data.interests.length >= 15) { msg("Máximo 15 etiquetas."); return; } if (!data.interests.some((x) => x.toLowerCase() === v.toLowerCase())) { data.interests.push(v); } ti.value = ""; drawTags(); };
        ti.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } });
        document.getElementById("pdAddTag").addEventListener("click", addTag);
        document.getElementById("pdForm").addEventListener("submit", (e) => { e.preventDefault(); save(); });
        document.getElementById("pdPreview").addEventListener("click", preview);
    }
    function msg(t) { const m = document.getElementById("pdMsg"); if (m) { m.textContent = t; } }
    function drawTags() {
        const box = document.getElementById("pd_tags"); if (!box) { return; }
        box.innerHTML = data.interests.map((t, i) => `<span class="pd-tag">#${esc(t)}<button type="button" data-rm="${i}" aria-label="Quitar ${esc(t)}">×</button></span>`).join("") || '<small class="pd-empty">Aún no agregas gustos.</small>';
        box.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { data.interests.splice(+b.dataset.rm, 1); drawTags(); }));
    }
    function someBox(k, fr) {
        const box = mount.querySelector('[data-some="' + k + '"]'); if (!box) { return; }
        const on = (data.vis[k] || "me") === "some"; box.hidden = !on; if (!on) { return; }
        if (!fr.length) { box.innerHTML = '<small>Aún no tienes amigos en CORO. Cuando agregues, podrás elegirlos aquí.</small>'; return; }
        const sel = new Set((data.allow[k] || []).map(String));
        box.innerHTML = '<small>Elige quién puede verlo:</small>' + fr.map((u) => `<label class="pd-chk"><input type="checkbox" value="${esc(u.id)}" ${sel.has(String(u.id)) ? "checked" : ""}> ${esc(u.name)}</label>`).join("");
        box.querySelectorAll("input").forEach((c) => c.addEventListener("change", () => { data.allow[k] = [...box.querySelectorAll("input:checked")].map((x) => x.value); }));
    }
    function collect() {
        const row = { vis: {}, allow: {}, interests: data.interests.slice(0, 15) };
        FIELDS.forEach((f) => {
            row.vis[f.k] = data.vis[f.k] || "me";
            if (row.vis[f.k] === "some") { row.allow[f.k] = data.allow[f.k] || []; }
            if (f.type === "tags") { return; }
            const v = document.getElementById("pd_" + f.k).value.trim();
            row[f.k] = f.type === "number" ? (v ? Math.max(13, Math.min(120, parseInt(v, 10) || 0)) || null : null) : (v || null);
        });
        return row;
    }
    async function save() {
        const row = collect(); msg("Guardando…");
        try { localStorage.setItem(LKEY, JSON.stringify(row)); } catch (e) { /* ok */ }
        try {
            if (online()) { await be.profileDetails.save(Object.assign({}, row)); msg("✓ Guardado. Solo se muestra lo que elegiste."); }
            else { msg("✓ Guardado en este dispositivo (sin conexión al servidor)."); }
            C.toast && C.toast("Perfil guardado", "Revisa «Ver cómo me ve un amigo».");
        } catch (e) { msg("No se pudo guardar en el servidor. Revisa que ya corriste perfil-privado.sql en Supabase."); }
    }
    function preview() {
        const row = collect(), parts = [];
        FIELDS.forEach((f) => {
            const l = row.vis[f.k], v = f.type === "tags" ? row.interests.map((t) => "#" + t).join(" ") : row[f.k];
            if (v == null || v === "" ) { return; }
            const shown = l === "all" || l === "friends" || (l === "some" && (row.allow[f.k] || []).length);
            parts.push(`<li class="${shown ? "on" : "off"}"><b>${f.label}:</b> ${shown ? esc(v) : "<i>oculto</i>"} <small>(${LVL_TXT[l]})</small></li>`);
        });
        C.sheet && C.sheet({ title: "Así te ve un amigo", cancel: "Cerrar", build: (c) => { const d = document.createElement("div"); d.innerHTML = `<ul class="pd-prev">${parts.join("") || "<li>Aún no llenas datos.</li>"}</ul><p class="pd-hint">Un amigo ve lo marcado como «Todos mis amigos» o «Todos en CORO», y lo de «Amigos específicos» solo si lo elegiste a él o ella.</p>`; c.appendChild(d); } });
    }

    /* ---------- ver perfil de otra persona ---------- */
    async function viewOf(u) {
        let d = null;
        try { if (online()) { d = await be.profileDetails.view(u.id); } } catch (e) { d = null; }
        d = d || {};
        const rows = FIELDS.filter((f) => d[f.k] != null && d[f.k] !== "" && !(Array.isArray(d[f.k]) && !d[f.k].length))
            .map((f) => `<li><b>${f.label}:</b> ${f.type === "tags" ? d[f.k].map((t) => "#" + esc(t)).join(" ") : esc(d[f.k])}</li>`).join("");
        const html = `<p><b>${esc(u.name)}</b> <small>@${esc(u.handle || "")}</small></p>${rows ? `<ul class="pd-prev">${rows}</ul>` : '<p class="pd-hint">Esta persona no comparte más datos contigo por ahora.</p>'}`;
        C.sheet && C.sheet({ title: "Perfil", cancel: "Cerrar", build: (c) => { const d = document.createElement("div"); d.innerHTML = html; c.appendChild(d); } });
    }
    C.profileView = viewOf;

    if (mount) { load().then(render); }
})(window);
