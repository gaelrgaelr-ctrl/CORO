/* ==================================================
   CORO — AMIGOS (datos y reglas)
   Directorio de personas, solicitudes y amistades.
   Todo vive en este navegador (localStorage): las personas de ejemplo
   están sembradas y las cuentas que se crean en este equipo también
   aparecen en el buscador, de modo que otra cuenta puede encontrarte.
================================================== */

(function (global) {
    "use strict";

    const K_USERS = "coro_directory_users";   // cuentas reales creadas en este navegador
    const K_SOCIAL = "coro_social";           // { requests:[], friends:[] }
    const K_VIS = "coro_discoverable";

    /* nombre, país, bandera, idioma, bio (en su idioma), intereses */
    const SEED = [
        ["Aiko Nakamura", "Japón", "🇯🇵", "ja", "テクノロジーと言語が好きです。", "tecnología idiomas anime"],
        ["Lucas Silva", "Brasil", "🇧🇷", "pt", "Amo música, futebol e conhecer culturas.", "música fútbol cultura"],
        ["Maya Chen", "China", "🇨🇳", "zh", "我喜欢旅行和摄影。", "viajes fotografía"],
        ["Sofía Herrera", "México", "🇲🇽", "es", "Maestra de primaria. Me encanta la cocina tradicional.", "educación cocina cultura"],
        ["Noah Williams", "Estados Unidos", "🇺🇸", "en", "Software developer and amateur linguist.", "tecnología idiomas"],
        ["Camille Dubois", "Francia", "🇫🇷", "fr", "Passionnée d'art, de cinéma et de voyages.", "arte cine viajes"],
        ["Jonas Weber", "Alemania", "🇩🇪", "de", "Ich liebe Wandern und Geschichte.", "naturaleza historia"],
        ["Giulia Rossi", "Italia", "🇮🇹", "it", "Cucina, arte e tanta curiosità.", "cocina arte"],
        ["Min-jun Park", "Corea del Sur", "🇰🇷", "ko", "음악과 언어 교환을 좋아해요.", "música idiomas"],
        ["Fatima Al-Sayed", "Egipto", "🇪🇬", "ar", "أحب القراءة والتاريخ القديم.", "historia lectura"],
        ["Aarav Sharma", "India", "🇮🇳", "hi", "मुझे विज्ञान और संगीत पसंद है।", "ciencia música"],
        ["Anastasia Volkova", "Rusia", "🇷🇺", "ru", "Люблю литературу и путешествия.", "literatura viajes"],
        ["Emre Yıldız", "Turquía", "🇹🇷", "tr", "Tarih ve yemek kültürüne meraklıyım.", "historia cocina"],
        ["Daan de Vries", "Países Bajos", "🇳🇱", "nl", "Ik fiets graag en leer talen.", "bicicleta idiomas"],
        ["Elin Johansson", "Suecia", "🇸🇪", "sv", "Jag älskar naturen och fika.", "naturaleza cocina"],
        ["Amani Mwangi", "Kenia", "🇰🇪", "sw", "Napenda michezo na utamaduni wetu.", "deporte cultura"],
        ["Linh Nguyen", "Vietnam", "🇻🇳", "vi", "Mình thích nấu ăn và du lịch.", "cocina viajes"],
        ["Putri Wijaya", "Indonesia", "🇮🇩", "id", "Saya suka batik dan fotografi.", "arte fotografía"],
        ["Quispe Mamani", "Perú", "🇵🇪", "es", "Hablo quechua y español. Cuido la memoria de mi pueblo.", "quechua cultura lenguas indígenas"],
        ["Xóchitl Ramírez", "México", "🇲🇽", "es", "Aprendiendo náhuatl con mi abuela.", "náhuatl lenguas indígenas educación"],
        ["Itzel Canul", "México", "🇲🇽", "es", "Maya peninsular. Enseño lengua y tradiciones.", "maya lenguas indígenas tradiciones"],
        ["Tomás Cruz", "Guatemala", "🇬🇹", "es", "Músico de marimba y defensor de las lenguas mayas.", "música lenguas indígenas"],
        ["Valentina Torres", "Argentina", "🇦🇷", "es", "Escribo poesía y estudio historia.", "poesía historia"],
        ["Diego Fernández", "España", "🇪🇸", "es", "Ingeniero y viajero. Siempre aprendiendo.", "tecnología viajes"],
        ["Isabela Costa", "Portugal", "🇵🇹", "pt", "Fotógrafa e amante do mar.", "fotografía naturaleza"],
        ["Oliver Smith", "Reino Unido", "🇬🇧", "en", "Teacher, reader and tea enthusiast.", "educación lectura"],
        ["Zoe Tremblay", "Canadá", "🇨🇦", "en", "Outdoors, hockey and community projects.", "naturaleza comunidad"],
        ["Hemi Walker", "Nueva Zelanda", "🇳🇿", "en", "Learning te reo Māori and sharing our stories.", "maori lenguas indígenas"],
        ["Chloe Anderson", "Australia", "🇦🇺", "en", "Marine biologist. Ask me about the reef!", "ciencia naturaleza"],
        ["Kwame Mensah", "Ghana", "🇬🇭", "en", "Storyteller, drummer and teacher.", "música historia"],
        ["Lerato Dlamini", "Sudáfrica", "🇿🇦", "en", "Community organiser, loves languages.", "comunidad idiomas"],
        ["Mateo Rojas", "Colombia", "🇨🇴", "es", "Café, ciclismo y mucha salsa.", "música deporte"],
        ["Camila Soto", "Chile", "🇨🇱", "es", "Aprendo mapudungun y cuido la cordillera.", "mapudungun lenguas indígenas naturaleza"],
        ["Yuki Tanaka", "Japón", "🇯🇵", "ja", "ゲームと日本語を教えています。", "videojuegos idiomas"],
        ["Hana Kim", "Corea del Sur", "🇰🇷", "ko", "웹툰과 요리를 좋아해요.", "arte cocina"],
        ["Pedro Alves", "Brasil", "🇧🇷", "pt", "Professor de geografia e capoeirista.", "educación deporte"],
        ["Léa Martin", "Francia", "🇫🇷", "fr", "Étudiante en langues, j'adore apprendre.", "idiomas educación"],
        ["Marta Kowalska", "Polonia", "🇵🇱", "en", "Historian who loves folk art and languages.", "historia arte"],
        ["Ibrahim Yusuf", "Nigeria", "🇳🇬", "en", "Hausa and English speaker, football fan.", "deporte idiomas"]
    ];

    const INCOMING = [3, 19, 24]; // personas que "te envían" solicitud al iniciar

    function hash(text) {
        let h = 5381;
        String(text).split("").forEach((c) => { h = ((h << 5) + h + c.charCodeAt(0)) | 0; });
        return Math.abs(h);
    }

    function slug(name) {
        return name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
    }

    const seeded = SEED.map((s, i) => ({
        id: "s" + i,
        seeded: true,
        name: s[0],
        handle: slug(s[0]),
        country: s[1],
        flag: s[2],
        lang: s[3],
        bio: s[4],
        tags: s[5],
        hue: hash(s[0]) % 360
    }));

    /* ---------- almacenamiento ---------- */

    function read(key, fallback) {
        try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
    }
    function write(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ok */ }
    }

    function myEmail() {
        try { return (sessionStorage.getItem("coro_user_email") || "").trim().toLowerCase(); } catch (e) { return ""; }
    }
    function myName() {
        try { return (localStorage.getItem("coro_profile_name") || "").trim(); } catch (e) { return ""; }
    }
    function myId() { return "u" + hash(myEmail() || "local"); }

    function social() {
        const s = read(K_SOCIAL, null) || {};
        s.requests = Array.isArray(s.requests) ? s.requests : [];
        s.friends = Array.isArray(s.friends) ? s.friends : [];
        return s;
    }
    function saveSocial(s) { write(K_SOCIAL, s); }

    function isDiscoverable() {
        try { return localStorage.getItem(K_VIS) !== "0"; } catch (e) { return true; }
    }
    function setDiscoverable(on) {
        try { localStorage.setItem(K_VIS, on ? "1" : "0"); } catch (e) { /* ok */ }
        syncSelf();
    }

    /* cuenta propia dentro del directorio del navegador */
    function syncSelf() {
        const name = myName();
        if (!name) { return; }
        const users = read(K_USERS, []);
        const id = myId();
        const entry = {
            id,
            name,
            handle: slug(name) + "." + String(hash(myEmail() || "local")).slice(0, 3),
            country: (localStorage.getItem("coro_profile_country") || "").trim(),
            flag: "🌎",
            lang: (global.CORO && CORO.i18n && CORO.i18n.lang) || "es",
            bio: (localStorage.getItem("coro_profile_bio") || "Nuevo en CORO.").trim(),
            tags: "comunidad",
            hue: hash(name) % 360,
            visible: isDiscoverable(),
            real: true,
            email: myEmail()
        };
        const i = users.findIndex((u) => u.id === id);
        if (i >= 0) { users[i] = Object.assign(users[i], entry); } else { users.push(entry); }
        write(K_USERS, users);
    }

    function me() {
        syncSelf();
        return read(K_USERS, []).find((u) => u.id === myId()) || null;
    }

    function everyone() {
        const own = myId();
        const real = read(K_USERS, []).filter((u) => u.id !== own && u.visible !== false);
        return real.concat(seeded);
    }

    function byId(id) {
        return seeded.find((u) => u.id === id) || read(K_USERS, []).find((u) => u.id === id) || null;
    }

    /* ---------- relaciones ---------- */

    function friendIds() {
        const own = myId();
        return social().friends.filter((p) => p.indexOf(own) >= 0).map((p) => (p[0] === own ? p[1] : p[0]));
    }
    function isFriend(id) { return friendIds().indexOf(id) >= 0; }

    function sentTo(id) {
        const own = myId();
        return social().requests.find((r) => r.from === own && r.to === id && r.state === "pending") || null;
    }
    function incomingFrom(id) {
        const own = myId();
        return social().requests.find((r) => r.to === own && r.from === id && r.state === "pending") || null;
    }
    function incoming() {
        const own = myId();
        return social().requests.filter((r) => r.to === own && r.state === "pending");
    }
    function outgoing() {
        const own = myId();
        return social().requests.filter((r) => r.from === own && r.state === "pending");
    }

    function status(id) {
        if (isFriend(id)) { return "friend"; }
        if (incomingFrom(id)) { return "incoming"; }
        if (sentTo(id)) { return "sent"; }
        return "none";
    }

    function emit() { document.dispatchEvent(new CustomEvent("coro:friendschange")); }

    function makeFriends(a, b, s) {
        if (!s.friends.some((p) => p.indexOf(a) >= 0 && p.indexOf(b) >= 0)) { s.friends.push([a, b]); }
    }

    function send(id) {
        const s = social(), own = myId();
        if (id === own || isFriend(id) || sentTo(id)) { return; }
        const back = incomingFrom(id);
        if (back) { accept(id); return; }
        s.requests.push({ from: own, to: id, ts: Date.now(), state: "pending" });
        saveSocial(s);
        emit();
    }

    function cancel(id) {
        const s = social(), own = myId();
        s.requests = s.requests.filter((r) => !(r.from === own && r.to === id && r.state === "pending"));
        saveSocial(s);
        emit();
    }

    function accept(id) {
        const s = social(), own = myId();
        s.requests = s.requests.filter((r) => !(r.to === own && r.from === id));
        s.requests = s.requests.filter((r) => !(r.from === own && r.to === id));
        makeFriends(own, id, s);
        saveSocial(s);
        emit();
    }

    function decline(id) {
        const s = social(), own = myId();
        s.requests = s.requests.filter((r) => !(r.to === own && r.from === id));
        saveSocial(s);
        emit();
    }

    function remove(id) {
        const s = social(), own = myId();
        s.friends = s.friends.filter((p) => !(p.indexOf(own) >= 0 && p.indexOf(id) >= 0));
        saveSocial(s);
        emit();
    }

    /* ---------- simulación de respuestas ---------- */

    function notify(data) {
        if (global.CORO && CORO.notify) { CORO.notify(data); }
    }

    function tick() {
        const own = myId();
        const s = social();
        let changed = false;

        /* las personas de ejemplo responden a tus solicitudes */
        s.requests.slice().forEach((r) => {
            if (r.from !== own || r.state !== "pending") { return; }
            const target = byId(r.to);
            if (!target || !target.seeded) { return; }
            const wait = 6000 + (hash(r.to + r.ts) % 14000);
            if (Date.now() - r.ts < wait) { return; }
            s.requests = s.requests.filter((x) => x !== r);
            if (hash(r.to) % 7 !== 0) {
                makeFriends(own, r.to, s);
                notify({ icon: "🤝", title: target.name + " aceptó tu solicitud", text: "Ya son amigos en CORO.", href: "amigos.html" });
            }
            changed = true;
        });

        /* solicitudes que llegan solas (una sola vez por cuenta) */
        const seedKey = "coro_friends_seeded_" + own;
        let seededFlag = false;
        try { seededFlag = localStorage.getItem(seedKey) === "1"; } catch (e) { seededFlag = true; }
        if (!seededFlag && myName()) {
            INCOMING.forEach((index, n) => {
                s.requests.push({ from: "s" + index, to: own, ts: Date.now() - (n + 1) * 3600000, state: "pending" });
            });
            try { localStorage.setItem(seedKey, "1"); } catch (e) { /* ok */ }
            changed = true;
            const first = seeded[INCOMING[0]];
            setTimeout(() => notify({ icon: "👋", title: first.name + " quiere ser tu amigo", text: "Tienes solicitudes de amistad nuevas.", href: "amigos.html" }), 2500);
        }

        if (changed) { saveSocial(s); emit(); }
    }

    /* número de solicitudes pendientes, para insignias */
    function pendingCount() { return incoming().length; }

    function paintBadge() {
        document.querySelectorAll('.nav-item[href="amigos.html"]').forEach((a) => {
            let b = a.querySelector(".nav-badge");
            const n = global.CORO.friends.pendingCount();
            if (!n) { if (b) { b.remove(); } return; }
            if (!b) { b = document.createElement("span"); b.className = "nav-badge"; a.appendChild(b); }
            b.textContent = n;
            b.setAttribute("data-no-i18n", "");
        });
    }

    function init() {
        if (sessionStorage.getItem("coro_logged_in") !== "true") { return; }
        document.addEventListener("coro:friendschange", paintBadge);
        paintBadge();
        if (useRemote()) {
            remoteRefresh();
            const bk = B();
            bk.subscribe("friend_requests", remoteRefresh);
            setInterval(remoteRefresh, 30000);
            return;
        }
        syncSelf();
        tick();
        paintBadge();
        setInterval(tick, 4000);
        document.addEventListener("coro:langchange", syncSelf);
    }

    /* ================== MODO SERVIDOR (Supabase) ================== */

    const B = () => (global.CORO && CORO.backend) || null;
    const useRemote = () => !!(B() && B().active());

    const R = { me: null, profiles: [], requests: [], ready: false, myId: null, known: null };

    function shape(p) {
        return {
            id: p.id, name: p.name, handle: p.handle, country: p.country || "", flag: "🌎",
            lang: p.lang || "es", bio: p.bio || "", tags: "", hue: p.hue == null ? 200 : p.hue,
            real: true, visible: p.visible !== false
        };
    }

    async function remoteRefresh() {
        const b = B();
        if (!b || !b.active()) { return; }
        try {
            R.myId = await b.userId();
            const [profiles, requests] = await Promise.all([b.listProfiles(), b.listRequests()]);
            R.profiles = profiles.map(shape);
            R.me = R.profiles.find((p) => p.id === R.myId) || R.me;
            R.requests = requests;
            R.ready = true;
            announceChanges();
            emit();
        } catch (e) { /* sin conexión: se conserva lo anterior */ }
    }

    /* avisa de solicitudes nuevas y de solicitudes aceptadas */
    function announceChanges() {
        const incomingNow = R.requests.filter((r) => r.receiver === R.myId && r.status === "pending").map((r) => r.id);
        const acceptedNow = R.requests.filter((r) => r.sender === R.myId && r.status === "accepted").map((r) => r.id);
        if (R.known) {
            incomingNow.filter((id) => R.known.incoming.indexOf(id) < 0).forEach((id) => {
                const r = R.requests.find((x) => x.id === id), u = rById(r.sender);
                if (u) { notify({ icon: "👋", title: u.name + " quiere ser tu amigo", text: "Tienes una solicitud de amistad nueva.", href: "amigos.html" }); }
            });
            acceptedNow.filter((id) => R.known.accepted.indexOf(id) < 0).forEach((id) => {
                const r = R.requests.find((x) => x.id === id), u = rById(r.receiver);
                if (u) { notify({ icon: "🤝", title: u.name + " aceptó tu solicitud", text: "Ya son amigos en CORO.", href: "amigos.html" }); }
            });
        }
        R.known = { incoming: incomingNow, accepted: acceptedNow };
    }

    function rById(id) { return R.profiles.find((p) => p.id === id) || null; }
    function rOther(r) { return r.sender === R.myId ? r.receiver : r.sender; }
    function rRel(id) { return R.requests.find((r) => (r.sender === id && r.receiver === R.myId) || (r.receiver === id && r.sender === R.myId)) || null; }

    const remote = {
        all: () => R.profiles.filter((p) => p.id !== R.myId && (p.visible || rRel(p.id))),
        byId: rById,
        me: () => R.me,
        myId: () => R.myId,
        status(id) {
            const r = rRel(id);
            if (!r) { return "none"; }
            if (r.status === "accepted") { return "friend"; }
            return r.sender === R.myId ? "sent" : "incoming";
        },
        send(id) {
            const r = rRel(id);
            if (r && r.status === "pending" && r.receiver === R.myId) { remote.accept(id); return; }
            if (r) { return; }
            R.requests.push({ id: "tmp" + id, sender: R.myId, receiver: id, status: "pending" });
            emit();
            B().sendRequest(id).then(remoteRefresh, remoteRefresh);
        },
        cancel(id) { remote.decline(id); },
        accept(id) {
            const r = rRel(id);
            if (r) { r.status = "accepted"; }
            emit();
            B().acceptRequest(id).then(remoteRefresh, remoteRefresh);
        },
        decline(id) {
            R.requests = R.requests.filter((r) => rOther(r) !== id);
            emit();
            B().deleteRelation(id).then(remoteRefresh, remoteRefresh);
        },
        remove(id) { remote.decline(id); },
        friends: () => R.requests.filter((r) => r.status === "accepted").map((r) => rById(rOther(r))).filter(Boolean),
        incoming: () => R.requests.filter((r) => r.receiver === R.myId && r.status === "pending")
            .map((r) => Object.assign({ user: rById(r.sender) }, r)).filter((r) => r.user),
        outgoing: () => R.requests.filter((r) => r.sender === R.myId && r.status === "pending")
            .map((r) => Object.assign({ user: rById(r.receiver) }, r)).filter((r) => r.user),
        pendingCount: () => R.requests.filter((r) => r.receiver === R.myId && r.status === "pending").length,
        isDiscoverable: () => !R.me || R.me.visible !== false,
        setDiscoverable(on) {
            if (R.me) { R.me.visible = on; }
            B().updateProfile({ visible: on }).then(remoteRefresh, remoteRefresh);
        },
        syncSelf() {},
        tick() { return remoteRefresh(); }
    };

    const local = {
        all: everyone, byId, me, myId, status, send, cancel, accept, decline, remove,
        friends: () => friendIds().map(byId).filter(Boolean),
        incoming: () => incoming().map((r) => Object.assign({ user: byId(r.from) }, r)).filter((r) => r.user),
        outgoing: () => outgoing().map((r) => Object.assign({ user: byId(r.to) }, r)).filter((r) => r.user),
        pendingCount, isDiscoverable, setDiscoverable, syncSelf, tick
    };

    const api = { hash, isRemote: useRemote, ready: () => !useRemote() || R.ready };
    Object.keys(local).forEach((name) => {
        api[name] = function () { return (useRemote() ? remote : local)[name].apply(null, arguments); };
    });

    global.CORO = Object.assign(global.CORO || {}, { friends: api });

    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }

})(window);
