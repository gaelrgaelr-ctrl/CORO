/* ==================================================
   CORO — MODERACIÓN (panel de reportes, solo administradores)
   Remoto: tabla reports de Supabase. Sin conexión: reportes del navegador.
================================================== */

document.addEventListener("DOMContentLoaded", async () => {

    if (!CORO.initShell()) {
        return;
    }

    const LOCAL_KEY = "coro_reports_local";

    const TYPE = {
        post: { label: "📝 Publicación", table: "posts", del: "deletePost" },
        comment: { label: "💬 Comentario", table: "comments", del: "deleteComment" },
        thought: { label: "💭 Pensamiento", table: "thoughts", del: "deleteThought" },
        lesson_comment: { label: "📚 Opinión en Aprendemos", table: "lesson_comments", del: "deleteLessonComment" }
    };

    const SB = (CORO.backend && CORO.backend.active && CORO.backend.active()) ? CORO.backend : null;

    const denied = document.getElementById("denied");
    const panel = document.getElementById("panel");
    const chips = document.getElementById("statusChips");
    const listBox = document.getElementById("reportList");
    const emptyBox = document.getElementById("reportEmpty");

    let reports = [];
    let filter = "open";

    function readLocal() {
        const list = CORO.readJSON(LOCAL_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    async function isAdmin() {
        if (CORO.isAdmin()) { return true; }
        if (!SB) { return false; }
        try {
            const p = await SB.getProfile();
            if (p && p.is_admin) {
                sessionStorage.setItem("coro_is_admin", "true");
                return true;
            }
        } catch (error) { /* sin conexión */ }
        return false;
    }

    async function load() {
        try {
            reports = SB ? (await SB.social.listReports()) || [] : readLocal();
        } catch (error) {
            reports = [];
            CORO.toast("No se pudieron cargar los reportes", "Revisa tu conexión.");
        }
    }

    async function setStatus(report, resolution) {
        if (SB) {
            await SB.social.resolveReport(report.id, resolution);
        } else {
            const all = readLocal();
            const found = all.find((r) => r.id === report.id);
            if (found) { found.status = "resolved"; found.resolution = resolution; }
            CORO.writeJSON(LOCAL_KEY, all);
        }
        report.status = "resolved";
        report.resolution = resolution;
    }

    function renderChips() {
        const open = reports.filter((r) => r.status === "open").length;
        const done = reports.length - open;
        chips.innerHTML = "";

        [["open", `Pendientes (${open})`], ["resolved", `Resueltos (${done})`]].forEach(([key, label]) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "chip" + (key === filter ? " active" : "");
            b.textContent = label;
            b.setAttribute("aria-pressed", String(key === filter));
            b.addEventListener("click", () => { filter = key; render(); });
            chips.appendChild(b);
        });
    }

    function button(label, className, onClick) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn " + (className || "");
        b.textContent = label;
        b.addEventListener("click", onClick);
        return b;
    }

    function card(report) {

        const info = TYPE[report.target_type] || { label: "Contenido" };
        const box = document.createElement("article");
        box.className = "report-card";

        const head = document.createElement("div");
        head.className = "report-head";
        const type = document.createElement("span");
        type.className = "report-type";
        type.textContent = info.label;
        const reason = document.createElement("span");
        reason.className = "report-reason";
        reason.textContent = report.reason;
        const who = document.createElement("span");
        who.textContent =
            `Reportó: ${report.author_name || "Alguien"}` +
            (report.target_author_name ? ` · Autor/a: ${report.target_author_name}` : "") +
            ` · ${CORO.timeAgo(report.created_at)}`;
        head.append(type, reason, who);

        const excerpt = document.createElement("p");
        excerpt.className = "report-excerpt";
        excerpt.textContent = report.excerpt || "(sin vista previa)";

        box.append(head, excerpt);

        if (report.details) {
            const d = document.createElement("p");
            d.className = "report-details";
            d.textContent = "Detalles: " + report.details;
            box.appendChild(d);
        }

        const actions = document.createElement("div");
        actions.className = "report-actions";

        if (report.status === "open") {

            if (SB && info.table) {
                actions.appendChild(button("🔍 Ver contenido actual", "", async (event) => {
                    event.currentTarget.disabled = true;
                    try {
                        const row = await SB.social.getRow(info.table, report.target_id);
                        excerpt.textContent = row
                            ? (row.body || row.title || "(sin texto)")
                            : "Este contenido ya no existe.";
                    } catch (error) {
                        excerpt.textContent = "Este contenido ya no existe.";
                    }
                }));

                actions.appendChild(button("🗑️ Eliminar contenido", "btn-danger", async () => {
                    const sure = await CORO.confirm(
                        "¿Eliminar este contenido para todos? No se puede deshacer.",
                        { ok: "Eliminar", icon: "🛡️" }
                    );
                    if (!sure) { return; }
                    try {
                        await SB.social[info.del](report.target_id);
                    } catch (error) {
                        CORO.toast("No se pudo eliminar", "Puede que ya no exista o que sea un ejemplo.");
                    }
                    try {
                        const same = reports.filter((r) =>
                            r.status === "open" && r.target_type === report.target_type && r.target_id === report.target_id);
                        for (const r of same) { await setStatus(r, "Contenido eliminado"); }
                        CORO.toast("Listo", "Contenido eliminado y reportes resueltos.");
                    } catch (error) {
                        CORO.toast("No se pudo actualizar el reporte", "Inténtalo de nuevo.");
                    }
                    render();
                }));
            }

            actions.appendChild(button("✔️ Descartar reporte", "", async () => {
                try {
                    await setStatus(report, "Descartado");
                    render();
                } catch (error) {
                    CORO.toast("No se pudo actualizar", "Inténtalo de nuevo.");
                }
            }));

        } else {
            const status = document.createElement("span");
            status.className = "report-status";
            status.textContent = "✔ " + (report.resolution || "Resuelto");
            actions.appendChild(status);

            actions.appendChild(button("Quitar de la lista", "", async () => {
                try {
                    if (SB) { await SB.social.deleteReport(report.id); }
                    else { CORO.writeJSON(LOCAL_KEY, readLocal().filter((r) => r.id !== report.id)); }
                    reports = reports.filter((r) => r.id !== report.id);
                    render();
                } catch (error) {
                    CORO.toast("No se pudo quitar", "Inténtalo de nuevo.");
                }
            }));
        }

        box.appendChild(actions);
        return box;
    }

    function render() {
        renderChips();
        const shown = reports.filter((r) => r.status === filter);
        listBox.innerHTML = "";
        shown.forEach((r) => listBox.appendChild(card(r)));
        emptyBox.hidden = shown.length > 0;
    }

    if (!(await isAdmin())) {
        denied.hidden = false;
        return;
    }

    panel.hidden = false;
    await load();
    render();

    if (SB) {
        SB.subscribe("reports", async () => { await load(); render(); });
    }
});
