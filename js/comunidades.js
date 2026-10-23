/* =========================================
   CORO — COMUNIDADES
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       SESSION
    ====================================== */

    const loggedIn = sessionStorage.getItem("coro_logged_in");

    if (loggedIn !== "true") {
        window.location.href = "login.html";
        return;
    }


    /* =====================================
       COMUNIDADES CREADAS POR LA PERSONA
    ====================================== */

    /* ---- modo servidor (Supabase): comunidades y membresías compartidas ---- */
    const SB = (CORO.backend && CORO.backend.active && CORO.backend.active()) ? CORO.backend : null;
    let REMOTE = !!SB;
    let ME = null;
    let memberCounts = {};          // id de comunidad → cuántas personas se han unido

    function membersText(id) {
        const n = Math.max(1, memberCounts[id] || 0);
        return "● " + n + (n === 1 ? " miembro" : " miembros");
    }

    const COVERS = [
        "cover-blue", "cover-purple", "cover-cyan",
        "cover-orange", "cover-green", "cover-red"
    ];

    const LANG_NAMES = {
        es: "Español", en: "Inglés", pt: "Portugués",
        fr: "Francés", de: "Alemán", it: "Italiano", ja: "Japonés"
    };

    function buildCommunityCard(item, index) {

        const card = document.createElement("article");
        card.className = "community-card community-custom";
        card.dataset.region = item.region;
        card.dataset.category = item.category;
        card.dataset.language = LANG_NAMES[item.lang] || "Español";
        card.dataset.name = item.name;

        const cover = document.createElement("div");
        cover.className = `community-cover ${COVERS[index % COVERS.length]}`;

        const pattern = document.createElement("div");
        pattern.className = "cover-pattern";

        const symbol = document.createElement("div");
        symbol.className = "community-symbol";
        symbol.setAttribute("data-no-i18n", "");
        symbol.textContent = item.name
            .split(/\s+/).slice(0, 2)
            .map((word) => word.charAt(0).toUpperCase()).join("");

        const badge = document.createElement("span");
        badge.className = "region-badge";
        badge.textContent = item.region.toUpperCase();

        cover.append(pattern, symbol, badge);

        const content = document.createElement("div");
        content.className = "community-content";

        const heading = document.createElement("div");
        heading.className = "community-heading";

        const title = document.createElement("h3");
        title.setAttribute("data-no-i18n", "");
        title.textContent = item.name;

        const dot = document.createElement("span");
        dot.className = "online-dot";

        heading.append(title, dot);

        const description = document.createElement("p");
        CORO.i18n.ugc(description, item.description || "", item.lang || "es");

        const meta = document.createElement("div");
        meta.className = "community-meta";

        const members = document.createElement("span");
        members.dataset.memberFor = item.id;
        members.textContent = REMOTE ? membersText(item.id) : "● 1 miembro";

        const code = document.createElement("span");
        code.setAttribute("data-no-i18n", "");
        code.textContent = (item.lang || "es").toUpperCase();

        meta.append(members, code);

        const tags = document.createElement("div");
        tags.className = "community-tags";

        [item.category, "Tu comunidad"].forEach((tag) => {
            const span = document.createElement("span");
            span.textContent = tag;
            tags.appendChild(span);
        });

        const join = document.createElement("button");
        join.className = "join-button";
        join.dataset.community = item.id;
        join.innerHTML = "<span>+</span><span>Unirse</span>";

        content.append(heading, description, meta, tags, join);
        card.append(cover, content);

        return card;
    }

    (function injectCustomCommunities() {

        const grid = document.getElementById("communitiesGrid");

        if (!grid) { return; }

        CORO.customCommunities().forEach((item, index) => {
            grid.appendChild(buildCommunityCard(item, index + 6));
        });
    })();

    /* =====================================
       ELEMENTS
    ====================================== */

    const searchInput =
        document.getElementById("communitySearch");

    const clearSearch =
        document.getElementById("clearSearch");

    const communitiesGrid =
        document.getElementById("communitiesGrid");

    const cards =
        Array.from(
            document.querySelectorAll(".community-card")
        );

    const resultsCount =
        document.getElementById("resultsCount");

    const emptyState =
        document.getElementById("emptyState");

    const resetFilters =
        document.getElementById("resetFilters");

    const logoutButton =
        document.getElementById("logoutButton");

    const languageButton =
        document.getElementById("languageButton");

    const mobileMenu =
        document.getElementById("mobileMenu");

    const sidebar =
        document.getElementById("sidebar");

    const searchButton =
        document.getElementById("searchButton");

    const createCommunityButton =
        document.getElementById("createCommunityButton");


    /* =====================================
       FILTER STATE
    ====================================== */

    let selectedRegion = "Todas";
    let selectedCategory = "Todas";


    /* =====================================
       LOCAL STORAGE
    ====================================== */

    const STORAGE_KEY =
        "coro_joined_communities";


    function getJoinedCommunities() {

        try {

            const saved =
                localStorage.getItem(STORAGE_KEY);

            if (!saved) {
                return [];
            }

            const parsed = JSON.parse(saved);

            return Array.isArray(parsed)
                ? parsed
                : [];

        } catch (error) {

            return [];

        }

    }


    function saveJoinedCommunities(list) {

        if (REMOTE) { return; }

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(list)
        );

    }


    let joinedCommunities =
        getJoinedCommunities();


    /* =====================================
       TOAST
    ====================================== */

    const toast =
        document.getElementById("toast");

    const toastTitle =
        document.getElementById("toastTitle");

    const toastMessage =
        document.getElementById("toastMessage");


    let toastTimer;


    function showToast(title, message) {

        if (!toast) {
            return;
        }

        toastTitle.textContent = title;
        toastMessage.textContent = message;

        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {

            toast.classList.remove("show");

        }, 3000);

    }


    /* =====================================
       UPDATE BUTTON STATES
    ====================================== */

    function updateJoinButtons() {

        const buttons =
            document.querySelectorAll(".join-button");

        buttons.forEach(button => {

            const communityId =
                button.dataset.community;

            const isJoined =
                joinedCommunities.includes(
                    communityId
                );

            if (isJoined) {

                button.classList.add("joined");

                button.innerHTML = `
                    <span>✓</span>
                    <span>Unido</span>
                `;

            } else {

                button.classList.remove("joined");

                button.innerHTML = `
                    <span>+</span>
                    <span>Unirse</span>
                `;

            }

        });

    }


    /* =====================================
       JOIN / LEAVE
    ====================================== */

    /* cambia la membresía en el servidor; si falla, se deshace en pantalla */
    function pushMembership(id, joining) {

        memberCounts[id] = Math.max(0, (memberCounts[id] || 0) + (joining ? 1 : -1));
        paintMemberCounts();

        SB.social.setMember(id, joining).catch((error) => {

            memberCounts[id] = Math.max(0, (memberCounts[id] || 0) + (joining ? -1 : 1));

            const at = joinedCommunities.indexOf(id);
            if (joining && at !== -1) { joinedCommunities.splice(at, 1); }
            if (!joining && at === -1) { joinedCommunities.push(id); }

            updateJoinButtons();
            paintMemberCounts();
            showToast("No se pudo guardar", error.message || "Inténtalo de nuevo.");
        });
    }

    function paintMemberCounts() {
        document.querySelectorAll("[data-member-for]").forEach((node) => {
            node.textContent = membersText(node.dataset.memberFor);
        });
    }

    function toggleCommunity(button) {

        const communityId =
            button.dataset.community;

        if (!communityId) {
            return;
        }


        const index =
            joinedCommunities.indexOf(
                communityId
            );


        if (REMOTE) {
            pushMembership(communityId, index === -1);
        }

        if (index === -1) {

            joinedCommunities.push(
                communityId
            );

            saveJoinedCommunities(
                joinedCommunities
            );

            updateJoinButtons();

            showToast(
                "Te has unido",
                "Ahora formas parte de esta comunidad."
            );

        } else {

            joinedCommunities.splice(
                index,
                1
            );

            saveJoinedCommunities(
                joinedCommunities
            );

            updateJoinButtons();

            showToast(
                "Has salido",
                "Ya no formas parte de esta comunidad."
            );

        }

    }


    document
        .querySelectorAll(".join-button")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {
                    toggleCommunity(button);
                }
            );

        });


    /* =====================================
       FILTERING
    ====================================== */

    function filterCommunities() {

        const searchTerm =
            searchInput.value
                .trim()
                .toLowerCase();


        let visibleCount = 0;


        cards.forEach(card => {

            const region =
                card.dataset.region || "";

            const category =
                card.dataset.category || "";

            const language =
                card.dataset.language || "";

            const name =
                card.dataset.name || "";

            const text =
                card.textContent.toLowerCase();


            const matchesRegion =
                selectedRegion === "Todas" ||
                region === selectedRegion;


            const matchesCategory =
                selectedCategory === "Todas" ||
                category === selectedCategory;


            const matchesSearch =
                !searchTerm ||
                name.toLowerCase().includes(searchTerm) ||
                region.toLowerCase().includes(searchTerm) ||
                category.toLowerCase().includes(searchTerm) ||
                language.toLowerCase().includes(searchTerm) ||
                text.includes(searchTerm);


            const visible =
                matchesRegion &&
                matchesCategory &&
                matchesSearch;


            if (visible) {

                card.style.display = "";

                visibleCount++;

            } else {

                card.style.display = "none";

            }

        });


        updateResultsCount(
            visibleCount
        );


        if (visibleCount === 0) {

            emptyState.classList.add(
                "visible"
            );

        } else {

            emptyState.classList.remove(
                "visible"
            );

        }

    }


    function updateResultsCount(count) {

        if (count === 1) {

            resultsCount.textContent =
                "1 comunidad";

        } else {

            resultsCount.textContent =
                `${count} comunidades`;

        }

    }


    /* =====================================
       REGION FILTERS
    ====================================== */

    document
        .querySelectorAll(
            '#regionFilters .filter-button'
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    document
                        .querySelectorAll(
                            '#regionFilters .filter-button'
                        )
                        .forEach(item => {

                            item.classList.remove(
                                "active"
                            );

                        });


                    button.classList.add(
                        "active"
                    );


                    selectedRegion =
                        button.dataset.value;


                    filterCommunities();

                }
            );

        });


    /* =====================================
       CATEGORY FILTERS
    ====================================== */

    document
        .querySelectorAll(
            '#categoryFilters .filter-button'
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    document
                        .querySelectorAll(
                            '#categoryFilters .filter-button'
                        )
                        .forEach(item => {

                            item.classList.remove(
                                "active"
                            );

                        });


                    button.classList.add(
                        "active"
                    );


                    selectedCategory =
                        button.dataset.value;


                    filterCommunities();

                }
            );

        });


    /* =====================================
       SEARCH
    ====================================== */

    searchInput.addEventListener(
        "input",
        () => {

            const hasText =
                searchInput.value.trim().length > 0;


            if (hasText) {

                clearSearch.classList.add(
                    "visible"
                );

            } else {

                clearSearch.classList.remove(
                    "visible"
                );

            }


            filterCommunities();

        }
    );


    clearSearch.addEventListener(
        "click",
        () => {

            searchInput.value = "";

            clearSearch.classList.remove(
                "visible"
            );

            searchInput.focus();

            filterCommunities();

        }
    );


    /* =====================================
       RESET FILTERS
    ====================================== */

    function resetAllFilters() {

        selectedRegion = "Todas";
        selectedCategory = "Todas";


        searchInput.value = "";

        clearSearch.classList.remove(
            "visible"
        );


        document
            .querySelectorAll(".filter-button")
            .forEach(button => {

                button.classList.remove(
                    "active"
                );

            });


        document
            .querySelector(
                '#regionFilters .filter-button[data-value="Todas"]'
            )
            .classList.add("active");


        document
            .querySelector(
                '#categoryFilters .filter-button[data-value="Todas"]'
            )
            .classList.add("active");


        filterCommunities();

    }


    resetFilters.addEventListener(
        "click",
        resetAllFilters
    );


    /* =====================================
       TOP SEARCH
    ====================================== */

    searchButton.addEventListener(
        "click",
        () => {

            searchInput.focus();

            window.scrollTo({
                top: 300,
                behavior: "smooth"
            });

        }
    );


    /* =====================================
       MOBILE SIDEBAR
    ====================================== */

    mobileMenu.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "open"
            );

        }
    );


    document
        .querySelectorAll(".nav-item")
        .forEach(item => {

            item.addEventListener(
                "click",
                () => {

                    sidebar.classList.remove(
                        "open"
                    );

                }
            );

        });


    /* =====================================
       CREATE COMMUNITY
    ====================================== */

    createCommunityButton.addEventListener(
        "click",
        () => {

            CORO.sheet({
                title: "Crear comunidad",
                intro: "Reúne a personas alrededor de una cultura, un idioma o un interés.",
                submit: "Crear comunidad",
                fields: [
                    { name: "name", label: "Nombre de la comunidad", max: 40, placeholder: "Ej. Cocina del mundo" },
                    { name: "description", label: "Descripción", type: "textarea", max: 160, placeholder: "¿De qué trata esta comunidad?" },
                    {
                        name: "region", label: "Región", type: "select",
                        options: [["América", "América"], ["Europa", "Europa"], ["Asia", "Asia"], ["África", "África"], ["Oceanía", "Oceanía"]]
                    },
                    {
                        name: "category", label: "Categoría", type: "select",
                        options: [["Cultura", "Cultura"], ["Idiomas", "Idiomas"], ["Educación", "Educación"], ["Tecnología", "Tecnología"], ["Arte", "Arte"]]
                    }
                ],
                onSubmit(values, finish) {

                    if (values.name.length < 3) {
                        showToast("Falta el nombre", "Escribe un nombre de al menos 3 caracteres.");
                        return false;
                    }

                    if (values.description.length < 10) {
                        showToast("Falta la descripción", "Cuéntanos de qué trata en al menos 10 caracteres.");
                        return false;
                    }

                    const exists = CORO.communities().some(
                        (item) => item.name.toLowerCase() === values.name.toLowerCase()
                    );

                    if (exists) {
                        showToast("Ese nombre ya existe", "Elige otro nombre para tu comunidad.");
                        return false;
                    }

                    const lang = CORO.i18n.lang;

                    const afterCreate = (item, total) => {

                        const card = buildCommunityCard(item, total + 5);

                        communitiesGrid.appendChild(card);
                        cards.push(card);

                        card.querySelector(".join-button").addEventListener(
                            "click",
                            (event) => toggleCommunity(event.currentTarget)
                        );

                        if (!joinedCommunities.includes(item.id)) {
                            joinedCommunities.push(item.id);
                        }

                        saveJoinedCommunities(joinedCommunities);
                        updateJoinButtons();
                        resetAllFilters();

                        setTimeout(() => {
                            card.scrollIntoView({ behavior: "smooth", block: "center" });
                            card.classList.add("community-fresh");
                        }, 150);

                        CORO.notify({
                            icon: "🌎",
                            title: "Comunidad creada",
                            text: "Tu comunidad ya está disponible para publicar en ella."
                        });

                        showToast("Comunidad creada", "Ya formas parte de ella.");
                    };

                    // ---- con servidor ----
                    if (REMOTE) {

                        SB.social.createCommunity({
                            name: values.name, description: values.description,
                            region: values.region, category: values.category, lang: lang
                        }).then(async (row) => {

                            try { await SB.social.setMember(row.id, true); } catch (error) { /* ok */ }

                            memberCounts[row.id] = 1;

                            // la lista local de comunidades se actualiza al instante
                            try {
                                const cached = CORO.readJSON("coro_remote_communities", []);
                                cached.push(row);
                                CORO.writeJSON("coro_remote_communities", cached);
                            } catch (error) { /* ok */ }

                            afterCreate(row, CORO.customCommunities().length);
                            finish();

                        }).catch((error) => {
                            showToast(
                                String(error.code) === "23505" ? "Ese nombre ya existe" : "No se pudo crear",
                                String(error.code) === "23505"
                                    ? "Elige otro nombre para tu comunidad."
                                    : (error.message || "Inténtalo de nuevo.")
                            );
                        });

                        return false;
                    }

                    // ---- sin servidor ----
                    const list = CORO.customCommunities();

                    const item = {
                        id: CORO.makeId("com"),
                        name: values.name,
                        description: values.description,
                        region: values.region,
                        category: values.category,
                        lang: lang
                    };

                    list.push(item);

                    if (!CORO.writeJSON("coro_custom_communities", list)) {
                        showToast("No se pudo crear", "El almacenamiento del navegador está lleno.");
                        return false;
                    }

                    afterCreate(item, list.length);
                }
            });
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
       INITIALIZE
    ====================================== */

    updateJoinButtons();

    filterCommunities();

    /* con servidor: se bajan las comunidades, quiénes se unieron y cuántas personas hay en cada una */
    function rebuildCustom() {

        cards.filter((card) => card.classList.contains("community-custom")).forEach((card) => {
            card.remove();
            cards.splice(cards.indexOf(card), 1);
        });

        CORO.customCommunities().forEach((item, index) => {
            const card = buildCommunityCard(item, index + 6);
            communitiesGrid.appendChild(card);
            cards.push(card);
            card.querySelector(".join-button").addEventListener(
                "click",
                (event) => toggleCommunity(event.currentTarget)
            );
        });

        updateJoinButtons();
        filterCommunities();
    }

    async function initRemote() {

        try {
            ME = await SB.userId();

            const [list, members] = await Promise.all([
                SB.syncCommunities(),
                SB.social.listMembers()
            ]);

            if (!list) { throw new Error("sin-tablas"); }

            memberCounts = {};
            joinedCommunities = [];

            members.forEach((row) => {
                memberCounts[row.community_id] = (memberCounts[row.community_id] || 0) + 1;
                if (row.user_id === ME) { joinedCommunities.push(row.community_id); }
            });

            rebuildCustom();
            paintMemberCounts();

        } catch (error) {
            REMOTE = false;
            joinedCommunities = getJoinedCommunities();
            updateJoinButtons();
            showToast("Modo local", "No se pudo conectar con el servidor; las comunidades se guardan solo en este navegador.");
        }
    }

    if (REMOTE) { initRemote(); }

});