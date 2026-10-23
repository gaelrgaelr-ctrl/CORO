/* ==================================================
   CORO — PENSAMIENTOS
   Ideas y frases breves (≤140 caracteres) de personas de todo el
   mundo, mostradas como globos de texto sobre un globo terráqueo
   que gira. Mapa: js/data/world.js (máscara de tierra de 2° y
   centros de países, dominio público / Natural Earth).

   Los pensamientos de ejemplo y los "entrantes" son simulados;
   los tuyos se guardan en este navegador (localStorage).
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!CORO.initShell()) { return; }

    const WORLD = window.CORO_WORLD;
    const MAX_LEN = 140;
    const KEY = "coro_thoughts";
    const KEY_LIKES = "coro_thought_likes";
    const KEY_HIDDEN = "coro_thoughts_hidden";
    const reduce = CORO.fx && CORO.fx.reduce;
    const rad = Math.PI / 180;

    const $ = (id) => document.getElementById(id);
    const stage = $("globeStage"), canvas = $("globeCanvas"), layer = $("bubbleLayer");
    const form = $("thoughtForm"), textEl = $("thoughtText");
    const langSel = $("thoughtLang"), placeSel = $("thoughtPlace");
    const countEl = $("thoughtCount"), listEl = $("thoughtList"), emptyEl = $("thoughtEmpty");
    const spinBtn = $("spinButton");
    const ctx = canvas.getContext("2d");

    /* ---------- DATOS DE EJEMPLO ---------- */

    const SEEDS = [
        ["es","MX","Ana R.","Aprender un idioma es abrir una ventana nueva al mundo."],
        ["en","US","Sam T.","Small kindnesses travel farther than we think."],
        ["pt","BR","Lucas M.","A saudade também é uma forma de abraço."],
        ["fr","FR","Camille D.","Le monde est plus petit quand on s'écoute."],
        ["ja","JP","Yuki K.","違う言葉でも、笑顔は同じ意味を持つ。"],
        ["de","DE","Jonas W.","Neugier ist die beste Landkarte."],
        ["ko","KR","Min-ji P.","작은 생각 하나가 큰 대화를 시작한다."],
        ["hi","IN","Aarav S.","हर भाषा में एक अलग दुनिया बसती है।"],
        ["ar","EG","Salma H.","الكلمة الطيبة جسر بين القلوب."],
        ["sw","KE","Amani O.","Umoja ni nguvu, utengano ni udhaifu."],
        ["es","PE","Quispe L.","La tierra no es nuestra: la tomamos prestada de quienes vienen."],
        ["it","IT","Giulia B.","Ogni lingua è una nuova casa."],
        ["en","AU","Tom H.","The sky looks different from every country, but it's always the same sky."],
        ["es","AR","Mateo G.","Compartir un mate también es compartir una idea."],
        ["ru","RU","Dasha V.","Тишина тоже язык, понятный всем."],
        ["tr","TR","Elif A.","Bir çay, bin sohbet."],
        ["zh","CN","Wei L.","山再高，也挡不住好奇的目光。"],
        ["en","NG","Chidi O.","Our stories are louder when we tell them together."],
        ["es","GT","Rosa C.","Los abuelos guardan las palabras que el tiempo no borra."],
        ["en","NZ","Hana T.","Take care of the land and it will take care of you."],
        ["sv","SE","Ebba N.","Fika är ett litet sätt att stanna upp tillsammans."],
        ["es","CL","Valentina P.","A veces una canción cruza la cordillera más rápido que un mensaje."],
        ["id","ID","Dewi S.","Beragam itu indah, bersatu itu kuat."],
        ["es","BO","Mamani J.","Hablar dos lenguas es tener dos corazones."],
        ["fr","CA","Étienne L.","Même sous la neige, les idées fleurissent."],
        ["el","GR","Nikos P.","Η περιέργεια γεννά τη γνώση."]
    ];

    const INCOMING = [
        ["es","ES","Lucía F.","Cada idioma es una forma distinta de ver la misma luna."],
        ["en","GB","Oliver J.","Be curious. The world is a conversation."],
        ["pt","PT","Inês C.","Há palavras que só o coração traduz."],
        ["es","CO","Camilo R.","El café sabe mejor cuando se comparte la historia."],
        ["ja","JP","Haru S.","静かな朝に、世界はもう少し優しくなる。"],
        ["hi","IN","Priya N.","छोटी-सी बात भी किसी का दिन बदल सकती है।"],
        ["en","ZA","Thandi M.","Ubuntu: I am because we are."],
        ["es","MX","Itzel C.","Nuestra lengua no es pasado: es futuro hablado."],
        ["de","AT","Lena F.","Vielfalt ist kein Problem, sondern ein Geschenk."],
        ["ko","KR","Jun-ho L.","오늘의 작은 용기가 내일의 큰 변화가 된다."],
        ["en","CA","Maya D.","Listening is the first translation."],
        ["ar","MA","Youssef B.","السفر يعلّمك أن البيت فكرة واسعة."],
        ["fr","SN","Awa D.","La teranga, c'est donner sans compter."],
        ["es","UY","Sofía M.","Las ideas pequeñas también cruzan océanos."],
        ["fil","PH","Jasmine C.","Bayanihan: sabay-sabay nating buhatin ang mundo."],
        ["vi","VN","Linh T.","Mỗi ngôn ngữ là một cánh cửa mới."],
        ["es","PA","Gabriel A.","Todos miramos el mismo mar desde orillas distintas."],
        ["en","NO","Ingrid S.","Northern lights remind me how much there is still to see."]
    ];

    /* ---------- UTILIDADES ---------- */

    function hash(str) {
        let h = 0;
        for (let i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) | 0; }
        return Math.abs(h);
    }

    function flag(cc) {
        if (!/^[A-Z]{2}$/.test(cc)) { return "🌐"; }
        return String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0)));
    }

    function regionOf(text) {
        const m = String(text || "").match(/[\u{1F1E6}-\u{1F1FF}]{2}/u);
        if (!m) { return null; }
        return [...m[0]].map((c) => String.fromCharCode(c.codePointAt(0) - 127397)).join("");
    }

    let regionNames = null;
    function countryName(cc) {
        try {
            if (!regionNames) {
                regionNames = new Intl.DisplayNames([CORO.i18n.locale()], { type: "region" });
            }
            return regionNames.of(cc) || cc;
        } catch (e) { return cc; }
    }

    function spot(cc) {
        const c = WORLD.cent[cc] || [(Math.random() - .5) * 120, (Math.random() - .5) * 340];
        return {
            lat: Math.max(-70, Math.min(80, c[0] + (Math.random() - .5) * 6)),
            lon: c[1] + (Math.random() - .5) * 8
        };
    }

    function isoAgo(ms) { return new Date(Date.now() - ms).toISOString(); }

    function makeSeed(row, agoMs, example) {
        const p = spot(row[1]);
        return {
            id: "ex-" + hash(row[3] + row[1]).toString(36),
            lang: row[0], cc: row[1], name: row[2], text: row[3],
            ts: isoAgo(agoMs), lat: p.lat, lon: p.lon, example: example !== false
        };
    }

    /* ---------- ESTADO ---------- */

    let thoughts = [];
    let likes = CORO.readJSON(KEY_LIKES, {});
    let hidden = CORO.readJSON(KEY_HIDDEN, []);
    let incomingIdx = 0;
    let lastPost = 0;

    /* ---- modo servidor (Supabase): los pensamientos son de todas las personas ---- */
    const SB = (CORO.backend && CORO.backend.active && CORO.backend.active()) ? CORO.backend : null;
    let REMOTE = !!SB;
    let ME = null;
    const TL = {};                                  // id del pensamiento → Set de quienes dieron like

    function tlSet(id) { return TL[id] || (TL[id] = new Set()); }

    function rowToThought(r) {
        const p = (r.lat == null || r.lon == null) ? spot(r.cc) : { lat: r.lat, lon: r.lon };
        return {
            id: r.id, text: r.body, lang: r.lang || "es", cc: r.cc || "", name: r.author_name || "Usuario CORO",
            ts: r.created_at, lat: p.lat, lon: p.lon, mine: r.author === ME, remote: true
        };
    }

    function isLiked(t) { return t.remote ? tlSet(t.id).has(ME) : !!likes[t.id]; }

    function load() {
        const mine = REMOTE ? [] : CORO.readJSON(KEY, []);
        const seeds = SEEDS.map((r, i) => makeSeed(r, (i + 1) * 47000 + Math.random() * 20000));
        thoughts = mine.concat(seeds).filter((t) => !hidden.includes(t.id));
        thoughts.sort((a, b) => new Date(b.ts) - new Date(a.ts));
    }

    function saveMine() {
        CORO.writeJSON(KEY, thoughts.filter((t) => t.mine).slice(0, 80));
    }

    function likeCount(t) {
        if (t.remote) { return tlSet(t.id).size; }
        return (t.example ? (hash(t.id) % 40) : 0) + (likes[t.id] ? 1 : 0);
    }

    /* ---------- SELECTORES ---------- */

    function fillLang() {
        const cur = langSel.value || CORO.i18n.lang;
        langSel.innerHTML = "";
        (CORO.i18n.LANGS || []).forEach((l) => {
            const o = document.createElement("option");
            o.value = l.code; o.textContent = l.native; o.setAttribute("data-no-i18n", "");
            langSel.appendChild(o);
        });
        langSel.value = cur;
        if (!langSel.value) { langSel.value = "es"; }
    }

    function fillPlaces() {
        const cur = placeSel.value;
        placeSel.innerHTML = "";
        const r = document.createElement("option");
        r.value = "random"; r.textContent = "Planeta (al azar)";
        placeSel.appendChild(r);
        Object.keys(WORLD.cent)
            .map((cc) => ({ cc, n: countryName(cc) }))
            .sort((a, b) => a.n.localeCompare(b.n, CORO.i18n.locale()))
            .forEach(({ cc, n }) => {
                const o = document.createElement("option");
                o.value = cc; o.textContent = flag(cc) + " " + n;
                o.setAttribute("data-no-i18n", "");
                placeSel.appendChild(o);
            });
        const own = regionOf(localStorage.getItem("coro_profile_country"));
        placeSel.value = cur || (own && WORLD.cent[own] ? own : "random");
    }

    /* ---------- LISTA RECIENTE ---------- */

    function renderList() {
        listEl.innerHTML = "";
        const shown = thoughts.slice(0, 14);
        emptyEl.hidden = shown.length > 0;

        shown.forEach((t) => {
            const li = document.createElement("li");
            li.className = "thought-item";
            li.dataset.id = t.id;

            const main = document.createElement("button");
            main.type = "button";
            main.className = "thought-main";
            main.addEventListener("click", () => focusOn(t));

            const fl = document.createElement("span");
            fl.className = "t-flag"; fl.textContent = flag(t.cc); fl.setAttribute("aria-hidden", "true");

            const body = document.createElement("span");
            body.className = "t-body";

            const p = document.createElement("span");
            p.className = "t-text";
            CORO.i18n.ugc(p, t.text, t.lang);

            const meta = document.createElement("span");
            meta.className = "t-meta";
            const who = document.createElement("span");
            who.setAttribute("data-no-i18n", "");
            who.textContent = t.name + " · " + countryName(t.cc);
            const ago = document.createElement("span");
            ago.textContent = CORO.timeAgo(t.ts);
            meta.append(who, " · ", ago);
            if (t.example) {
                const ex = document.createElement("em");
                ex.className = "tag-ex"; ex.textContent = "Ejemplo";
                meta.append(" ", ex);
            }

            body.append(p, meta);
            main.append(fl, body);
            li.appendChild(main);

            const acts = document.createElement("span");
            acts.className = "t-actions";

            const like = document.createElement("button");
            like.type = "button";
            like.className = "t-like" + (isLiked(t) ? " on" : "");
            like.setAttribute("aria-pressed", isLiked(t) ? "true" : "false");
            like.setAttribute("aria-label", "Me gusta");
            like.innerHTML = '<span aria-hidden="true">' + (isLiked(t) ? "♥" : "♡") + '</span> <b data-no-i18n>' + likeCount(t) + "</b>";
            like.addEventListener("click", () => {
                if (t.remote) {
                    const set = tlSet(t.id);
                    const on = !set.has(ME);
                    if (on) { set.add(ME); if (CORO.fx) { CORO.fx.burst(like); } } else { set.delete(ME); }
                    renderList();
                    SB.social.likeThought(t.id, on).catch(() => {
                        if (on) { set.delete(ME); } else { set.add(ME); }
                        renderList();
                        CORO.toast("Pensamientos", "No se pudo guardar tu like.");
                    });
                    return;
                }
                if (likes[t.id]) { delete likes[t.id]; } else { likes[t.id] = true; if (CORO.fx) { CORO.fx.burst(like); } }
                CORO.writeJSON(KEY_LIKES, likes);
                renderList();
            });
            acts.appendChild(like);

            if (t.remote && !t.mine) {
                const rep = document.createElement("button");
                rep.type = "button"; rep.className = "t-del t-report";
                rep.setAttribute("aria-label", "Reportar"); rep.title = "Reportar"; rep.textContent = "🚩";
                rep.addEventListener("click", () => {
                    CORO.report({ type: "thought", id: t.id, excerpt: t.text || t.body || "", author: t.author || t.name || "" });
                });
                acts.appendChild(rep);
            }

            if (t.mine || (!t.remote && CORO.isAdmin())) {
                const del = document.createElement("button");
                del.type = "button"; del.className = "t-del";
                del.setAttribute("aria-label", "Eliminar"); del.textContent = "🗑";
                del.addEventListener("click", async () => {
                    const ok = await CORO.confirm("¿Eliminar este pensamiento?", { ok: "Eliminar" });
                    if (!ok) { return; }
                    if (t.remote) {
                        try { await SB.social.deleteThought(t.id); }
                        catch (error) { CORO.toast("Pensamientos", error.message || "No se pudo eliminar."); return; }
                    }
                    thoughts = thoughts.filter((x) => x.id !== t.id);
                    if (!t.mine) { hidden.push(t.id); CORO.writeJSON(KEY_HIDDEN, hidden); }
                    if (!REMOTE) { saveMine(); }
                    renderList(); dropBubble(t.id);
                    CORO.toast("Pensamientos", "Pensamiento eliminado");
                });
                acts.appendChild(del);
            }

            li.appendChild(acts);
            listEl.appendChild(li);
        });
    }

    /* ---------- GLOBO ---------- */

    let W = 0, H = 0, R = 0, dpr = 1;
    let lon0 = -95, vel = 0, tilt = 0.38;
    let userPaused = reduce ? true : false;
    let hoverPause = false, dragging = false;
    let target = null;
    let hue = 217, accent = "#ffb23e";

    const stars = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random() * 1.2 + .3, Math.random() * .6 + .25]);

    const land = [];
    WORLD.rows.forEach((row, i) => {
        const lat = (89 - i * WORLD.step) * rad;
        for (let j = 0; j < row.length; j++) {
            if (row.charCodeAt(j) === 49) {
                land.push([Math.sin(lat), Math.cos(lat), (-179 + j * WORLD.step) * rad]);
            }
        }
    });

    function readColors() {
        const cs = getComputedStyle(document.documentElement);
        const h = parseFloat(cs.getPropertyValue("--c-h"));
        hue = Number.isFinite(h) ? h : 217;
        accent = cs.getPropertyValue("--c-accent").trim() || "#ffb23e";
    }

    function resize() {
        const r = stage.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = r.width; H = r.height;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        canvas.style.width = W + "px"; canvas.style.height = H + "px";
        R = Math.min(W, H) * 0.36;
    }

    function project(latDeg, lonDeg) {
        const la = latDeg * rad, d = lonDeg * rad - lon0 * rad;
        const cl = Math.cos(la), sl = Math.sin(la), cd = Math.cos(d);
        const ct = Math.cos(tilt), st = Math.sin(tilt);
        return {
            x: W / 2 + R * cl * Math.sin(d),
            y: H / 2 - R * (ct * sl - st * cl * cd),
            z: st * sl + ct * cl * cd
        };
    }

    function draw(now) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        stars.forEach((s) => {
            ctx.globalAlpha = s[3] * (0.65 + 0.35 * Math.sin(now / 900 + s[0] * 40));
            ctx.fillStyle = "#fff";
            ctx.fillRect(s[0] * W, s[1] * H, s[2], s[2]);
        });
        ctx.globalAlpha = 1;

        const cx = W / 2, cy = H / 2;

        const glow = ctx.createRadialGradient(cx, cy, R * .95, cx, cy, R * 1.28);
        glow.addColorStop(0, `hsla(${hue},95%,65%,.35)`);
        glow.addColorStop(1, `hsla(${hue},95%,65%,0)`);
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, 7); ctx.fill();

        const sea = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
        sea.addColorStop(0, `hsl(${hue},62%,38%)`);
        sea.addColorStop(1, `hsl(${hue},70%,13%)`);
        ctx.fillStyle = sea;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();

        /* paralelos y meridianos suaves */
        ctx.strokeStyle = `hsla(${hue},80%,80%,.10)`;
        ctx.lineWidth = 1;
        for (let la = -60; la <= 60; la += 30) {
            ctx.beginPath();
            let pen = false;
            for (let lo = -180; lo <= 180; lo += 6) {
                const p = project(la, lo);
                if (p.z > 0) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else { pen = false; }
            }
            ctx.stroke();
        }
        for (let lo = -180; lo < 180; lo += 30) {
            ctx.beginPath();
            let pen = false;
            for (let la = -88; la <= 88; la += 6) {
                const p = project(la, lo);
                if (p.z > 0) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else { pen = false; }
            }
            ctx.stroke();
        }

        /* tierra: puntos */
        const ct = Math.cos(tilt), st = Math.sin(tilt), sz = Math.max(2, R / 85);
        for (let b = 0; b < 3; b++) {
            ctx.fillStyle = `hsla(${hue + 10},${70 + b * 8}%,${66 + b * 10}%,${0.62 + b * .2})`;
            ctx.beginPath();
            for (let k = 0; k < land.length; k++) {
                const p = land[k], d = p[2] - lon0 * rad, cd = Math.cos(d);
                const z = st * p[0] + ct * p[1] * cd;
                if (z <= 0) { continue; }
                const bin = z < .33 ? 0 : z < .66 ? 1 : 2;
                if (bin !== b) { continue; }
                ctx.rect(cx + R * p[1] * Math.sin(d) - sz / 2, cy - R * (ct * p[0] - st * p[1] * cd) - sz / 2, sz, sz);
            }
            ctx.fill();
        }

        /* sombra esférica */
        const shade = ctx.createRadialGradient(cx - R * .3, cy - R * .35, R * .3, cx, cy, R);
        shade.addColorStop(0, "rgba(255,255,255,.10)");
        shade.addColorStop(.7, "rgba(0,0,0,0)");
        shade.addColorStop(1, "rgba(0,0,10,.55)");
        ctx.fillStyle = shade;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();

        /* pines */
        thoughts.forEach((t) => {
            const p = project(t.lat, t.lon);
            t._p = p;
            if (p.z <= 0.02) { return; }
            const age = (Date.now() - new Date(t.ts).getTime()) / 1000;
            const a = Math.min(1, p.z * 1.6);
            if (age < 7) {
                const ph = (age % 1.4) / 1.4;
                ctx.strokeStyle = accent; ctx.globalAlpha = a * (1 - ph);
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(p.x, p.y, 4 + ph * 22, 0, 7); ctx.stroke();
            }
            ctx.globalAlpha = a;
            ctx.fillStyle = accent;
            ctx.shadowColor = accent; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.arc(p.x, p.y, t.mine ? 4 : 3, 0, 7); ctx.fill();
            ctx.shadowBlur = 0;
        });
        ctx.globalAlpha = 1;
    }

    /* ---------- GLOBOS DE TEXTO ---------- */

    const bubbles = new Map();
    const shownAt = new Map();

    function makeBubble(t) {
        const el = document.createElement("div");
        el.className = "thought-bubble";
        const p = document.createElement("p");
        CORO.i18n.ugc(p, t.text, t.lang);
        const who = document.createElement("small");
        who.setAttribute("data-no-i18n", "");
        who.textContent = flag(t.cc) + " " + t.name;
        el.append(p, who);
        el.addEventListener("pointerenter", () => { hoverPause = true; });
        el.addEventListener("pointerleave", () => { hoverPause = false; });
        layer.appendChild(el);
        requestAnimationFrame(() => el.classList.add("in"));
        bubbles.set(t.id, { el, t, born: performance.now() });
        shownAt.set(t.id, performance.now());
    }

    function dropBubble(id) {
        const b = bubbles.get(id);
        if (!b) { return; }
        bubbles.delete(id);
        b.el.classList.remove("in");
        setTimeout(() => b.el.remove(), 380);
    }

    function pickBubbles() {
        const now = performance.now();
        const max = W < 520 ? 2 : W < 760 ? 3 : 4;

        bubbles.forEach((b, id) => {
            const z = b.t._p ? b.t._p.z : 0;
            if (z < 0.22 || (now - b.born > 8500 && !hoverPause)) { dropBubble(id); }
        });

        if (bubbles.size >= max) { return; }

        const gap = Math.max(96, R * .55);
        const cands = thoughts.filter((t) => {
            if (bubbles.has(t.id) || !t._p || t._p.z < 0.5) { return false; }
            const last = shownAt.get(t.id);
            return !last || now - last > 22000;
        });
        cands.sort((a, b) => {
            const fa = (Date.now() - new Date(a.ts)) < 20000 ? 1 : 0;
            const fb = (Date.now() - new Date(b.ts)) < 20000 ? 1 : 0;
            return fb - fa || Math.random() - .5;
        });

        for (const t of cands) {
            if (bubbles.size >= max) { break; }
            let ok = true;
            bubbles.forEach((b) => {
                const q = b.t._p;
                if (q && Math.hypot(q.x - t._p.x, q.y - t._p.y) < gap) { ok = false; }
            });
            if (ok) { makeBubble(t); }
        }
    }

    function placeBubbles() {
        bubbles.forEach((b) => {
            const p = b.t._p;
            if (!p) { return; }
            const w = b.el.offsetWidth || 180;
            const x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, p.x));
            const y = Math.max(b.el.offsetHeight + 18, p.y);
            b.el.style.transform = `translate3d(${x - w / 2}px, ${y - b.el.offsetHeight - 14}px, 0)`;
            b.el.style.setProperty("--tail", (p.x - x) + "px");
        });
    }

    /* ---------- ANIMACIÓN ---------- */

    let last = performance.now(), pickTimer = 0;

    function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        if (target !== null) {
            let diff = ((target - lon0 + 540) % 360) - 180;
            lon0 += diff * Math.min(1, dt * 4);
            if (Math.abs(diff) < 0.4) { target = null; }
        } else if (dragging) {
            /* lo mueve el puntero */
        } else if (Math.abs(vel) > 0.05) {
            lon0 += vel * dt; vel *= Math.pow(0.04, dt);
        } else if (!userPaused && !hoverPause) {
            lon0 += 9 * dt;
        }
        lon0 = ((lon0 + 540) % 360) - 180;

        draw(now);

        pickTimer += dt;
        if (pickTimer > 0.5) { pickTimer = 0; pickBubbles(); }
        placeBubbles();

        requestAnimationFrame(frame);
    }

    function focusOn(t) {
        target = t.lon;
        tilt = 0.38;
        if (!bubbles.has(t.id)) {
            setTimeout(() => {
                t._p = project(t.lat, t.lon);
                bubbles.forEach((b, id) => {
                    const q = b.t._p;
                    if (q && Math.hypot(q.x - t._p.x, q.y - t._p.y) < Math.max(96, R * .55)) { dropBubble(id); }
                });
                const keys = [...bubbles.keys()];
                if (keys.length >= 4) { dropBubble(keys[0]); }
                makeBubble(t);
            }, 900);
        }
    }

    /* arrastre */
    let lastX = 0, lastY = 0, lastT = 0;
    stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".thought-bubble, .globe-btn")) { return; }
        dragging = true; target = null; vel = 0;
        lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
        stage.setPointerCapture(e.pointerId);
        stage.classList.add("grab");
    });
    stage.addEventListener("pointermove", (e) => {
        if (!dragging) { return; }
        const now = performance.now(), dx = e.clientX - lastX, dy = e.clientY - lastY;
        const deg = 180 / (Math.PI * R);
        lon0 -= dx * deg * 1.1;
        tilt = Math.max(-0.2, Math.min(0.9, tilt + dy * 0.004));
        vel = (-dx * deg * 1.1) / Math.max(0.016, (now - lastT) / 1000);
        vel = Math.max(-120, Math.min(120, vel));
        lastX = e.clientX; lastY = e.clientY; lastT = now;
    });
    const endDrag = () => { dragging = false; stage.classList.remove("grab"); };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    spinBtn.addEventListener("click", () => {
        userPaused = !userPaused;
        paintSpin();
    });
    function paintSpin() {
        spinBtn.innerHTML = "";
        const ic = document.createElement("span");
        ic.setAttribute("aria-hidden", "true"); ic.textContent = userPaused ? "▶ " : "⏸ ";
        const lb = document.createElement("span");
        lb.textContent = userPaused ? "Reanudar giro" : "Pausar giro";
        spinBtn.append(ic, lb);
        spinBtn.setAttribute("aria-pressed", String(userPaused));
    }
    paintSpin();

    /* ---------- PUBLICAR ---------- */

    function updateCount() {
        const n = textEl.value.length;
        countEl.textContent = n + "/" + MAX_LEN;
        countEl.classList.toggle("warn", n > MAX_LEN - 20);
    }
    textEl.addEventListener("input", updateCount);

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = textEl.value.replace(/\s+/g, " ").trim();
        if (!text) { CORO.toast("Pensamientos", "Escribe algo antes de publicar."); textEl.focus(); return; }
        if (Date.now() - lastPost < 4000) { CORO.toast("Pensamientos", "Espera unos segundos para publicar otro."); return; }
        lastPost = Date.now();

        let cc = placeSel.value;
        if (cc === "random") {
            const keys = Object.keys(WORLD.cent).filter((k) => k !== "AQ");
            cc = keys[Math.floor(Math.random() * keys.length)];
        }
        const p = spot(cc);

        const done = (t) => {
            thoughts.unshift(t);
            if (!REMOTE) { saveMine(); }
            textEl.value = ""; updateCount();
            renderList();
            focusOn(t);
            CORO.toast("Pensamientos", "Tu pensamiento ya gira por el mundo.");
        };

        if (REMOTE) {
            SB.social.addThought({ body: text.slice(0, MAX_LEN), lang: langSel.value || "es", cc, lat: p.lat, lon: p.lon })
                .then((row) => done(rowToThought(row)))
                .catch((error) => {
                    lastPost = 0;
                    CORO.toast("Pensamientos", error.message || "No se pudo publicar. Inténtalo de nuevo.");
                });
            return;
        }

        done({
            id: CORO.makeId("th"), text: text.slice(0, MAX_LEN), lang: langSel.value || "es",
            cc, name: localStorage.getItem("coro_profile_name") || "Usuario CORO",
            ts: new Date().toISOString(), lat: p.lat, lon: p.lon, mine: true
        });
    });

    /* ---------- PENSAMIENTOS ENTRANTES (simulados) ---------- */

    function incoming() {
        const row = INCOMING[incomingIdx++ % INCOMING.length];
        const t = makeSeed(row, 0);
        t.id = "in-" + CORO.makeId("x");
        t.ts = new Date().toISOString();
        thoughts.unshift(t);
        thoughts = thoughts.slice(0, 220);
        renderList();
        if (!hoverPause && !dragging && bubbles.size < 3) {
            t._p = project(t.lat, t.lon);
            let free = t._p.z > 0.5;
            bubbles.forEach((b) => {
                const q = b.t._p;
                if (q && Math.hypot(q.x - t._p.x, q.y - t._p.y) < Math.max(96, R * .55)) { free = false; }
            });
            if (free) { makeBubble(t); }
        }
        setTimeout(incoming, 9000 + Math.random() * 6000);
    }

    /* ---------- ARRANQUE ---------- */

    load();
    fillLang(); fillPlaces(); updateCount();
    readColors(); resize(); renderList();

    /* con servidor: se bajan los pensamientos reales y se escuchan los nuevos en vivo */
    async function loadRemote() {
        try {
            ME = await SB.userId();
            const rows = await SB.social.listThoughts(150);
            const lk = await SB.social.thoughtLikes(rows.map((r) => r.id));
            lk.forEach((r) => tlSet(r.thought_id).add(r.user_id));
            const real = rows.map(rowToThought);
            thoughts = real.concat(thoughts.filter((t) => !t.remote));
            thoughts.sort((a, b) => new Date(b.ts) - new Date(a.ts));
            renderList();

            SB.subscribe("thoughts", (payload) => {
                if (payload.eventType === "INSERT" && payload.new) {
                    if (thoughts.some((t) => t.id === payload.new.id)) { return; }
                    const t = rowToThought(payload.new);
                    thoughts.unshift(t);
                    renderList();
                    if (!hoverPause && !dragging && bubbles.size < 3) { t._p = project(t.lat, t.lon); if (t._p.z > 0.5) { makeBubble(t); } }
                } else if (payload.eventType === "DELETE" && payload.old) {
                    thoughts = thoughts.filter((t) => t.id !== payload.old.id);
                    dropBubble(payload.old.id);
                    renderList();
                }
            });
        } catch (error) {
            REMOTE = false;
            const mine = CORO.readJSON(KEY, []);
            thoughts = mine.concat(thoughts.filter((t) => !t.remote)).filter((t) => !hidden.includes(t.id));
            thoughts.sort((a, b) => new Date(b.ts) - new Date(a.ts));
            renderList();
            CORO.toast("Pensamientos", "Sin conexión con el servidor: se usa solo este navegador.");
        }
    }
    if (REMOTE) { loadRemote(); }

    new ResizeObserver(resize).observe(stage);
    document.addEventListener("coro:culturechange", readColors);
    document.addEventListener("coro:langchange", () => {
        regionNames = null;
        fillPlaces(); renderList();
        langSel.value = CORO.i18n.lang;
    });
    document.addEventListener("visibilitychange", () => { last = performance.now(); });
    setInterval(renderList, 60000);

    requestAnimationFrame(frame);
    setTimeout(incoming, 7000);
});
