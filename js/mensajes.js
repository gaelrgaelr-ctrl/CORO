document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       SESSION
    ====================================== */

    const loggedIn =
        sessionStorage.getItem("coro_logged_in");

    if (loggedIn !== "true") {
        window.location.href = "login.html";
        return;
    }


    /* =====================================
       ELEMENTS
    ====================================== */

    let conversationItems =
        document.querySelectorAll(
            ".conversation-item"
        );

    const conversationSearch =
        document.getElementById(
            "conversationSearch"
        );

    const messageTabs =
        document.querySelectorAll(
            ".message-tab"
        );

    const chatName =
        document.getElementById("chatName");

    const chatAvatar =
        document.getElementById("chatAvatar");

    const infoName =
        document.getElementById("infoName");

    const infoAvatar =
        document.getElementById("infoAvatar");

    const chatMessages =
        document.getElementById("chatMessages");

    const messageForm =
        document.getElementById("messageForm");

    const messageInput =
        document.getElementById("messageInput");

    const typingIndicator =
        document.getElementById(
            "typingIndicator"
        );

    const messagesContainer =
        document.querySelector(
            ".messages-container"
        );

    const profileButton =
        document.getElementById(
            "profileButton"
        );

    const chatInfoButton =
        document.getElementById(
            "chatInfoButton"
        );

    const chatSearchButton =
        document.getElementById(
            "chatSearchButton"
        );

    const emojiButton =
        document.getElementById(
            "emojiButton"
        );

    const attachButton =
        document.getElementById(
            "attachButton"
        );

    const composeButton =
        document.getElementById(
            "composeButton"
        );

    const newMessageButton =
        document.getElementById(
            "newMessageButton"
        );

    const languageButton =
        document.getElementById(
            "languageButton"
        );

    const logoutButton =
        document.getElementById(
            "logoutButton"
        );

    const mobileMenu =
        document.getElementById(
            "mobileMenu"
        );

    const sidebar =
        document.getElementById(
            "sidebar"
        );


    /* =====================================
       STORAGE
    ====================================== */

    const STORAGE_KEY =
        "coro_messages";


    function loadMessages() {

        try {

            const saved =
                localStorage.getItem(
                    STORAGE_KEY
                );

            if (!saved) {
                return {};
            }

            const parsed =
                JSON.parse(saved);

            return typeof parsed === "object"
                ? parsed
                : {};

        } catch (error) {

            return {};

        }

    }


    function saveMessages() {

        if (REMOTE) { return; }

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(
                conversations
            )
        );

    }


    let conversations =
        loadMessages();


    /* =====================================
       CURRENT CONVERSATION
    ====================================== */

    let currentConversation =
        "aiko";


    const contactData = {

        aiko: {
            name: "Aiko Nakamura",
            initial: "A",
            avatar: "avatar-blue"
        },

        lucas: {
            name: "Lucas Silva",
            initial: "L",
            avatar: "avatar-green"
        },

        maya: {
            name: "Maya Chen",
            initial: "M",
            avatar: "avatar-purple"
        },

        sofia: {
            name: "Sofía Herrera",
            initial: "S",
            avatar: "avatar-orange"
        },

        noah: {
            name: "Noah Williams",
            initial: "N",
            avatar: "avatar-red"
        }

    };





    /* =====================================
       DEFAULT MESSAGES
    ====================================== */

    const defaultMessages = {

        aiko: [
            {
                type: "received",
                text: "¡Hola! 👋",
                time: "18:38"
            },
            {
                type: "received",
                text: "Me gustó mucho tu publicación sobre las comunidades globales.",
                time: "18:39"
            },
            {
                type: "sent",
                text: "¡Gracias! Me alegra que te haya gustado.",
                time: "18:40"
            },
            {
                type: "received",
                text: "Creo que CORO puede conectar personas de muchos lugares.",
                time: "18:41"
            },
            {
                type: "received",
                text: "¿Qué comunidad estás explorando?",
                time: "18:42"
            }
        ],

        lucas: [
            {
                type: "received",
                text: "¡Hola! ¿Ya viste la comunidad nueva?",
                time: "17:18"
            },
            {
                type: "sent",
                text: "Todavía no, pero voy a revisarla.",
                time: "17:20"
            }
        ],

        maya: [
            {
                type: "received",
                text: "Hola, vi tu publicación.",
                time: "15:06"
            },
            {
                type: "sent",
                text: "¡Qué bueno!",
                time: "15:07"
            },
            {
                type: "received",
                text: "Gracias por compartirlo.",
                time: "15:08"
            }
        ],

        sofia: [
            {
                type: "received",
                text: "Nos vemos en la comunidad.",
                time: "Ayer"
            }
        ],

        noah: [
            {
                type: "received",
                lang: "en",
                text: "That's a great idea.",
                time: "Lun"
            }
        ]

    };


    /* =====================================
       AMIGOS COMO CONVERSACIONES
    ====================================== */

    const GREET = {
        es: "¡Hola! Ya somos amigos en CORO.", en: "Hi! We're friends on CORO now.", pt: "Olá! Agora somos amigos no CORO.",
        fr: "Salut ! On est amis sur CORO maintenant.", de: "Hallo! Wir sind jetzt Freunde auf CORO.", it: "Ciao! Ora siamo amici su CORO.",
        ja: "こんにちは！CORO で友達になりましたね。", ko: "안녕하세요! 이제 CORO에서 친구예요.", zh: "你好！我们现在是 CORO 好友了。",
        ar: "مرحباً! أصبحنا أصدقاء على CORO.", hi: "नमस्ते! अब हम CORO पर दोस्त हैं।", ru: "Привет! Теперь мы друзья в CORO.",
        tr: "Merhaba! Artık CORO'da arkadaşız.", nl: "Hoi! We zijn nu vrienden op CORO.", sv: "Hej! Nu är vi vänner på CORO.",
        sw: "Habari! Sasa tu marafiki kwenye CORO.", vi: "Xin chào! Giờ chúng ta là bạn trên CORO.", id: "Halo! Sekarang kita berteman di CORO."
    };

    /* ---------- modo servidor ---------- */

    const REMOTE = !!(window.CORO && CORO.backend && CORO.backend.active());

    let myUid = null;
    const unreadCount = {};
    const lastInfo = {};

    if (REMOTE) {
        /* sin personas de ejemplo: las conversaciones salen de tus amigos reales */
        document.querySelectorAll(".conversation-item").forEach(node => node.remove());
        Object.keys(contactData).forEach(key => delete contactData[key]);
        Object.keys(defaultMessages).forEach(key => delete defaultMessages[key]);
        conversations = {};
        currentConversation = null;
    }

    function fmtTime(iso) {
        const d = new Date(iso);
        return d.toDateString() === new Date().toDateString()
            ? d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
            : d.toLocaleDateString(undefined, { day: "2-digit", month: "short" });
    }

    function mapRow(row) {
        return {
            id: row.id,
            type: row.sender === myUid ? "sent" : "received",
            text: row.body,
            image: row.image,
            lang: row.lang || "es",
            time: fmtTime(row.created_at)
        };
    }

    function paintConversationMeta() {

        document.querySelectorAll(".conversation-item").forEach(item => {

            const id = item.dataset.id;
            const info = lastInfo[id];
            const preview = item.querySelector(".conversation-bottom span");
            const time = item.querySelector(".conversation-top time");

            if (REMOTE && info) {
                if (preview) { preview.textContent = info.text; preview.setAttribute("data-no-i18n", ""); }
                if (time) { time.textContent = info.time; time.setAttribute("data-no-i18n", ""); }
            }

            let badge = item.querySelector(".unread-badge");
            const n = unreadCount[id] || 0;

            if (n > 0) {
                if (!badge) {
                    badge = document.createElement("b");
                    badge.className = "unread-badge";
                    item.querySelector(".conversation-bottom").appendChild(badge);
                }
                badge.textContent = n;
            } else if (badge && REMOTE) {
                badge.remove();
            }

        });

    }

    function syncFriendConversations() {

        const list = document.getElementById("conversationList");
        const F = window.CORO && CORO.friends;

        if (!list || !F) { return; }

        F.friends().forEach(user => {

            if (list.querySelector(`.conversation-item[data-id="${user.id}"]`)) { return; }

            contactData[user.id] = {
                name: user.name,
                initial: user.name.charAt(0).toUpperCase(),
                avatar: "avatar-friend",
                hue: user.hue
            };

            if (!REMOTE && !defaultMessages[user.id]) {
                defaultMessages[user.id] = [{
                    type: "received",
                    lang: GREET[user.lang] ? user.lang : "en",
                    text: GREET[user.lang] || GREET.en,
                    time: "Hoy"
                }];
            }

            const item = document.createElement("button");
            item.className = "conversation-item";
            item.dataset.id = user.id;
            item.dataset.name = user.name;
            item.dataset.search = (user.name + " " + user.country + " " + user.tags).toLowerCase();

            const av = document.createElement("div");
            av.className = "avatar avatar-friend";
            av.style.background = "hsl(" + user.hue + ",58%,52%)";
            av.textContent = user.name.charAt(0).toUpperCase();

            const info = document.createElement("div");
            info.className = "conversation-info";

            const top = document.createElement("div");
            top.className = "conversation-top";
            const strong = document.createElement("strong");
            strong.textContent = user.name;
            strong.setAttribute("data-no-i18n", "");
            const time = document.createElement("time");
            time.textContent = "Hoy";
            top.append(strong, time);

            const bottom = document.createElement("div");
            bottom.className = "conversation-bottom";
            const span = document.createElement("span");
            span.textContent = "Nuevo amigo en CORO";
            bottom.appendChild(span);

            info.append(top, bottom);
            item.append(av, info);
            list.appendChild(item);

        });

        conversationItems = document.querySelectorAll(".conversation-item");

        paintConversationMeta();

    }

    if (!REMOTE) { syncFriendConversations(); }


    function getConversationMessages(id) {

        if (!conversations[id]) {

            conversations[id] =
                defaultMessages[id] || [];

            saveMessages();

        }

        return conversations[id];

    }


    /* =====================================
       RENDER MESSAGES
    ====================================== */

    let chatFilter = "";

    function renderMessages(id) {

        const messages =
            getConversationMessages(id);


        chatMessages.innerHTML = "";


        messages.forEach(message => {

            const wrapper =
                document.createElement("div");

            wrapper.className =
                `message ${message.type}`;


            const bubble =
                document.createElement("div");

            bubble.className =
                "message-bubble";

            if (message.image) {
                const img = document.createElement("img");
                img.className = "message-image";
                img.src = message.image;
                img.alt = "Imagen enviada";
                img.addEventListener("click", () => CORO.openLightbox(message.image));
                bubble.appendChild(img);
            }

            if (message.text) {
                const span = document.createElement("span");
                span.textContent = message.text;
                bubble.appendChild(span);
                /* se traduce al idioma elegido; el idioma de origen se guarda con cada mensaje */
                if (window.CORO && CORO.i18n && CORO.i18n.ugc) {
                    CORO.i18n.ugc(span, message.text, message.lang || "es");
                }
            }

            if (chatFilter && !(message.text || "").toLowerCase().includes(chatFilter)) {
                wrapper.classList.add("message-dim");
            } else if (chatFilter) {
                wrapper.classList.add("message-hit");
            }


            const time =
                document.createElement("time");

            time.textContent =
                message.type === "sent"
                    ? `${message.time} · ✓✓`
                    : message.time;


            wrapper.appendChild(
                bubble
            );

            wrapper.appendChild(
                time
            );


            chatMessages.appendChild(
                wrapper
            );

        });


        chatMessages.scrollTop =
            chatMessages.scrollHeight;

    }


    /* =====================================
       UPDATE CHAT HEADER
    ====================================== */

    function updateChatContact(id) {

        const contact =
            contactData[id];

        if (!contact) {
            return;
        }


        chatName.textContent =
            contact.name;


        chatAvatar.textContent =
            contact.initial;


        chatAvatar.className =
            `avatar ${contact.avatar}`;

        chatAvatar.style.background =
            contact.hue != null ? `hsl(${contact.hue},58%,52%)` : "";


        infoName.textContent =
            contact.name;


        infoAvatar.textContent =
            contact.initial;


        infoAvatar.className =
            `large-avatar ${contact.avatar}`;

        infoAvatar.style.background =
            contact.hue != null ? `hsl(${contact.hue},58%,52%)` : "";

    }


    /* =====================================
       OPEN CONVERSATION
    ====================================== */

    function afterSend(message, to) {

        if (!REMOTE || !to) { return; }

        CORO.backend.sendMessage(to, {
            body: message.text,
            image: message.image,
            lang: message.lang
        }).then(row => {
            message.id = row.id;
            lastInfo[to] = { text: message.text || "📷", time: fmtTime(row.created_at) };
            paintConversationMeta();
        }).catch(() => {
            showToast("No se envió", "Solo puedes escribir a tus amigos y necesitas conexión.");
        });

    }

    async function loadRemoteHistory(id) {

        try {

            const rows = await CORO.backend.history(id);

            conversations[id] = rows.map(mapRow);

            if (currentConversation === id) { renderMessages(id); }

            unreadCount[id] = 0;
            paintConversationMeta();
            CORO.backend.markRead(id);

        } catch (error) {

            showToast("Sin conexión", "No se pudo cargar la conversación.");

        }

    }


    /* en celular, al entrar se ve primero la lista de chats; el chat se abre al tocar uno */
    function setChatOpen(on) {
        messagesContainer.classList.toggle("chat-open", on);
        document.body.classList.toggle("chat-is-open", on);
        if (on) { window.scrollTo(0, 0); }
    }

    function openConversation(id, keepList) {

        currentConversation =
            id;


        conversationItems.forEach(item => {

            item.classList.remove(
                "active"
            );

        });


        const selected =
            document.querySelector(
                `.conversation-item[data-id="${id}"]`
            );


        if (selected) {

            selected.classList.add(
                "active"
            );


            const badge =
                selected.querySelector(
                    ".unread-badge"
                );


            if (badge) {

                badge.remove();

            }

        }


        updateChatContact(id);

        renderMessages(id);

        if (REMOTE) { loadRemoteHistory(id); }


        if (
            window.innerWidth <= 680 && !keepList
        ) {

            setChatOpen(true);

        }

    }

    const backButton = document.getElementById("chatBackButton");

    if (backButton) {
        backButton.addEventListener("click", () => setChatOpen(false));
    }

    window.addEventListener("resize", () => {
        if (window.innerWidth > 680) { setChatOpen(false); }
    });


    document.getElementById("conversationList").addEventListener("click", event => {

        const item = event.target.closest(".conversation-item");

        if (item) { openConversation(item.dataset.id); }

    });


    /* =====================================
       SEND MESSAGE
    ====================================== */

    messageForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            const text =
                messageInput.value.trim();


            if (!text) {

                messageInput.focus();

                return;

            }


            const now =
                new Date();


            const time =
                now.toLocaleTimeString(
                    "es-MX",
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );


            const messages =
                getConversationMessages(
                    currentConversation
                );


            messages.push({

                type: "sent",

                lang: (window.CORO && CORO.i18n && CORO.i18n.lang) || "es",

                text: text,

                time: time

            });

            afterSend(messages[messages.length - 1], currentConversation);

            saveMessages();

            renderMessages(
                currentConversation
            );


            messageInput.value = "";

            messageInput.focus();


            simulateReply();

        }
    );


    /* =====================================
       SIMULATED RESPONSE
    ====================================== */

    function simulateReply() {

        if (REMOTE) { return; }

        typingIndicator.classList.add(
            "show"
        );


        setTimeout(() => {

            typingIndicator.classList.remove(
                "show"
            );


            const replies = [

                "¡Totalmente de acuerdo! 😊",

                "Me parece una buena idea.",

                "Qué interesante, cuéntame más.",

                "Sí, también estoy explorando esa comunidad.",

                "¡Genial! Gracias por compartirlo.",

                "Creo que podemos descubrir muchas cosas en CORO."

            ];


            const reply =
                replies[
                    Math.floor(
                        Math.random() *
                        replies.length
                    )
                ];


            const messages =
                getConversationMessages(
                    currentConversation
                );


            const now =
                new Date();


            const time =
                now.toLocaleTimeString(
                    "es-MX",
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );


            messages.push({

                type: "received",

                text: reply,

                time: time

            });


            saveMessages();

            renderMessages(
                currentConversation
            );


        }, 1200);

    }


    /* =====================================
       SEARCH CONVERSATIONS
    ====================================== */

    conversationSearch.addEventListener(
        "input",
        () => {

            const search =
                conversationSearch.value
                    .trim()
                    .toLowerCase();


            conversationItems.forEach(item => {

                const searchable =
                    item.dataset.search
                        .toLowerCase();


                if (
                    !search ||
                    searchable.includes(search)
                ) {

                    item.style.display =
                        "flex";

                } else {

                    item.style.display =
                        "none";

                }

            });

        }
    );


    /* =====================================
       MESSAGE FILTER
    ====================================== */

    messageTabs.forEach(tab => {

        tab.addEventListener(
            "click",
            () => {

                messageTabs.forEach(item => {

                    item.classList.remove(
                        "active"
                    );

                });


                tab.classList.add(
                    "active"
                );


                const filter =
                    tab.dataset.filter;


                conversationItems.forEach(item => {

                    if (
                        filter === "all"
                    ) {

                        item.style.display =
                            "flex";

                        return;

                    }


                    const unread =
                        item.querySelector(
                            ".unread-badge"
                        );


                    item.style.display =
                        unread
                            ? "flex"
                            : "none";

                });

            }
        );

    });


    /* =====================================
       EMOJI
    ====================================== */

    const EMOJIS = ["😊","😂","😍","🥳","👍","🙏","🌎","✨","🔥","💬","🎉","❤️","🤝","📚","🌱","🙌"];

    let emojiPanel = null;

    function closeEmoji() {
        if (emojiPanel) { emojiPanel.remove(); emojiPanel = null; }
    }

    emojiButton.addEventListener(
        "click",
        (event) => {

            event.stopPropagation();

            if (emojiPanel) { closeEmoji(); return; }

            emojiPanel = document.createElement("div");
            emojiPanel.className = "emoji-panel";
            emojiPanel.setAttribute("data-no-i18n", "");

            EMOJIS.forEach((emoji) => {
                const b = document.createElement("button");
                b.type = "button";
                b.textContent = emoji;
                b.addEventListener("click", (e) => {
                    e.stopPropagation();
                    messageInput.value += emoji;
                    messageInput.focus();
                });
                emojiPanel.appendChild(b);
            });

            messageForm.appendChild(emojiPanel);
            requestAnimationFrame(() => emojiPanel && emojiPanel.classList.add("open"));
        }
    );

    document.addEventListener("click", (e) => {
        if (emojiPanel && !emojiPanel.contains(e.target)) { closeEmoji(); }
    });


    /* =====================================
       ATTACHMENT
    ====================================== */

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.hidden = true;
    document.body.appendChild(fileInput);

    attachButton.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", async () => {

        const file = fileInput.files[0];
        fileInput.value = "";

        if (!file) { return; }

        let image;

        try {
            image = await CORO.compressImage(file, 900, 0.75);
        } catch (error) {
            showToast("Archivo no válido", "Elige una imagen (JPG, PNG o WebP).");
            return;
        }

        const messages = getConversationMessages(currentConversation);

        messages.push({
            type: "sent",
            lang: (window.CORO && CORO.i18n && CORO.i18n.lang) || "es",
            text: messageInput.value.trim(),
            image: image,
            time: new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })
        });

        afterSend(messages[messages.length - 1], currentConversation);

        messageInput.value = "";
        saveMessages();
        renderMessages(currentConversation);
        simulateReply();
    });


    /* =====================================
       CHAT SEARCH
    ====================================== */

    chatSearchButton.addEventListener(
        "click",
        () => {

            let bar = document.getElementById("chatFindBar");

            if (bar) {
                bar.remove();
                chatFilter = "";
                renderMessages(currentConversation);
                return;
            }

            bar = document.createElement("div");
            bar.id = "chatFindBar";
            bar.className = "chat-find-bar";

            const input = document.createElement("input");
            input.type = "search";
            input.placeholder = "Buscar en esta conversación...";
            input.autocomplete = "off";

            input.addEventListener("input", () => {
                chatFilter = input.value.trim().toLowerCase();
                renderMessages(currentConversation);
            });

            bar.appendChild(input);
            chatMessages.parentNode.insertBefore(bar, chatMessages);
            input.focus();
        }
    );


    /* =====================================
       CHAT INFO
    ====================================== */

    chatInfoButton.addEventListener(
        "click",
        () => {

            showToast(
                "Información",
                "Aquí podrás consultar más detalles del contacto."
            );

        }
    );


    /* =====================================
       PROFILE
    ====================================== */

    profileButton.addEventListener(
        "click",
        () => {

            window.location.href =
                "perfil.html";

        }
    );


    /* =====================================
       NEW MESSAGE
    ====================================== */

    function newMessage() {

        showToast(
            "Nuevo mensaje",
            "Selecciona una conversación para comenzar."
        );


        conversationSearch.focus();

    }


    composeButton.addEventListener(
        "click",
        newMessage
    );


    newMessageButton.addEventListener(
        "click",
        newMessage
    );


    /* =====================================
       LANGUAGE
    ====================================== */

    /* idioma: lo gestiona CORO.i18n */


    /* =====================================
       MOBILE MENU
    ====================================== */

    mobileMenu.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "open"
            );

        }
    );


    /* =====================================
       LOGOUT
    ====================================== */

    logoutButton.addEventListener(
        "click",
        () => {

            sessionStorage.removeItem(
                "coro_logged_in"
            );

            sessionStorage.removeItem(
                "coro_user_email"
            );

            window.location.href =
                "login.html";

        }
    );


    /* =====================================
       TOAST
    ====================================== */

    const toastTitle =
        document.getElementById(
            "toastTitle"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );

    let toastTimer;


    function showToast(
        title,
        message
    ) {

        toastTitle.textContent =
            title;

        toastMessage.textContent =
            message;

        toast.classList.add(
            "show"
        );


        clearTimeout(
            toastTimer
        );


        toastTimer =
            setTimeout(() => {

                toast.classList.remove(
                    "show"
                );

            }, 3000);

    }


    /* =====================================
       INITIALIZE
    ====================================== */

    let firstChat = "aiko";
    let openedFromLink = false;     // ?to=… abre ese chat directamente; si no, en celular se ve la lista

    try {
        const wanted = new URLSearchParams(location.search).get("to");
        if (wanted && (REMOTE || contactData[wanted])) { firstChat = wanted; openedFromLink = true; }
    } catch (error) { /* ok */ }

    function showEmptyChat() {
        chatName.textContent = "Sin conversaciones";
        chatMessages.innerHTML = "";
        const p = document.createElement("p");
        p.className = "empty-chat";
        p.textContent = "Agrega amigos en la sección Amigos para empezar a conversar.";
        chatMessages.appendChild(p);
    }

    if (!REMOTE) {

        openConversation(
            firstChat, !openedFromLink
        );

        const firstItem = document.querySelector(`.conversation-item[data-id="${firstChat}"]`);

        if (firstItem && firstItem.scrollIntoView) { firstItem.scrollIntoView({ block: "nearest" }); }

    } else {

        let started = false;

        const begin = async () => {

            if (!myUid) { myUid = await CORO.backend.userId(); }

            syncFriendConversations();

            if (started || !CORO.friends.ready()) { return; }

            started = true;

            try {
                const rows = await CORO.backend.recentMessages();
                rows.forEach(row => {
                    const other = row.sender === myUid ? row.receiver : row.sender;
                    if (!lastInfo[other]) { lastInfo[other] = { text: row.body || "📷", time: fmtTime(row.created_at) }; }
                    if (row.receiver === myUid && !row.read) { unreadCount[other] = (unreadCount[other] || 0) + 1; }
                });
            } catch (error) { /* ok */ }

            paintConversationMeta();

            const target = contactData[firstChat] ? firstChat : Object.keys(contactData)[0];

            if (target) { openConversation(target, !openedFromLink); } else { showEmptyChat(); }

            CORO.backend.subscribe("messages", payload => {

                if (payload.eventType !== "INSERT") { return; }

                const row = payload.new;

                if (row.receiver !== myUid) { return; }

                const from = row.sender;

                syncFriendConversations();

                if (currentConversation === from) {
                    getConversationMessages(from).push(mapRow(row));
                    renderMessages(from);
                    CORO.backend.markRead(from);
                } else {
                    unreadCount[from] = (unreadCount[from] || 0) + 1;
                }

                lastInfo[from] = { text: row.body || "📷", time: fmtTime(row.created_at) };
                paintConversationMeta();

                const who = contactData[from] ? contactData[from].name : "Alguien";

                if (currentConversation !== from && CORO.notify) {
                    CORO.notify({ icon: "💬", title: who + " te envió un mensaje", text: (row.body || "📷").slice(0, 90), href: "mensajes.html?to=" + from });
                }

            });

        };

        document.addEventListener("coro:friendschange", begin);
        begin();

    }


});
