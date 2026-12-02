/* CORO — Lluvia de ideas: personas usuarias y equipo proponen mejoras y votan.
   Con servidor (Supabase) se comparten con todas las personas; sin servidor se guardan en este dispositivo. */
(function () {
    "use strict";
    if (!CORO.initShell()) { return; }

    const esc = CORO.esc;
    const be = CORO.backend;
    const online = () => !!(be && be.active && be.active() && be.community);
    const LKEY = "coro_ideas_local";
    const CATS = { funciones: "⚙️ Funciones", diseno: "🎨 Diseño", accesibilidad: "♿ Accesibilidad", idiomas: "🌎 Idiomas", seguridad: "🔒 Seguridad", apoyo: "🫶 Apoyo", otra: "💡 Otra" };
    const STAT = { nueva: "Nueva", "en revision": "En revisión", planeada: "Planeada", hecha: "¡Hecha!" };

    const list = document.getElementById("ideaList");
    const form = document.getElementById("ideaForm");
    const empty = document.getElementById("ideaEmpty");
    const modeNote = document.getElementById("modeNote");
    let ideas = [], votes = [], uid = null, filter = "todas", sortBy = "votos";

    function localLoad() { try { const d = JSON.parse(localStorage.getItem(LKEY) || "{}"); return { ideas: d.ideas || [], votes: d.votes || [] }; } catch (e) { return { ideas: [], votes: [] }; } }
    function localSave() { try { localStorage.setItem(LKEY, JSON.stringify({ ideas, votes })); } catch (e) { /* ok */ } }

    async function load() {
        if (online()) {
            try {
                uid = await be.userId();
                const r = await be.community.listIdeas(); ideas = r.ideas; votes = r.votes;
                modeNote.textContent = "Las ideas se comparten con toda la comunidad CORO.";
            } catch (e) { const l = localLoad(); ideas = l.ideas; votes = l.votes; uid = "local"; modeNote.textContent = "No se pudo conectar. Mostrando ideas guardadas en este dispositivo."; }
        } else { const l = localLoad(); ideas = l.ideas; votes = l.votes; uid = "local"; modeNote.textContent = "Modo sin servidor: tus ideas se guardan solo en este dispositivo."; }
        render();
    }

    function votesOf(id) { return votes.filter((v) => v.idea_id === id).length; }
    function mine(id) { return votes.some((v) => v.idea_id === id && v.user_id === uid); }

    function render() {
        let rows = ideas.slice();
        if (filter !== "todas") { rows = rows.filter((i) => i.category === filter || (filter === "equipo" && i.role === "equipo")); }
        rows.sort((a, b) => sortBy === "votos" ? (votesOf(b.id) - votesOf(a.id)) || (new Date(b.created_at) - new Date(a.created_at)) : new Date(b.created_at) - new Date(a.created_at));
        empty.hidden = rows.length > 0;
        list.innerHTML = rows.map((i) => {
            const v = votesOf(i.id), on = mine(i.id), can = i.user_id === uid || CORO.isAdmin();
            return `<article class="idea" data-id="${esc(i.id)}">
              <div class="vote"><button type="button" class="${on ? "on" : ""}" data-vote="${esc(i.id)}" aria-pressed="${on}" aria-label="${on ? "Quitar mi voto" : "Votar"} por la idea: ${esc(i.title)}">👍</button><b aria-label="${v} votos">${v}</b></div>
              <div style="flex:1;min-width:0"><h3>${esc(i.title)}</h3><p>${esc(i.body)}</p>
              <div class="meta"><span class="badge">${esc(CATS[i.category] || CATS.otra)}</span>${i.role === "equipo" ? '<span class="badge team">Equipo CORO</span>' : ""}<span class="badge">${esc(STAT[i.status] || "Nueva")}</span><span>${esc(i.author_name || "Anónimo")} · ${esc(CORO.timeAgo(i.created_at))}</span>${can ? `<button type="button" class="btn" data-del="${esc(i.id)}" style="min-height:36px;padding:0 12px;font-size:12px">Eliminar</button>` : ""}</div></div></article>`;
        }).join("");
    }

    list.addEventListener("click", async (e) => {
        const vb = e.target.closest("[data-vote]"), db = e.target.closest("[data-del]");
        if (vb) {
            const id = vb.getAttribute("data-vote"), had = mine(id);
            try {
                if (online()) { had ? await be.community.unvote(id, uid) : await be.community.vote(id, uid); }
                if (had) { votes = votes.filter((v) => !(v.idea_id === id && v.user_id === uid)); } else { votes.push({ idea_id: id, user_id: uid }); }
                if (!online()) { localSave(); }
                render();
            } catch (err) { CORO.toast("No se pudo votar", "Intenta de nuevo en un momento."); }
        } else if (db) {
            const id = db.getAttribute("data-del");
            const ok = await CORO.confirm("¿Eliminar esta idea? Se borrará para todas las personas.", { ok: "Eliminar" });
            if (!ok) { return; }
            try { if (online()) { await be.community.deleteIdea(id); } ideas = ideas.filter((i) => i.id !== id); votes = votes.filter((v) => v.idea_id !== id); if (!online()) { localSave(); } render(); }
            catch (err) { CORO.toast("No se pudo eliminar", "Intenta de nuevo."); }
        }
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = form.title.value.trim(), body = form.body.value.trim();
        if (title.length < 3 || body.length < 5) { CORO.toast("Falta un poco", "Escribe un título y cuéntanos tu idea."); return; }
        const row = { title: title.slice(0, 80), body: body.slice(0, 600), category: form.category.value, role: form.role.value, author_name: localStorage.getItem("coro_profile_name") || "Usuario CORO" };
        const btn = form.querySelector("[type=submit]"); btn.disabled = true;
        try {
            if (online()) { const saved = await be.community.addIdea(row); ideas.unshift(saved); }
            else { ideas.unshift(Object.assign({ id: CORO.makeId ? CORO.makeId() : String(Date.now()), user_id: "local", status: "nueva", created_at: new Date().toISOString() }, row)); localSave(); }
            form.reset(); render(); CORO.toast("¡Gracias por tu idea!", "Ya aparece en la lista para que la comunidad la vote.");
        } catch (err) { CORO.toast("No se pudo enviar", "Revisa tu conexión e inténtalo otra vez."); }
        btn.disabled = false;
    });

    document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
        filter = b.getAttribute("data-filter");
        document.querySelectorAll("[data-filter]").forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b); });
        render();
    }));
    document.getElementById("sortSel").addEventListener("change", (e) => { sortBy = e.target.value; render(); });
    load();
})();
