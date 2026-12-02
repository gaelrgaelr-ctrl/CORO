/* CORO Conecta — solicitar o donar equipos. Los datos personales solo los ve la persona que los envía y el administrador. */
(function () {
    "use strict";
    if (!CORO.initShell()) { return; }
    const esc = CORO.esc, be = CORO.backend;
    const online = () => !!(be && be.active && be.active() && be.community);
    const LKEY = "coro_conecta_local";
    let kind = "solicitud";

    const form = document.getElementById("eqForm");
    const tabs = document.querySelectorAll("[data-kind]");
    const mineBox = document.getElementById("myReqs");

    function setKind(k) {
        kind = k;
        tabs.forEach((t) => { const on = t.getAttribute("data-kind") === k; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); });
        document.getElementById("eqTitle").textContent = k === "solicitud" ? "Solicitar un equipo" : "Donar un equipo";
        document.getElementById("eqWhyLabel").firstElementChild.textContent = k === "solicitud" ? "¿Para qué lo necesitan? (estudio, trabajo, comunidad…)" : "Estado del equipo (¿funciona? ¿tiene cargador?)";
        document.getElementById("eqPlaceLabel").firstElementChild.textContent = k === "solicitud" ? "Comunidad o localidad donde se usaría" : "Ciudad o localidad donde está";
    }
    tabs.forEach((t) => t.addEventListener("click", () => setKind(t.getAttribute("data-kind"))));

    function localList() { try { return JSON.parse(localStorage.getItem(LKEY) || "[]"); } catch (e) { return []; } }

    async function renderMine() {
        let rows = [];
        try { rows = online() ? await be.community.myEquipment() : localList(); } catch (e) { rows = []; }
        if (!rows.length) { mineBox.innerHTML = '<p class="empty-state">Aún no has enviado nada.</p>'; return; }
        const ST = { nuevo: "Recibido", "en revision": "En revisión", aprobado: "Aprobado", entregado: "Entregado", rechazado: "No aprobado" };
        mineBox.innerHTML = rows.map((r) => `<div class="help-line"><div class="who"><b>${r.kind === "donacion" ? "Donación" : "Solicitud"}: ${esc(r.item)}</b><small>${esc(ST[r.status] || "Recibido")} · ${esc(CORO.timeAgo(r.created_at))}</small></div></div>`).join("");
    }

    async function stats() {
        const set = (id, n) => { const e = document.getElementById(id); if (e) { e.textContent = n; } };
        try {
            if (online()) { const s = await be.community.equipmentStats(); set("kReq", s.solicitudes || 0); set("kDon", s.donaciones || 0); set("kDel", s.entregados || 0); return; }
        } catch (e) { /* ok */ }
        const l = localList(); set("kReq", l.filter((r) => r.kind === "solicitud").length); set("kDon", l.filter((r) => r.kind === "donacion").length); set("kDel", 0);
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const row = {
            kind, item: form.item.value, quantity: Math.max(1, Math.min(50, parseInt(form.quantity.value, 10) || 1)),
            detail: form.detail.value.trim().slice(0, 600), place: form.place.value.trim().slice(0, 120),
            contact: form.contact.value.trim().slice(0, 120), consent: form.consent.checked
        };
        if (!row.item) { CORO.toast("Falta el equipo", "Elige qué equipo es."); return; }
        if (row.contact.length < 5) { CORO.toast("Falta un contacto", "Escribe un teléfono o correo para poder responderte."); return; }
        if (!row.consent) { CORO.toast("Falta tu permiso", "Marca la casilla para que podamos usar tus datos solo para esto."); return; }
        const btn = form.querySelector("[type=submit]"); btn.disabled = true;
        try {
            if (online()) { await be.community.sendEquipment(row); }
            else { const l = localList(); l.unshift(Object.assign({ id: String(Date.now()), status: "nuevo", created_at: new Date().toISOString() }, row)); localStorage.setItem(LKEY, JSON.stringify(l.slice(0, 50))); }
            form.reset(); document.getElementById("eqDone").hidden = false; document.getElementById("eqDone").scrollIntoView({ behavior: "smooth", block: "center" });
            renderMine(); stats();
        } catch (err) { CORO.toast("No se pudo enviar", "Revisa tu conexión e inténtalo otra vez."); }
        btn.disabled = false;
    });

    setKind("solicitud"); renderMine(); stats();
})();
