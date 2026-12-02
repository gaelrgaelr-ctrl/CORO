/* CORO — página de amigos: buscar, solicitudes y lista */
(function () {
    "use strict";

    if (sessionStorage.getItem("coro_logged_in") !== "true") { location.href = "login.html"; return; }

    const F = CORO.friends;
    const $ = (id) => document.getElementById(id);

    const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

    function langName(code) {
        const l = (CORO.i18n && CORO.i18n.LANGS || []).find((x) => x.code === code);
        return l ? l.native : code;
    }

    function el(tag, cls, text) {
        const n = document.createElement(tag);
        if (cls) { n.className = cls; }
        if (text != null) { n.textContent = text; }
        return n;
    }

    /* ---------- tarjeta de persona ---------- */

    function button(label, cls, fn) {
        const b = el("button", cls, label);
        b.type = "button";
        b.addEventListener("click", fn);
        return b;
    }

    function card(u, mode) {
        const st = F.status(u.id);
        const c = el("article", "person-card");
        c.dataset.id = u.id;

        const av = el("div", "person-avatar", (u.name || "?").charAt(0).toUpperCase());
        av.style.background = "hsl(" + u.hue + ",58%,52%)";
        av.setAttribute("aria-hidden", "true");
        if (st === "friend" && CORO.avatar && !u.seeded) { CORO.avatar.of(u.id).then((d) => { if (d) { av.style.backgroundImage = "url(" + d + ")"; av.classList.add("has-photo"); } }); }

        const info = el("div", "person-info");
        const name = el("strong", "person-name", u.name);
        name.setAttribute("data-no-i18n", "");
        const handle = el("span", "person-handle", "@" + u.handle);
        handle.setAttribute("data-no-i18n", "");
        const meta = el("span", "person-meta");
        const country = el("span", "", (u.flag || "🌎") + " " + (u.country || ""));
        const lang = el("span", "", " · " + langName(u.lang));
        lang.setAttribute("data-no-i18n", "");
        meta.append(country, lang);
        info.append(name, handle, meta);

        const bio = el("p", "person-bio");
        CORO.i18n.ugc(bio, u.bio || "", u.seeded ? u.lang : (u.lang || "es"));

        const tags = el("div", "person-tags");
        String(u.tags || "").split(" ").filter(Boolean).slice(0, 3).forEach((t) => tags.appendChild(el("span", "person-tag", "#" + t)));

        const actions = el("div", "person-actions");
        actions.appendChild(button("Ver perfil", "btn-ghost sm", () => { if (CORO.profileView) { CORO.profileView(u); } }));

        if (st === "friend") {
            actions.append(
                button("Enviar mensaje", "btn-primary sm", () => { location.href = "mensajes.html?to=" + encodeURIComponent(u.id); }),
                button("Eliminar", "btn-ghost sm", () => CORO.confirm("¿Eliminar a este amigo?", { ok: "Eliminar" })
                    .then((yes) => { if (yes) { F.remove(u.id); CORO.toast("Amigo eliminado", u.name); } }))
            );
        } else if (st === "incoming") {
            actions.append(
                button("Aceptar", "btn-primary sm", () => { F.accept(u.id); CORO.toast("¡Nuevo amigo!", u.name); }),
                button("Rechazar", "btn-ghost sm", () => F.decline(u.id))
            );
        } else if (st === "sent") {
            actions.append(button("Cancelar solicitud", "btn-ghost sm pending", () => { F.cancel(u.id); CORO.toast("Solicitud cancelada", u.name); }));
            c.classList.add("is-sent");
        } else {
            actions.append(button("＋ Agregar amigo", "btn-primary sm", () => { F.send(u.id); CORO.toast("Solicitud enviada", u.name); }));
        }

        c.append(av, info, bio, tags, actions);
        return c;
    }

    function fill(grid, list, empty) {
        grid.textContent = "";
        list.forEach((u, i) => {
            const c = card(u);
            c.style.setProperty("--i", Math.min(i, 12));
            grid.appendChild(c);
        });
        if (empty) { empty.hidden = list.length > 0; }
    }

    /* ---------- búsqueda ---------- */

    const search = $("friendSearch"), fCountry = $("filterCountry"), fLang = $("filterLang");
    let shown = 24;

    function populateFilters() {
        const all = F.all();
        const keepC = fCountry.value, keepL = fLang.value;
        while (fCountry.options.length > 1) { fCountry.remove(1); }
        while (fLang.options.length > 1) { fLang.remove(1); }
        const countries = Array.from(new Set(all.map((u) => u.country).filter(Boolean))).sort((a, b) => a.localeCompare(b, "es"));
        countries.forEach((c) => { const o = el("option", "", c); o.value = c; fCountry.appendChild(o); });
        const langs = Array.from(new Set(all.map((u) => u.lang)));
        langs.sort((a, b) => langName(a).localeCompare(langName(b))).forEach((l) => {
            const o = el("option", "", langName(l)); o.value = l; o.setAttribute("data-no-i18n", ""); fLang.appendChild(o);
        });
        fCountry.value = keepC; fLang.value = keepL;
    }

    function score(u, q) {
        const text = norm([u.name, u.handle, u.country, langName(u.lang), u.lang, u.tags, u.bio].join(" "));
        let s = 0;
        const terms = q.replace(/^@/, "").split(/\s+/).filter(Boolean);
        for (const t of terms) {
            if (!text.includes(t)) { return -1; }
            if (norm(u.name).startsWith(t) || norm(u.handle).startsWith(t)) { s += 5; }
            else if (norm(u.name).includes(t)) { s += 3; } else { s += 1; }
        }
        return s;
    }

    function renderFind() {
        const q = norm(search.value.trim());
        const me = F.me() || {};
        const myLang = (CORO.i18n && CORO.i18n.lang) || "es";
        let list = F.all().filter((u) => !fCountry.value || u.country === fCountry.value)
            .filter((u) => !fLang.value || u.lang === fLang.value)
            .filter((u) => F.status(u.id) !== "friend" || q);
        if (q) {
            list = list.map((u) => [u, score(u, q)]).filter((p) => p[1] >= 0).sort((a, b) => b[1] - a[1]).map((p) => p[0]);
            $("findTitle").textContent = "Resultados";
        } else {
            list = list.map((u) => [u, (u.lang === myLang ? 2 : 0) + (me.country && u.country === me.country ? 3 : 0) + (u.real ? 4 : 0)]).sort((a, b) => b[1] - a[1]).map((p) => p[0]);
            $("findTitle").textContent = "Personas que quizá conozcas";
        }
        const total = list.length;
        fill($("peopleGrid"), list.slice(0, shown), $("findEmpty"));
        const more = $("peopleGrid").parentNode.querySelector(".more-row");
        if (more) { more.remove(); }
        if (total > shown) {
            const row = el("div", "more-row");
            row.appendChild(button("Ver más personas", "btn-ghost", () => { shown += 24; renderFind(); }));
            $("peopleGrid").after(row);
        }
    }

    /* ---------- amigos y solicitudes ---------- */

    function renderFriends() {
        const q = norm($("friendFilter").value.trim());
        const list = F.friends().filter((u) => !q || norm(u.name + " " + u.handle + " " + u.country).includes(q));
        fill($("friendsGrid"), list, $("friendsEmpty"));
    }

    function renderRequests() {
        fill($("incomingGrid"), F.incoming().map((r) => r.user), $("incomingEmpty"));
        fill($("outgoingGrid"), F.outgoing().map((r) => r.user), $("outgoingEmpty"));
    }

    function counts() {
        $("countFriends").textContent = F.friends().length;
        const n = F.incoming().length;
        $("countRequests").textContent = n;
        $("countRequests").hidden = n === 0;
    }

    function renderAll() { counts(); renderFind(); renderFriends(); renderRequests(); }

    /* ---------- pestañas ---------- */

    function tab(name) {
        document.querySelectorAll(".friend-tab").forEach((b) => {
            const on = b.dataset.tab === name;
            b.classList.toggle("active", on);
            b.setAttribute("aria-selected", on);
        });
        document.querySelectorAll(".friend-panel").forEach((p) => { p.hidden = p.dataset.panel !== name; });
        try { sessionStorage.setItem("coro_friend_tab", name); } catch (e) { /* ok */ }
    }
    document.querySelectorAll(".friend-tab").forEach((b) => b.addEventListener("click", () => tab(b.dataset.tab)));

    /* ---------- mi tarjeta ---------- */

    function paintMe() {
        const me = F.me();
        if (!me) { return; }
        $("meName").textContent = me.name;
        $("meHandle").textContent = "@" + me.handle;
        $("meAvatar").textContent = me.name.charAt(0).toUpperCase();
        $("meAvatar").style.background = "hsl(" + me.hue + ",58%,52%)";
        $("visibleToggle").checked = F.isDiscoverable();
    }

    $("copyHandle").addEventListener("click", () => {
        const me = F.me();
        const text = me ? "@" + me.handle : "";
        const done = () => CORO.toast("Usuario copiado", text);
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, done); } else { done(); }
    });

    $("visibleToggle").addEventListener("change", (e) => {
        F.setDiscoverable(e.target.checked);
        CORO.toast(e.target.checked ? "Ahora apareces en las búsquedas" : "Ya no apareces en las búsquedas", e.target.checked ? "Otras personas pueden encontrarte y agregarte." : "Tus amigos actuales no cambian.");
    });

    let timer = null;
    search.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { shown = 24; renderFind(); }, 160); });
    [fCountry, fLang].forEach((s) => s.addEventListener("change", () => { shown = 24; renderFind(); }));
    $("friendFilter").addEventListener("input", renderFriends);
    document.addEventListener("coro:friendschange", () => { populateFilters(); paintMe(); renderAll(); });

    populateFilters();
    paintMe();
    renderAll();
    let start = "find";
    try { start = new URLSearchParams(location.search).get("tab") || sessionStorage.getItem("coro_friend_tab") || (F.incoming().length ? "requests" : "find"); } catch (e) { /* ok */ }
    tab(start);
})();
