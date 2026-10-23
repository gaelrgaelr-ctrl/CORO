document.addEventListener("DOMContentLoaded", () => {
    // =========================================================
    // SESIÓN
    // =========================================================

    const isLoggedIn =
        sessionStorage.getItem("coro_logged_in") === "true";

    if (!isLoggedIn) {
        window.location.href = "login.html";
        return;
    }

    // =========================================================
    // ELEMENTOS
    // =========================================================

    const sidebar = document.getElementById("sidebar");
    const mobileMenu = document.getElementById("mobileMenu");

    const languageBtn =
        document.getElementById("languageBtn");

    const logoutBtn =
        document.getElementById("logoutBtn");

    const searchButton =
        document.getElementById("searchButton");

    const profileButton =
        document.getElementById("profileButton");

    const profileInitial =
        document.getElementById("profileInitial");

    const savedSearch =
        document.getElementById("savedSearch");

    const savedCount =
        document.getElementById("savedCount");

    const savedGrid =
        document.getElementById("savedGrid");

    const emptyState =
        document.getElementById("emptyState");

    const clearAllBtn =
        document.getElementById("clearAllBtn");

    const sortButton =
        document.getElementById("sortButton");

    const filterButtons =
        document.querySelectorAll(".filter-btn");

    const toast =
        document.getElementById("toast");

    const toastIcon =
        document.getElementById("toastIcon");

    const toastMessage =
        document.getElementById("toastMessage");

    // =========================================================
    // CLAVE DE LOCALSTORAGE
    // =========================================================

    const SAVED_POSTS_KEY =
        "coro_saved_posts";

    // =========================================================
    // DATOS DEL USUARIO
    // =========================================================

    const profileName =
        localStorage.getItem("coro_profile_name") ||
        "Usuario CORO";

    const initial =
        profileName.charAt(0).toUpperCase() ||
        "C";

    if (profileInitial) {
        profileInitial.textContent =
            initial;
    }

    // =========================================================
    // PUBLICACIONES GUARDADAS
    // =========================================================

    function getSavedPosts() {
        try {
            const saved =
                localStorage.getItem(
                    SAVED_POSTS_KEY
                );

            if (!saved) {
                return [];
            }

            const parsed =
                JSON.parse(saved);

            if (!Array.isArray(parsed)) {
                return [];
            }

            return parsed;
        } catch (error) {
            console.error(
                "Error al leer Guardados:",
                error
            );

            return [];
        }
    }

    function savePosts(posts) {
        try {
            localStorage.setItem(
                SAVED_POSTS_KEY,
                JSON.stringify(posts)
            );

            return true;
        } catch (error) {
            console.error(
                "Error al guardar Guardados:",
                error
            );

            return false;
        }
    }

    // =========================================================
    // ESTADO
    // =========================================================

    let currentFilter = "all";
    let currentSearch = "";
    let currentSort = "newest";

    // =========================================================
    // ESCAPAR HTML
    // =========================================================

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // =========================================================
    // FORMATEAR FECHA
    // =========================================================

    function formatDate(dateValue) {
        if (!dateValue) {
            return "Guardado recientemente";
        }

        const date =
            new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Guardado recientemente";
        }

        const now = new Date();

        const difference =
            now.getTime() -
            date.getTime();

        const minutes =
            Math.floor(
                difference / 60000
            );

        const hours =
            Math.floor(
                difference / 3600000
            );

        const days =
            Math.floor(
                difference / 86400000
            );

        if (minutes < 1) {
            return "Hace unos segundos";
        }

        if (minutes < 60) {
            return `Hace ${minutes} min`;
        }

        if (hours < 24) {
            return `Hace ${hours} h`;
        }

        if (days < 7) {
            return `Hace ${days} días`;
        }

        return date.toLocaleDateString(
            "es-MX",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    }

    // =========================================================
    // CATEGORÍA
    // =========================================================

    function getCategoryName(category) {
        const categories = {
            cultures: "Culturas",
            ideas: "Ideas",
            community: "Comunidad",
            recent: "Recientes"
        };

        return (
            categories[category] ||
            "Comunidad"
        );
    }

    // =========================================================
    // ICONO DE CATEGORÍA
    // =========================================================

    function getCategoryIcon(category) {
        const icons = {
            cultures:
                "fa-solid fa-earth-americas",

            ideas:
                "fa-solid fa-lightbulb",

            community:
                "fa-solid fa-users",

            recent:
                "fa-solid fa-clock"
        };

        return (
            icons[category] ||
            "fa-solid fa-bookmark"
        );
    }

    // =========================================================
    // RENDERIZAR
    // =========================================================

    function renderSavedPosts() {
        if (!savedGrid) {
            return;
        }

        let posts =
            getSavedPosts();

        // ---------------------------------------------
        // BUSCADOR
        // ---------------------------------------------

        if (currentSearch) {
            const search =
                currentSearch.toLowerCase();

            posts =
                posts.filter((post) => {
                    const author =
                        String(
                            post.author || ""
                        ).toLowerCase();

                    const text =
                        String(
                            post.text || ""
                        ).toLowerCase();

                    const category =
                        String(
                            post.category || ""
                        ).toLowerCase();

                    return (
                        author.includes(search) ||
                        text.includes(search) ||
                        category.includes(search)
                    );
                });
        }

        // ---------------------------------------------
        // FILTRO
        // ---------------------------------------------

        if (currentFilter !== "all") {
            posts =
                posts.filter(
                    (post) =>
                        post.category ===
                        currentFilter
                );
        }

        // ---------------------------------------------
        // ORDEN
        // ---------------------------------------------

        posts.sort((a, b) => {
            const dateA =
                new Date(
                    a.savedAt || 0
                ).getTime();

            const dateB =
                new Date(
                    b.savedAt || 0
                ).getTime();

            if (
                currentSort ===
                "oldest"
            ) {
                return dateA - dateB;
            }

            return dateB - dateA;
        });

        // ---------------------------------------------
        // CONTADOR TOTAL
        // ---------------------------------------------

        const totalSaved =
            getSavedPosts().length;

        if (savedCount) {
            savedCount.textContent =
                totalSaved;
        }

        // ---------------------------------------------
        // ESTADO VACÍO
        // ---------------------------------------------

        if (posts.length === 0) {
            savedGrid.innerHTML = "";

            if (emptyState) {
                emptyState.classList.add(
                    "active"
                );
                emptyState.style.display =
                    "flex";
            }

            return;
        }

        if (emptyState) {
            emptyState.classList.remove(
                "active"
            );
            emptyState.style.display =
                "none";
        }

        // ---------------------------------------------
        // CREAR TARJETAS
        // ---------------------------------------------

        savedGrid.innerHTML =
            posts
                .map((post) =>
                    createSavedCard(post)
                )
                .join("");

        setupRemoveButtons();
    }

    // =========================================================
    // CREAR TARJETA
    // =========================================================

    function createSavedCard(post) {
        const id =
            escapeHtml(post.id);

        const author =
            escapeHtml(
                post.author ||
                    "Usuario CORO"
            );

        const text =
            escapeHtml(
                post.text ||
                    "Publicación de CORO"
            );

        const avatar =
            escapeHtml(
                post.avatar ||
                    author.charAt(0).toUpperCase()
            );

        const category =
            post.category ||
            "community";

        const categoryName =
            getCategoryName(category);

        const categoryIcon =
            getCategoryIcon(category);

        const savedDate =
            formatDate(
                post.savedAt
            );

        return `
            <article
                class="saved-card"
                data-id="${id}"
                data-category="${escapeHtml(category)}"
            >
                <div class="saved-card-header">

                    <div class="saved-author">

                        <div class="saved-avatar">
                            ${avatar}
                        </div>

                        <div class="saved-author-info">

                            <h3>
                                ${author}
                            </h3>

                            <span>
                                ${savedDate}
                            </span>

                        </div>

                    </div>

                    <button
                        class="remove-saved"
                        type="button"
                        data-id="${id}"
                        aria-label="Quitar de Guardados"
                        title="Quitar de Guardados"
                    >
                        <i class="fa-solid fa-bookmark"></i>
                    </button>

                </div>

                <div class="saved-card-content">

                    <p>
                        ${text}
                    </p>

                </div>

                <div class="saved-card-footer">

                    <span class="saved-category">
                        <i class="${categoryIcon}"></i>
                        ${categoryName}
                    </span>

                </div>
            </article>
        `;
    }

    // =========================================================
    // BOTONES PARA QUITAR
    // =========================================================

    function setupRemoveButtons() {
        const removeButtons =
            document.querySelectorAll(
                ".remove-saved"
            );

        removeButtons.forEach(
            (button) => {
                button.addEventListener(
                    "click",
                    () => {
                        const postId =
                            button.dataset.id;

                        removeSavedPost(
                            postId
                        );
                    }
                );
            }
        );
    }

    // =========================================================
    // QUITAR UNA PUBLICACIÓN
    // =========================================================

    function removeSavedPost(postId) {
        const posts =
            getSavedPosts();

        const filtered =
            posts.filter(
                (post) =>
                    post.id !== postId
            );

        savePosts(filtered);

        renderSavedPosts();

        showToast(
            "fa-solid fa-bookmark",
            "Publicación eliminada de Guardados."
        );
    }

    // =========================================================
    // BORRAR TODO
    // =========================================================

    if (clearAllBtn) {
        clearAllBtn.addEventListener(
            "click",
            () => {
                const posts =
                    getSavedPosts();

                if (posts.length === 0) {
                    showToast(
                        "fa-solid fa-bookmark",
                        "No tienes publicaciones guardadas."
                    );

                    return;
                }

                CORO.confirm(
                    "¿Quieres eliminar todas las publicaciones guardadas?",
                    { ok: "Eliminar todo" }
                ).then((confirmed) => {

                    if (!confirmed) {
                        return;
                    }

                    localStorage.removeItem(
                        SAVED_POSTS_KEY
                    );

                renderSavedPosts();

                showToast(
                    "fa-solid fa-trash",
                    "Se eliminaron todas las publicaciones guardadas."
                );

                });
            }
        );
    }

    // =========================================================
    // BUSCADOR
    // =========================================================

    if (savedSearch) {
        savedSearch.addEventListener(
            "input",
            () => {
                currentSearch =
                    savedSearch.value.trim();

                renderSavedPosts();
            }
        );
    }

    // =========================================================
    // FILTROS
    // =========================================================

    filterButtons.forEach(
        (button) => {
            button.addEventListener(
                "click",
                () => {
                    filterButtons.forEach(
                        (item) => {
                            item.classList.remove(
                                "active"
                            );
                        }
                    );

                    button.classList.add(
                        "active"
                    );

                    currentFilter =
                        button.dataset.filter ||
                        "all";

                    renderSavedPosts();
                }
            );
        }
    );

    // =========================================================
    // ORDENAR
    // =========================================================

    if (sortButton) {
        sortButton.addEventListener(
            "click",
            () => {
                if (
                    currentSort ===
                    "newest"
                ) {
                    currentSort =
                        "oldest";

                    sortButton.innerHTML =
                        `
                            <i class="fa-solid fa-arrow-up"></i>
                            Más antiguos
                        `;
                } else {
                    currentSort =
                        "newest";

                    sortButton.innerHTML =
                        `
                            <i class="fa-solid fa-arrow-down"></i>
                            Más recientes
                        `;
                }

                renderSavedPosts();
            }
        );
    }

    // =========================================================
    // BÚSQUEDA GENERAL
    // =========================================================

    if (searchButton) {
        searchButton.addEventListener(
            "click",
            () => {
                window.location.href =
                    "explorar.html";
            }
        );
    }

    // =========================================================
    // PERFIL
    // =========================================================

    if (profileButton) {
        profileButton.addEventListener(
            "click",
            () => {
                window.location.href =
                    "perfil.html";
            }
        );
    }

    // =========================================================
    // IDIOMA
    // =========================================================

    /* idioma: lo gestiona CORO.i18n */

    // =========================================================
    // MENÚ MÓVIL
    // =========================================================

    if (mobileMenu && sidebar) {
        mobileMenu.addEventListener(
            "click",
            () => {
                sidebar.classList.toggle(
                    "active"
                );

                mobileMenu.classList.toggle(
                    "active"
                );
            }
        );
    }

    // =========================================================
    // CERRAR SIDEBAR EN MÓVIL
    // =========================================================

    if (sidebar) {
        const sidebarLinks =
            sidebar.querySelectorAll(
                ".nav-item"
            );

        sidebarLinks.forEach(
            (link) => {
                link.addEventListener(
                    "click",
                    () => {
                        if (
                            window.innerWidth <=
                            900
                        ) {
                            sidebar.classList.remove(
                                "active"
                            );

                            if (mobileMenu) {
                                mobileMenu.classList.remove(
                                    "active"
                                );
                            }
                        }
                    }
                );
            }
        );
    }

    // =========================================================
    // CERRAR SESIÓN
    // =========================================================

    if (logoutBtn) {
        logoutBtn.addEventListener(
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
    }

    // =========================================================
    // TOAST
    // =========================================================

    function showToast(
        iconClass,
        message
    ) {
        if (!toast) {
            return;
        }

        if (toastIcon) {
            toastIcon.className =
                iconClass;
        }

        if (toastMessage) {
            toastMessage.textContent =
                message;
        }

        toast.classList.add(
            "active"
        );

        setTimeout(() => {
            toast.classList.remove(
                "active"
            );
        }, 3000);
    }

    // =========================================================
    // INICIAR
    // =========================================================

    renderSavedPosts();
});