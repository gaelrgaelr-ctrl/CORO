/* ==================================================
   CORO — CONEXIÓN CON EL SERVIDOR (Supabase)
   Cuentas reales, perfiles, amigos y mensajes en vivo.
   Si no hay configuración (js/config.js vacío) o no carga la
   librería, CORO sigue funcionando en modo local.
================================================== */

(function (global) {
    "use strict";

    const cfg = global.CORO_CONFIG || {};
    const MARK = "coro_sb_user";          // marca de sesión (localStorage): { id, email }
    const lib = global.supabase;
    const enabled = !!(cfg.supabaseUrl && cfg.supabaseKey && lib && lib.createClient);

    let client = null;
    if (enabled) {
        client = lib.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
            auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
        });
    }

    function readMark() {
        try { return JSON.parse(localStorage.getItem(MARK)); } catch (e) { return null; }
    }

    const PAGE = (location.pathname.split("/").pop() || "").toLowerCase();
    const PUBLIC = /^(index|login|registro)?(\.html)?$/.test(PAGE);

    /* ---- la sesión del servidor sobrevive al cerrar la pestaña: se restaura la marca local ---- */
    function restoreFlags() {
        const mark = readMark();
        if (!enabled || !mark) { return; }
        try {
            if (sessionStorage.getItem("coro_logged_in") !== "true") {
                sessionStorage.setItem("coro_logged_in", "true");
                sessionStorage.setItem("coro_user_email", mark.email || "");
            }
        } catch (e) { /* ok */ }
    }
    restoreFlags();

    function active() { return enabled && !!readMark(); }

    function clearLocalSession() {
        try {
            localStorage.removeItem(MARK);
            Object.keys(localStorage).forEach((k) => { if (/^sb-.*-auth-token/.test(k)) { localStorage.removeItem(k); } });
        } catch (e) { /* ok */ }
    }

    /* cualquier botón «Cerrar sesión» de la página borra coro_logged_in: aprovechamos ese gesto */
    if (enabled) {
        const origRemove = Storage.prototype.removeItem;
        Storage.prototype.removeItem = function (key) {
            if (this === global.sessionStorage && key === "coro_logged_in") {
                clearLocalSession();
                try { client.auth.signOut({ scope: "local" }); } catch (e) { /* ok */ }
            }
            return origRemove.apply(this, arguments);
        };
    }

    /* ---------- utilidades ---------- */

    function fail(error) {
        const text = (error && (error.message || error.error_description)) || "Error desconocido";
        const e = new Error(text);
        e.code = error && (error.code || error.status);
        return e;
    }

    function friendlyAuthError(error) {
        const m = String((error && error.message) || "").toLowerCase();
        if (m.includes("invalid login")) { return "Correo o contraseña incorrectos."; }
        if (m.includes("already registered") || m.includes("already been registered")) { return "Ese correo ya tiene una cuenta. Inicia sesión."; }
        if (m.includes("email not confirmed")) { return "Confirma tu correo antes de iniciar sesión (revisa tu bandeja)."; }
        if (m.includes("rate limit") || m.includes("too many")) { return "Demasiados intentos. Espera un momento e inténtalo de nuevo."; }
        if (m.includes("password")) { return "La contraseña debe tener al menos 6 caracteres."; }
        if (m.includes("failed to fetch") || m.includes("network")) { return "No hay conexión con el servidor. Revisa tu internet."; }
        return "No se pudo completar: " + ((error && error.message) || "error desconocido");
    }

    function setFlags(user) {
        try {
            localStorage.setItem(MARK, JSON.stringify({ id: user.id, email: user.email }));
            sessionStorage.setItem("coro_logged_in", "true");
            sessionStorage.setItem("coro_user_email", user.email || "");
        } catch (e) { /* ok */ }
    }

    /* escribe en localStorage sin disparar la sincronización hacia el servidor */
    let silent = false;
    function setLocal(key, value) {
        silent = true;
        try {
            if (value == null || value === "") { localStorage.removeItem(key); } else { localStorage.setItem(key, value); }
        } finally { silent = false; }
    }

    /* ---------- cuentas ---------- */

    async function signUp(email, password, meta) {
        const { data, error } = await client.auth.signUp({ email, password, options: { data: meta || {} } });
        if (error) { throw new Error(friendlyAuthError(error)); }
        if (!data.session) {
            const e = new Error("Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.");
            e.needsConfirm = true;
            throw e;
        }
        setFlags(data.user);
        await pullProfile();
        return data.user;
    }

    async function signIn(email, password) {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) { throw new Error(friendlyAuthError(error)); }
        setFlags(data.user);
        await pullProfile();
        return data.user;
    }

    async function signOut() {
        clearLocalSession();
        try { await client.auth.signOut({ scope: "local" }); } catch (e) { /* ok */ }
        try { sessionStorage.removeItem("coro_logged_in"); sessionStorage.removeItem("coro_user_email"); sessionStorage.removeItem("coro_is_admin"); } catch (e) { /* ok */ }
    }

    async function userId() {
        const mark = readMark();
        if (mark && mark.id) { return mark.id; }
        const { data } = await client.auth.getSession();
        return data && data.session ? data.session.user.id : null;
    }

    /* ---------- perfil ---------- */

    async function getProfile(id) {
        const uid = id || await userId();
        if (!uid) { return null; }
        const { data, error } = await client.from("profiles").select("*").eq("id", uid).maybeSingle();
        if (error) { throw fail(error); }
        return data;
    }

    /* baja el perfil del servidor y lo copia a los datos que ya usa la página */
    async function pullProfile() {
        const p = await getProfile();
        if (!p) { return null; }
        setLocal("coro_profile_name", p.name);
        setLocal("coro_profile_country", p.country);
        setLocal("coro_profile_region", p.region);
        setLocal("coro_profile_description", p.bio);
        setLocal("coro_profile_indigenous_language", p.indigenous);
        if (p.lang && !localStorage.getItem("coro_profile_language")) { setLocal("coro_profile_language", p.lang); }
        return p;
    }

    let pushTimer = null;
    function pushProfile() {
        clearTimeout(pushTimer);
        pushTimer = setTimeout(async () => {
            if (!active()) { return; }
            const uid = await userId();
            if (!uid) { return; }
            const patch = {
                name: (localStorage.getItem("coro_profile_name") || "").trim() || "Usuario CORO",
                country: localStorage.getItem("coro_profile_country") || null,
                region: localStorage.getItem("coro_profile_region") || null,
                bio: localStorage.getItem("coro_profile_description") || "",
                indigenous: localStorage.getItem("coro_profile_indigenous_language") || null,
                lang: (global.CORO && CORO.i18n && CORO.i18n.lang) || "es"
            };
            patch.hue = Math.abs(hashName(patch.name)) % 360;
            await client.from("profiles").update(patch).eq("id", uid);
            document.dispatchEvent(new CustomEvent("coro:profilesaved"));
        }, 900);
    }

    function hashName(s) {
        let h = 0;
        for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
        return h;
    }

    if (enabled) {
        const origSet = Storage.prototype.setItem;
        const WATCH = /^coro_profile_(name|country|region|description|indigenous_language)$/;
        Storage.prototype.setItem = function (key, value) {
            const r = origSet.apply(this, arguments);
            if (!silent && this === global.localStorage && WATCH.test(key) && active()) { pushProfile(); }
            return r;
        };
        document.addEventListener("coro:langchange", () => { if (active()) { pushProfile(); } });
    }

    async function updateProfile(patch) {
        const uid = await userId();
        const { error } = await client.from("profiles").update(patch).eq("id", uid);
        if (error) { throw fail(error); }
    }

    /* ---------- directorio, amigos ---------- */

    async function listProfiles() {
        const { data, error } = await client.from("profiles").select("*").order("created_at", { ascending: false }).limit(500);
        if (error) { throw fail(error); }
        return data || [];
    }

    async function listRequests() {
        const { data, error } = await client.from("friend_requests").select("*");
        if (error) { throw fail(error); }
        return data || [];
    }

    async function sendRequest(to) {
        const uid = await userId();
        const { error } = await client.from("friend_requests").insert({ sender: uid, receiver: to });
        if (error && error.code !== "23505") { throw fail(error); }
    }

    async function acceptRequest(from) {
        const uid = await userId();
        const { error } = await client.from("friend_requests").update({ status: "accepted" }).eq("sender", from).eq("receiver", uid);
        if (error) { throw fail(error); }
    }

    async function deleteRelation(other) {
        const uid = await userId();
        const { error } = await client.from("friend_requests").delete()
            .or(`and(sender.eq.${uid},receiver.eq.${other}),and(sender.eq.${other},receiver.eq.${uid})`);
        if (error) { throw fail(error); }
    }

    /* ---------- mensajes ---------- */

    async function recentMessages() {
        const { data, error } = await client.from("messages").select("id,sender,receiver,body,image,lang,read,created_at")
            .order("created_at", { ascending: false }).limit(300);
        if (error) { throw fail(error); }
        return data || [];
    }

    async function history(other) {
        const uid = await userId();
        const { data, error } = await client.from("messages").select("id,sender,receiver,body,image,lang,read,created_at")
            .or(`and(sender.eq.${uid},receiver.eq.${other}),and(sender.eq.${other},receiver.eq.${uid})`)
            .order("created_at", { ascending: true }).limit(300);
        if (error) { throw fail(error); }
        return data || [];
    }

    async function sendMessage(to, msg) {
        const { data, error } = await client.from("messages")
            .insert({ receiver: to, body: msg.body || "", image: msg.image || null, lang: msg.lang || "es" })
            .select().single();
        if (error) { throw fail(error); }
        return data;
    }

    async function markRead(from) {
        const uid = await userId();
        await client.from("messages").update({ read: true }).eq("sender", from).eq("receiver", uid).eq("read", false);
    }

    /* tiempo real: devuelve una función para cancelar */
    function subscribe(table, onChange) {
        if (!enabled) { return () => {}; }
        const name = "coro-" + table + "-" + Math.random().toString(36).slice(2, 7);
        const channel = client.channel(name)
            .on("postgres_changes", { event: "*", schema: "public", table }, (payload) => { try { onChange(payload); } catch (e) { /* ok */ } })
            .subscribe();
        return () => { try { client.removeChannel(channel); } catch (e) { /* ok */ } };
    }

    /* ---------- contenido social: publicaciones, comentarios, Pensamientos, comunidades ---------- */

    function unwrap(res) {
        if (res.error) { throw fail(res.error); }
        return res.data;
    }

    /* las listas largas de ids se piden por tandas para no pasar el límite de la URL */
    async function inChunks(table, select, column, ids) {
        const list = Array.from(new Set(ids || [])).filter(Boolean);
        const out = [];
        for (let i = 0; i < list.length; i += 60) {
            const part = list.slice(i, i + 60);
            const rows = unwrap(await client.from(table).select(select).in(column, part));
            out.push(...(rows || []));
        }
        return out;
    }

    async function uploadImage(dataUrl) {
        const uid = await userId();
        const blob = await (await fetch(dataUrl)).blob();
        const ext = { "image/png": "png", "image/webp": "webp", "image/gif": "gif" }[blob.type] || "jpg";
        const path = uid + "/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
        const { error } = await client.storage.from("post-images").upload(path, blob, { contentType: blob.type || "image/jpeg", cacheControl: "31536000" });
        if (error) { throw fail(error); }
        return client.storage.from("post-images").getPublicUrl(path).data.publicUrl;
    }

    async function uploadVideo(file) {
        const uid = await userId();
        const ext = file.type === "video/webm" ? "webm" : "mp4";
        const path = uid + "/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
        const { error } = await client.storage.from("lesson-videos").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (error) { throw fail(error); }
        return client.storage.from("lesson-videos").getPublicUrl(path).data.publicUrl;
    }

    /* video de una publicación (cualquier persona con sesión; hasta 25 MB) */
    async function uploadPostVideo(file) {
        const uid = await userId();
        const ext = file.type === "video/webm" ? "webm" : file.type === "video/quicktime" ? "mov" : "mp4";
        const path = uid + "/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
        const { error } = await client.storage.from("post-videos").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (error) { throw fail(error); }
        return client.storage.from("post-videos").getPublicUrl(path).data.publicUrl;
    }

    async function deleteVideoByUrl(url) {
        const m = String(url || "").match(/\/lesson-videos\/(.+?)(?:\?.*)?$/);
        if (!m) { return; }
        try { await client.storage.from("lesson-videos").remove([decodeURIComponent(m[1])]); } catch (e) { /* ok */ }
    }

    /* "Me gusta" genérico: tabla de likes + columna del elemento */
    async function setLike(table, column, id, on) {
        const uid = await userId();
        if (on) {
            const { error } = await client.from(table).insert({ [column]: id, user_id: uid });
            if (error && error.code !== "23505") { throw fail(error); }
        } else {
            const { error } = await client.from(table).delete().eq(column, id).eq("user_id", uid);
            if (error) { throw fail(error); }
        }
    }

    const social = {
        /* publicaciones */
        listPosts: async (limit) => unwrap(await client.from("posts").select("*").order("pinned", { ascending: false }).order("created_at", { ascending: false }).limit(limit || 60)),
        getPost: async (id) => unwrap(await client.from("posts").select("*").eq("id", id).maybeSingle()),
        createPost: async (p) => unwrap(await client.from("posts").insert({
            body: p.body || "", images: p.images || [], lang: p.lang || "es", community: p.community || null, video: p.video || null
        }).select().single()),
        setPinned: async (id, on) => { unwrap(await client.rpc("set_post_pinned", { p_id: id, p_on: !!on })); },
        deletePost: async (id) => { unwrap(await client.from("posts").delete().eq("id", id)); },
        postLikes: (ids) => inChunks("post_likes", "post_id,user_id", "post_id", ids),
        likePost: (id, on) => setLike("post_likes", "post_id", id, on),

        /* comentarios */
        listComments: (postIds) => inChunks("comments", "*", "post_id", postIds),
        getComment: async (id) => unwrap(await client.from("comments").select("*").eq("id", id).maybeSingle()),
        addComment: async (c) => unwrap(await client.from("comments").insert({
            post_id: c.post_id, parent: c.parent || null, body: c.body, lang: c.lang || "es"
        }).select().single()),
        deleteComment: async (id) => { unwrap(await client.from("comments").delete().eq("id", id)); },
        commentLikes: (ids) => inChunks("comment_likes", "comment_id,user_id", "comment_id", ids),
        likeComment: (id, on) => setLike("comment_likes", "comment_id", id, on),

        /* Pensamientos */
        listThoughts: async (limit) => unwrap(await client.from("thoughts").select("*").order("created_at", { ascending: false }).limit(limit || 150)),
        addThought: async (t) => unwrap(await client.from("thoughts").insert({
            body: t.body, lang: t.lang || "es", cc: t.cc || null, lat: t.lat ?? null, lon: t.lon ?? null
        }).select().single()),
        deleteThought: async (id) => { unwrap(await client.from("thoughts").delete().eq("id", id)); },
        thoughtLikes: (ids) => inChunks("thought_likes", "thought_id,user_id", "thought_id", ids),
        likeThought: (id, on) => setLike("thought_likes", "thought_id", id, on),

        /* comunidades */
        listCommunities: async () => unwrap(await client.from("communities").select("*").order("created_at", { ascending: true }).limit(300)),
        createCommunity: async (c) => unwrap(await client.from("communities").insert({
            name: c.name, description: c.description, region: c.region, category: c.category, lang: c.lang || "es"
        }).select().single()),
        deleteCommunity: async (id) => { unwrap(await client.from("communities").delete().eq("id", id)); },
        listMembers: async () => unwrap(await client.from("community_members").select("community_id,user_id").limit(5000)),
        setMember: async (id, on) => {
            const uid = await userId();
            if (on) {
                const { error } = await client.from("community_members").insert({ community_id: id, user_id: uid });
                if (error && error.code !== "23505") { throw fail(error); }
            } else {
                const { error } = await client.from("community_members").delete().eq("community_id", id).eq("user_id", uid);
                if (error) { throw fail(error); }
            }
        },

        /* Aprendemos: temas (admin) y opiniones */
        listLessons: async () => unwrap(await client.from("lessons").select("*").order("created_at", { ascending: false }).limit(200)),
        addLesson: async (l) => unwrap(await client.from("lessons").insert({
            title: l.title, category: l.category, kind: l.kind, summary: l.summary || "",
            body: l.body || "", image: l.image || null, video: l.video || null
        }).select().single()),
        updateLesson: async (id, l) => unwrap(await client.from("lessons").update({
            title: l.title, category: l.category, kind: l.kind, summary: l.summary || "",
            body: l.body || "", image: l.image || null, video: l.video || null
        }).eq("id", id).select().single()),
        deleteLesson: async (id) => { unwrap(await client.from("lessons").delete().eq("id", id)); },
        listLessonComments: async (lessonId) => unwrap(await client.from("lesson_comments").select("*").eq("lesson_id", lessonId).order("created_at", { ascending: true }).limit(300)),
        addLessonComment: async (lessonId, body) => unwrap(await client.from("lesson_comments").insert({ lesson_id: lessonId, body }).select().single()),
        deleteLessonComment: async (id) => { unwrap(await client.from("lesson_comments").delete().eq("id", id)); },

        /* moderación */
        createReport: async (r) => {
            const { data, error } = await client.from("reports").insert({
                target_type: r.type, target_id: String(r.id), reason: r.reason,
                details: r.details || "", excerpt: (r.excerpt || "").slice(0, 300),
                target_author_name: r.author || null
            }).select().single();
            if (error) { if (error.code === "23505") { return { duplicate: true }; } throw fail(error); }
            return data;
        },
        listReports: async () => unwrap(await client.from("reports").select("*").order("created_at", { ascending: false }).limit(300)),
        resolveReport: async (id, resolution) => unwrap(await client.from("reports").update({ status: "resolved", resolution }).eq("id", id).select().single()),
        deleteReport: async (id) => { unwrap(await client.from("reports").delete().eq("id", id)); },
        getRow: async (table, id) => unwrap(await client.from(table).select("*").eq("id", id).maybeSingle()),

        uploadImage,
        uploadPostVideo,
        uploadVideo,
        deleteVideoByUrl
    };

    /* guarda en este navegador la lista de comunidades del servidor para que todas las páginas la lean al instante */
    async function syncCommunities() {
        try {
            const rows = await social.listCommunities();
            localStorage.setItem("coro_remote_communities", JSON.stringify(rows));
            return rows;
        } catch (e) { return null; }
    }

    /* ---------- traducción con IA (náhuatl / maya): función "translate" de Supabase ---------- */

    /* Nombres posibles de la función (Supabase a veces le pone un nombre automático al crearla desde el celular) */
    const AI_NAMES = (cfg.aiFunctions && cfg.aiFunctions.length) ? cfg.aiFunctions : ["translate", "clever-endpoint", "swift-task"];
    let aiName = null;

    async function callAi(name, body) {
        const { data, error } = await client.functions.invoke(name, { body });
        if (error) {
            let detail = error.message || "error";
            try {
                if (error.context && error.context.status) {
                    let msg = "";
                    try { const j = await error.context.json(); msg = j.error || j.message || JSON.stringify(j); } catch (e) { /* ok */ }
                    detail = "HTTP " + error.context.status + (msg ? " · " + msg : "");
                }
            } catch (e) { /* ok */ }
            throw new Error(detail);
        }
        if (!data || typeof data.text !== "string" || !data.text) {
            throw new Error((data && data.error) || "sin traducción");
        }
        /* descarta respuestas donde el modelo "piensa en voz alta" o se sale del formato */
        if (/\b(Hmm|Let me|Wait,|I should|I'm not|I am not|Translation to|Nahuatl translation|Yucatec|Final:|Note:)\b/i.test(data.text) ||
            data.text.length > String(body.text).length * 3 + 60) {
            throw new Error("HTTP 502 · respuesta no válida");
        }
        return data.text;
    }

    async function aiTranslate(text, from, to) {
        if (!enabled) { throw new Error("sin servidor"); }
        const body = { text, from, to };
        if (aiName) { return callAi(aiName, body); }
        let last = null;
        for (const name of AI_NAMES) {
            try {
                const out = await callAi(name, body);
                aiName = name;
                return out;
            } catch (e) {
                last = e;
                /* errores reales de la función (límite, sesión…) no se prueban con otro nombre */
                if (/HTTP (400|401|429|502)/.test(String(e.message))) { throw e; }
            }
        }
        throw last || new Error("sin traducción");
    }


    /* ---------- chat de apoyo (misma función de Supabase, modo "chat") ---------- */
    async function aiChat(messages) {
        if (!enabled || !active()) { throw new Error("sin servidor"); }
        const body = { mode: "chat", messages: messages.slice(-12).map((m) => ({ role: m.role, content: String(m.content).slice(0, 1500) })) };
        const names = aiName ? [aiName] : AI_NAMES;
        let last = null;
        for (const name of names) {
            const { data, error } = await client.functions.invoke(name, { body });
            if (error) {
                let detail = error.message || "error";
                try { if (error.context && error.context.status) { let msg = ""; try { const j = await error.context.json(); msg = j.error || ""; } catch (e) { /* ok */ } detail = "HTTP " + error.context.status + (msg ? " · " + msg : ""); } } catch (e) { /* ok */ }
                last = new Error(detail);
                if (/HTTP (400|401|429|502)/.test(detail)) { throw last; }
                continue;
            }
            if (data && typeof data.reply === "string" && data.reply) { aiName = name; return { reply: data.reply, flag: data.flag || null }; }
            last = new Error((data && data.error) || "sin respuesta");
        }
        throw last || new Error("sin respuesta");
    }

    /* ---------- ideas y solicitudes (tablas de Supabase) ---------- */
    const community = {
        listIdeas: async () => {
            const ideas = unwrap(await client.from("ideas").select("*").order("created_at", { ascending: false }).limit(300));
            const votes = unwrap(await client.from("idea_votes").select("idea_id,user_id").limit(5000));
            return { ideas, votes };
        },
        addIdea: async (row) => unwrap(await client.from("ideas").insert(row).select().single()),
        deleteIdea: async (id) => { unwrap(await client.from("ideas").delete().eq("id", id)); },
        vote: async (ideaId, uid) => { unwrap(await client.from("idea_votes").insert({ idea_id: ideaId, user_id: uid })); },
        unvote: async (ideaId, uid) => { unwrap(await client.from("idea_votes").delete().eq("idea_id", ideaId).eq("user_id", uid)); },
        listBoard: async () => unwrap(await client.from("board_items").select("*").order("created_at", { ascending: true }).limit(500)),
        addBoard: async (row) => unwrap(await client.from("board_items").insert(row).select().single()),
        moveBoard: async (id, x, y) => { unwrap(await client.from("board_items").update({ x, y }).eq("id", id)); },
        deleteBoard: async (id) => { unwrap(await client.from("board_items").delete().eq("id", id)); },
        sendEquipment: async (row) => { unwrap(await client.from("equipment_requests").insert(row)); },
        myEquipment: async () => unwrap(await client.from("equipment_requests").select("id,kind,item,status,created_at").order("created_at", { ascending: false }).limit(50)),
        equipmentStats: async () => { const r = await client.rpc("equipment_stats"); return unwrap(r); }
    };

    /* ---------- datos extra del perfil y quién los ve (profile_details + RPC get_profile_details) ---------- */
    const profileDetails = {
        get: async () => { const uid = await userId(); if (!uid) { return null; } return unwrap(await client.from("profile_details").select("*").eq("user_id", uid).maybeSingle()); },
        save: async (row) => { const uid = await userId(); if (!uid) { throw new Error("Sin sesión"); } row.user_id = uid; row.updated_at = new Date().toISOString(); return unwrap(await client.from("profile_details").upsert(row).select().single()); },
        remove: async () => { const uid = await userId(); if (!uid) { return; } unwrap(await client.from("profile_details").delete().eq("user_id", uid)); },
        view: async (target) => unwrap(await client.rpc("get_profile_details", { target }))
    };

    /* ---------- mis datos: descargar y eliminar cuenta ---------- */
    async function exportMine() {
        const uid = await userId();
        const out = { exportado: new Date().toISOString(), usuario: uid, perfil: null, mensajes: [], publicaciones: [], pensamientos: [], ideas: [], solicitudes_equipos: [] };
        if (!enabled || !uid) { return out; }
        const safe = async (q) => { try { const r = await q; return r.error ? [] : (r.data || []); } catch (e) { return []; } };
        out.perfil = (await safe(client.from("profiles").select("*").eq("id", uid)))[0] || null;
        out.mensajes = await safe(client.from("messages").select("*").or("sender.eq." + uid + ",receiver.eq." + uid).limit(5000));
        out.publicaciones = await safe(client.from("posts").select("*").eq("author", uid).limit(2000));
        out.pensamientos = await safe(client.from("thoughts").select("*").eq("author", uid).limit(2000));
        out.ideas = await safe(client.from("ideas").select("*").eq("user_id", uid));
        out.perfil_detalles = (await safe(client.from("profile_details").select("*").eq("user_id", uid)))[0] || null;
        out.pizarron = await safe(client.from("board_items").select("*").eq("user_id", uid));
        out.solicitudes_equipos = await safe(client.from("equipment_requests").select("*").eq("user_id", uid));
        return out;
    }
    async function deleteAccount() {
        if (!enabled) { return false; }
        const { error } = await client.rpc("delete_my_account");
        if (error) { throw new Error(error.message || "no se pudo eliminar"); }
        clearLocalSession();
        try { await client.auth.signOut({ scope: "local" }); } catch (e) { /* ok */ }
        return true;
    }

    /* ---------- comprobación de sesión en cada página ---------- */

    async function verify() {
        if (!enabled || PUBLIC) { return; }
        if (!readMark()) { return; }
        try {
            const { data } = await client.auth.getSession();
            if (!data || !data.session) {
                clearLocalSession();
                try { sessionStorage.removeItem("coro_logged_in"); } catch (e) { /* ok */ }
                location.href = "login.html";
            } else if (!localStorage.getItem("coro_profile_name")) {
                await pullProfile();
            }
        } catch (e) { /* sin red: seguimos con lo que hay */ }
    }
    verify();

    global.CORO = Object.assign(global.CORO || {}, {
        backend: {
            enabled, active, client: () => client,
            signUp, signIn, signOut, userId, getProfile, pullProfile, updateProfile,
            listProfiles, listRequests, sendRequest, acceptRequest, deleteRelation,
            recentMessages, history, sendMessage, markRead, subscribe,
            social, syncCommunities, aiTranslate, aiChat, community, profileDetails, exportMine, deleteAccount
        }
    });

})(window);
