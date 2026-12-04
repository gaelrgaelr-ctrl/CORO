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
    // ELEMENTOS PRINCIPALES
    // =========================================================

    const sidebar = document.getElementById("sidebar");
    const mobileMenu = document.getElementById("mobileMenu");

    const miniAvatar = document.getElementById("miniAvatar");
    const miniName = document.getElementById("miniName");
    const miniCountry = document.getElementById("miniCountry");

    const topAvatar = document.getElementById("topAvatar");
    const createAvatar = document.getElementById("createAvatar");

    const searchButton = document.getElementById("searchButton");
    const notificationButton =
        document.getElementById("notificationButton");

    const postsContainer = document.getElementById("posts");

    // Modal
    const postModal = document.getElementById("postModal");
    const closePostModal =
        document.getElementById("closePostModal");

    const modalAvatar = document.getElementById("modalAvatar");
    const modalName = document.getElementById("modalName");

    const postText = document.getElementById("postText");
    const characterCount =
        document.getElementById("characterCount");

    const publishButton =
        document.getElementById("publishButton");

    const openPostButton =
        document.getElementById("openPostButton");

    const imagePostButton =
        document.getElementById("imagePostButton");

    const languagePostButton =
        document.getElementById("languagePostButton");

    const communityPostButton =
        document.getElementById("communityPostButton");

    const toast = document.getElementById("toast");

    // =========================================================
    // DATOS DEL PERFIL
    // =========================================================

    const profileName =
        localStorage.getItem("coro_profile_name") ||
        "Usuario CORO";

    const profileCountry =
        localStorage.getItem("coro_profile_country") ||
        "Comunidad global";

    // =========================================================
    // MOSTRAR PERFIL
    // =========================================================

    if (miniName) {
        miniName.textContent = profileName;
    }

    if (miniCountry) {
        miniCountry.textContent = profileCountry;
    }

    const initial =
        profileName.charAt(0).toUpperCase() || "C";

    if (miniAvatar) {
        miniAvatar.textContent = initial;
    }

    if (topAvatar) {
        topAvatar.textContent = initial;
    }

    if (createAvatar) {
        createAvatar.textContent = initial;
    }

    if (modalAvatar) {
        modalAvatar.textContent = initial;
    }

    if (modalName) {
        modalName.textContent = profileName;
    }

    // =========================================================
    // SISTEMA DE GUARDADOS
    // =========================================================

    const SAVED_POSTS_KEY = "coro_saved_posts";

    function getSavedPosts() {
        try {
            const saved =
                localStorage.getItem(SAVED_POSTS_KEY);

            if (!saved) {
                return [];
            }

            const parsed = JSON.parse(saved);

            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error(
                "Error al leer publicaciones guardadas:",
                error
            );

            return [];
        }
    }

    function saveSavedPosts(posts) {
        try {
            localStorage.setItem(
                SAVED_POSTS_KEY,
                JSON.stringify(posts)
            );

            return true;
        } catch (error) {
            console.error(
                "Error al guardar publicaciones:",
                error
            );

            return false;
        }
    }

    function isPostSaved(postId) {
        const savedPosts = getSavedPosts();

        return savedPosts.some(
            (post) => post.id === postId
        );
    }

    // =========================================================
    // CREAR OBJETO DE PUBLICACIÓN
    // =========================================================

    function createPostData(post, postId) {

        const stored = post.__data || (post.dataset.own === "true"
            ? loadUserPosts().find((item) => item.id === postId)
            : null);

        if (stored) {
            return {
                id: postId,
                author: stored.author,
                avatar: stored.initial,
                text: stored.text,
                paras: postParagraphs(stored.text),
                lang: stored.lang || "es",
                ugc: true,
                category: stored.community ? "community" : "recent",
                savedAt: new Date().toISOString()
            };
        }

        const authorElement = post.querySelector(".post-user strong");

        const author = authorElement
            ? CORO.i18n.original(authorElement)
            : profileName;

        const paras = Array.from(
            post.querySelectorAll(".post-content p")
        ).map((p) => CORO.i18n.original(p));

        return {
            id: postId,
            author: author,
            avatar: author.charAt(0).toUpperCase(),
            text: paras.join("\n\n"),
            paras: paras,
            lang: "es",
            ugc: false,
            category: (post.dataset.category || "recent").split(/\s+/)[0],
            savedAt: new Date().toISOString()
        };
    }

    // =========================================================
    // ACTUALIZAR BOTÓN DE GUARDADO
    // =========================================================

    function updateSaveButton(post) {
        const saveButton =
            post.querySelector(".save-button");

        if (!saveButton) {
            return;
        }

        const postId =
            post.dataset.postId;

        if (!postId) {
            return;
        }

        const saved = isPostSaved(postId);

        if (saved) {
            saveButton.classList.add("saved");

            saveButton.setAttribute(
                "aria-label",
                "Quitar de guardados"
            );

            saveButton.setAttribute(
                "title",
                "Quitar de guardados"
            );

            // Si utiliza un icono dentro del botón
            const icon =
                saveButton.querySelector("i");

            if (icon) {
                icon.classList.remove(
                    "fa-regular",
                    "far"
                );

                icon.classList.add(
                    "fa-solid",
                    "fas"
                );
            }
        } else {
            saveButton.classList.remove("saved");

            saveButton.setAttribute(
                "aria-label",
                "Guardar publicación"
            );

            saveButton.setAttribute(
                "title",
                "Guardar publicación"
            );

            const icon =
                saveButton.querySelector("i");

            if (icon) {
                icon.classList.remove(
                    "fa-solid",
                    "fas"
                );

                icon.classList.add(
                    "fa-regular",
                    "far"
                );
            }
        }
    }

    // =========================================================
    // CONFIGURAR BOTÓN GUARDAR
    // =========================================================

    function setupSaveButton(post) {
        const saveButton =
            post.querySelector(".save-button");

        if (!saveButton) {
            return;
        }

        // Evitar duplicar eventos
        if (
            saveButton.dataset.saveConfigured ===
            "true"
        ) {
            updateSaveButton(post);
            return;
        }

        saveButton.dataset.saveConfigured = "true";

        saveButton.addEventListener(
            "click",
            (event) => {
                event.preventDefault();
                event.stopPropagation();

                const postId =
                    post.dataset.postId;

                if (!postId) {
                    return;
                }

                let savedPosts =
                    getSavedPosts();

                const alreadySaved =
                    savedPosts.some(
                        (savedPost) =>
                            savedPost.id === postId
                    );

                if (alreadySaved) {
                    // =========================================
                    // QUITAR DE GUARDADOS
                    // =========================================

                    savedPosts =
                        savedPosts.filter(
                            (savedPost) =>
                                savedPost.id !== postId
                        );

                    saveSavedPosts(savedPosts);

                    updateSaveButton(post);

                    showToast(
                        "Publicación eliminada",
                        "La publicación se quitó de Guardados."
                    );
                } else {
                    // =========================================
                    // GUARDAR PUBLICACIÓN
                    // =========================================

                    const postData =
                        createPostData(
                            post,
                            postId
                        );

                    savedPosts.push(postData);

                    saveSavedPosts(savedPosts);

                    updateSaveButton(post);

                    showToast(
                        "Publicación guardada",
                        "Puedes encontrarla en Guardados."
                    );
                }
            }
        );

        updateSaveButton(post);
    }

    // =========================================================
    // CONFIGURAR ID DE PUBLICACIÓN
    // =========================================================

    function setupPostId(post, fallbackId) {
        if (!post.dataset.postId) {
            post.dataset.postId = fallbackId;
        }
    }

    // =========================================================
    // CONFIGURAR BOTONES DE PUBLICACIONES
    // =========================================================

    function setupPostButtons() {
        if (!postsContainer) {
            return;
        }

        const posts =
            postsContainer.querySelectorAll(
                ".post-card"
            );

        let staticCounter = 0;

        posts.forEach((post, index) => {
            if (!post.dataset.postId) {
                staticCounter += 1;
                post.dataset.postId = `feed-post-${staticCounter}`;
            }
            post.id = post.dataset.postId;

            setupLike(post);
            setupShare(post);
            setupMenu(post);
            setupComment(post);

            // ---------------------------------------------
            // GUARDAR
            // ---------------------------------------------

            setupSaveButton(post);
        });
    }

    // =========================================================
    // MODAL DE NUEVA PUBLICACIÓN
    // =========================================================

    function openModal() {
        if (!postModal) {
            return;
        }

        postModal.classList.add("active");
        pendingImages = [];
        renderPreviews();
        clearVideo();
        resetComposerOptions();

        if (postText) {
            postText.value = "";
        }

        updateCharacterCount();

        if (postText) {
            setTimeout(() => {
                postText.focus();
            }, 100);
        }
    }

    function closeModal() {
        if (!postModal) {
            return;
        }

        postModal.classList.remove("active");
    }

    if (openPostButton) {
        openPostButton.addEventListener(
            "click",
            openModal
        );
    }

    if (closePostModal) {
        closePostModal.addEventListener(
            "click",
            closeModal
        );
    }

    // Cerrar haciendo clic fuera del modal
    if (postModal) {
        postModal.addEventListener(
            "click",
            (event) => {
                if (
                    event.target === postModal
                ) {
                    closeModal();
                }
            }
        );
    }

    // =========================================================
    // CONTADOR DE CARACTERES
    // =========================================================

    function updateCharacterCount() {
        if (!postText || !characterCount) {
            return;
        }

        const length =
            postText.value.length;

        characterCount.textContent =
            `${length} / 500`;

        if (length > 500) {
            characterCount.style.color =
                "#d64545";
        } else {
            characterCount.style.color =
                "";
        }
    }

    if (postText) {
        postText.addEventListener(
            "input",
            updateCharacterCount
        );
    }

    // =========================================================
    // PUBLICACIONES DEL USUARIO (se guardan en el navegador)
    // =========================================================

    const USER_POSTS_KEY = "coro_user_posts";
    const LIKES_KEY = "coro_likes";
    const COMMENTS_KEY = "coro_comments";
    const COMMENT_LIKES_KEY = "coro_comment_likes";
    // ---- modo servidor (Supabase): publicaciones compartidas entre personas ----
    const SB = (CORO.backend && CORO.backend.active && CORO.backend.active()) ? CORO.backend : null;
    let REMOTE = !!SB;                 // se apaga si las tablas aún no existen o no hay conexión
    let ME = null;                     // id de la persona con sesión
    const RC = { likes: {}, comments: {}, clikes: {} };   // cachés: quién dio like / comentarios
    const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    function isRemoteId(id) {
        return REMOTE && UUID.test(String(id || ""));
    }

    function rowToData(row) {
        const name = row.author_name || "Usuario CORO";
        return {
            id: row.id,
            authorId: row.author,
            author: name,
            initial: name.charAt(0).toUpperCase() || "C",
            place: row.place || "Comunidad global",
            text: row.body || "",
            images: Array.isArray(row.images) ? row.images : [],
            video: /^https:\/\//.test(row.video || "") ? row.video : "",
            pinned: !!row.pinned,
            lang: row.lang || "es",
            community: row.community || "",
            createdAt: row.created_at
        };
    }

    function setOf(map, key) {
        return map[key] || (map[key] = new Set());
    }

    const MAX_IMAGES = 4;
    const MAX_CHARS = 500;
    const MAX_COMMENT = 300;

    let pendingImages = [];
    let pendingVideo = null;           /* { file, url } */
    const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
    const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
    const videoInput = document.getElementById("videoInput");
    const videoPreview = document.getElementById("videoPreview");
    const attachVideoButton = document.getElementById("attachVideoButton");
    const videoPostButton = document.getElementById("videoPostButton");

    const imageInput =
        document.getElementById("imageInput");

    const imagePreviews =
        document.getElementById("imagePreviews");

    const attachImageButton =
        document.getElementById("attachImageButton");

    const postLangSelect =
        document.getElementById("postLang");

    const postCommunitySelect =
        document.getElementById("postCommunity");

    function loadUserPosts() {
        const list = CORO.readJSON(USER_POSTS_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    function persistUserPosts(list) {
        return CORO.writeJSON(USER_POSTS_KEY, list);
    }

    function currentLang() {
        return CORO.i18n.lang;
    }


    // ---------------------------------------------------------
    // OPCIONES DEL COMPOSITOR: IDIOMA Y COMUNIDAD
    // ---------------------------------------------------------

    function fillComposerOptions() {

        if (postLangSelect) {

            postLangSelect.innerHTML = "";

            CORO.i18n.LANGS.forEach((info) => {
                const option = document.createElement("option");
                option.value = info.code;
                option.textContent = info.native;
                postLangSelect.appendChild(option);
            });
        }

        if (postCommunitySelect) {

            postCommunitySelect.innerHTML = "";

            const none = document.createElement("option");
            none.value = "";
            none.textContent = "Mi perfil (sin comunidad)";
            postCommunitySelect.appendChild(none);

            CORO.communities().forEach((item) => {
                const option = document.createElement("option");
                option.value = item.id;
                option.textContent = item.name;
                postCommunitySelect.appendChild(option);
            });
        }
    }

    function resetComposerOptions() {

        fillComposerOptions();

        if (postLangSelect) {
            postLangSelect.value = currentLang();
        }
    }


    // ---------------------------------------------------------
    // VISTA PREVIA DE IMÁGENES EN EL COMPOSITOR
    // ---------------------------------------------------------

    function renderPreviews() {

        if (!imagePreviews) {
            return;
        }

        imagePreviews.innerHTML = "";

        pendingImages.forEach((src, index) => {

            const item = document.createElement("div");
            item.className = "image-preview";

            const img = document.createElement("img");
            img.src = src;
            img.alt = `Vista previa de la imagen ${index + 1}`;

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "image-preview-remove";
            remove.setAttribute("aria-label", "Quitar imagen");
            remove.textContent = "×";

            remove.addEventListener("click", () => {
                pendingImages.splice(index, 1);
                renderPreviews();
            });

            item.append(img, remove);
            imagePreviews.appendChild(item);
        });

        if (attachImageButton) {
            attachImageButton.disabled =
                pendingImages.length >= MAX_IMAGES;
        }
    }

    async function addImages(fileList) {

        const files = Array.from(fileList || [])
            .filter((file) => file.type.startsWith("image/"));

        if (!files.length) {
            showToast(
                "Archivo no válido",
                "Selecciona imágenes (JPG, PNG, WebP, GIF…)."
            );
            return;
        }

        const room = MAX_IMAGES - pendingImages.length;

        if (files.length > room) {
            showToast(
                "Máximo de imágenes",
                `Puedes adjuntar hasta ${MAX_IMAGES} imágenes.`
            );
        }

        for (const file of files.slice(0, room)) {

            try {
                pendingImages.push(
                    await CORO.compressImage(file)
                );
            } catch (error) {
                showToast(
                    "Imagen no válida",
                    "No se pudo usar uno de los archivos."
                );
            }
        }

        renderPreviews();
    }

    if (attachImageButton && imageInput) {

        attachImageButton.addEventListener(
            "click",
            () => imageInput.click()
        );

        imageInput.addEventListener("change", async () => {
            await addImages(imageInput.files);
            imageInput.value = "";
        });
    }

    // ---------------------------------------------------------
    // VIDEO EN EL COMPOSITOR (1 por publicación, hasta 25 MB)
    // ---------------------------------------------------------

    function clearVideo() {
        if (pendingVideo && pendingVideo.url) { URL.revokeObjectURL(pendingVideo.url); }
        pendingVideo = null;
        if (videoPreview) { videoPreview.hidden = true; videoPreview.innerHTML = ""; }
        if (attachImageButton) { attachImageButton.disabled = pendingImages.length >= MAX_IMAGES; }
    }

    function setVideo(file) {
        if (!file) { return; }
        if (!REMOTE) {
            showToast("Los videos necesitan conexión", "Entra con tu cuenta y con internet para publicar videos.");
            return;
        }
        if (!VIDEO_TYPES.includes(file.type)) {
            showToast("Video no válido", "Usa un video MP4, WebM o MOV.");
            return;
        }
        if (file.size > MAX_VIDEO_BYTES) {
            showToast("El video pesa mucho", "El máximo es 25 MB (unos 30 a 60 segundos del celular). Prueba con uno más corto.");
            return;
        }
        clearVideo();
        pendingVideo = { file: file, url: URL.createObjectURL(file) };
        videoPreview.hidden = false;
        videoPreview.innerHTML = "";
        const v = document.createElement("video");
        v.src = pendingVideo.url; v.controls = true; v.preload = "metadata"; v.playsInline = true;
        v.setAttribute("aria-label", "Vista previa del video");
        const rm = document.createElement("button");
        rm.type = "button"; rm.className = "image-preview-remove"; rm.setAttribute("aria-label", "Quitar video"); rm.textContent = "×";
        rm.addEventListener("click", clearVideo);
        videoPreview.append(v, rm);
    }

    if (videoInput) {
        videoInput.addEventListener("change", () => { setVideo(videoInput.files[0]); videoInput.value = ""; });
    }
    if (attachVideoButton && videoInput) {
        attachVideoButton.addEventListener("click", () => videoInput.click());
    }
    if (videoPostButton && videoInput) {
        videoPostButton.addEventListener("click", () => { openModal(); videoInput.click(); });
    }

    // Pegar imágenes desde el portapapeles
    if (postText) {

        postText.addEventListener("paste", (event) => {

            const files = Array.from(
                event.clipboardData?.files || []
            ).filter((file) => file.type.startsWith("image/"));

            if (files.length) {
                event.preventDefault();
                addImages(files);
            }
        });

        // Ctrl/⌘ + Enter publica
        postText.addEventListener("keydown", (event) => {
            if (
                event.key === "Enter" &&
                (event.ctrlKey || event.metaKey)
            ) {
                event.preventDefault();
                publishPost();
            }
        });
    }

    // Arrastrar y soltar imágenes sobre el modal
    const modalBox =
        postModal ? postModal.querySelector(".post-modal") : null;

    if (modalBox) {

        ["dragenter", "dragover"].forEach((name) => {
            modalBox.addEventListener(name, (event) => {
                event.preventDefault();
                modalBox.classList.add("drag-over");
            });
        });

        ["dragleave", "drop"].forEach((name) => {
            modalBox.addEventListener(name, (event) => {
                event.preventDefault();
                modalBox.classList.remove("drag-over");
            });
        });

        modalBox.addEventListener("drop", (event) => {
            addImages(event.dataTransfer?.files);
        });
    }


    // ---------------------------------------------------------
    // CONSTRUIR UNA PUBLICACIÓN DEL USUARIO
    // ---------------------------------------------------------

    function communityName(id) {
        const found = CORO.communities().find((item) => item.id === id);
        return found ? found.name : "";
    }

    function postParagraphs(text) {
        return String(text || "")
            .split(/\n+/)
            .map((line) => line.trim())
            .filter(Boolean);
    }

    function buildPostElement(data) {

        const post = document.createElement("article");

        post.className = "post-card";
        post.id = data.id;
        post.dataset.postId = data.id;
        post.dataset.category = data.community ? "recent communities" : "recent";
        const own = !data.authorId || data.authorId === ME;

        post.dataset.own = own ? "true" : "false";
        if (data.pinned) { post.classList.add("is-pinned"); }
        post.__data = data;

        const tags = (
            String(data.text || "")
                .match(/#[\p{L}\p{N}_]+/gu) || []
        )
            .filter((tag, index, all) => all.indexOf(tag) === index)
            .slice(0, 6)
            .map((tag) => `<span data-no-i18n>${escapeHtml(tag)}</span>`)
            .join("");

        const place = data.community
            ? communityName(data.community) || data.place
            : data.place;

        const langInfo =
            CORO.i18n.LANGS.find((item) => item.code === data.lang);

        post.innerHTML = `
            <div class="post-header">
                <div class="post-user">
                    <div class="post-avatar avatar-blue">${escapeHtml(data.initial)}</div>
                    <div>
                        <strong data-no-i18n>${escapeHtml(data.author)}</strong>
                        <span><span data-no-i18n>${escapeHtml(place)}</span> · <time class="post-time-note" data-ts="${escapeHtml(data.createdAt)}">${escapeHtml(CORO.timeAgo(data.createdAt))}</time>${langInfo ? ` · <span class="post-lang-tag" data-no-i18n title="${escapeHtml(langInfo.native)}">🌐 ${escapeHtml(langInfo.short)}</span>` : ""}</span>
                    </div>
                </div>

                <div class="post-menu">
                    <button type="button" class="more-button" aria-label="Más opciones" aria-haspopup="true" aria-expanded="false">⋯</button>
                    <div class="post-menu-list" role="menu" hidden>
                        <button type="button" role="menuitem" data-action="copy">Copiar enlace</button>
                        ${CORO.isAdmin() && isRemoteId(data.id) ? `<button type="button" role="menuitem" data-action="pin">${data.pinned ? "📌 Quitar fijado" : "📌 Fijar arriba"}</button>` : ""}
                        <button type="button" role="menuitem" data-action="delete" class="danger">Eliminar publicación</button>
                    </div>
                </div>
            </div>

            ${data.pinned ? '<div class="post-pinned" role="note">📌 Publicación fijada</div>' : ""}
            <div class="post-content"></div>
            <div class="post-video-box"></div>
            <div class="post-images"></div>
            ${tags ? `<div class="post-tags">${tags}</div>` : ""}

            <div class="post-actions">
                <button type="button" class="post-action like-button" aria-label="Me gusta">
                    <span>♡</span><span class="like-count">0</span>
                </button>
                <button type="button" class="post-action comment-button" aria-label="Comentar">
                    <span>💬</span><span class="comment-count">0</span>
                </button>
                <button type="button" class="post-action share-button" aria-label="Compartir">
                    <span>↗</span><span>Compartir</span>
                </button>
                <button type="button" class="post-action save-button" aria-label="Guardar publicación">
                    <span>🔖</span>
                </button>
            </div>
        `;

        // Publicaciones de otras personas: sin "Eliminar", con "Reportar"
        if (!own) {
            const del = post.querySelector('[data-action="delete"]');
            if (del) {
                del.dataset.action = "report";
                del.classList.remove("danger");
                del.textContent = "Reportar publicación";
            }
        }

        // Texto: contenido de la persona → se traduce automáticamente
        const content = post.querySelector(".post-content");

        postParagraphs(data.text).forEach((line) => {
            const p = document.createElement("p");
            CORO.i18n.ugc(p, line, data.lang || "es");
            content.appendChild(p);
        });

        if (!content.children.length) {
            content.remove();
        }

        // Video (se crea con DOM; solo enlaces https)
        const videoBox = post.querySelector(".post-video-box");
        if (data.video && /^https:\/\//.test(data.video)) {
            const v = document.createElement("video");
            v.src = data.video; v.controls = true; v.preload = "metadata"; v.playsInline = true;
            v.setAttribute("aria-label", "Video de la publicación de " + data.author);
            v.className = "post-video";
            videoBox.appendChild(v);
        } else {
            videoBox.remove();
        }

        // Imágenes (se crean con DOM, nunca como texto HTML)
        const imageBox = post.querySelector(".post-images");
        const images = Array.isArray(data.images) ? data.images : [];

        if (!images.length) {
            imageBox.remove();
        } else {

            imageBox.classList.add(`count-${Math.min(images.length, 4)}`);

            images.slice(0, 4).forEach((src, index) => {

                const button = document.createElement("button");
                button.type = "button";
                button.className = "post-image";
                button.setAttribute("aria-label", `Ampliar imagen ${index + 1}`);

                const img = document.createElement("img");
                img.src = src;
                img.alt = `Imagen ${index + 1}`;
                img.loading = "lazy";

                button.appendChild(img);
                button.addEventListener("click", () =>
                    CORO.openLightbox(src, img.alt)
                );

                imageBox.appendChild(button);
            });
        }

        return post;
    }

    function renderUserPosts() {

        if (!postsContainer || REMOTE) {
            return;
        }

        const fragment = document.createDocumentFragment();

        // La lista se guarda con la más reciente primero
        loadUserPosts().forEach((data) => {
            fragment.appendChild(buildPostElement(data));
        });

        postsContainer.prepend(fragment);
    }

    function refreshTimes() {
        document.querySelectorAll("time[data-ts]").forEach((node) => {
            node.textContent = CORO.timeAgo(node.dataset.ts);
        });
    }

    document.addEventListener("coro:langchange", refreshTimes);


    // ---------------------------------------------------------
    // PUBLICAR
    // ---------------------------------------------------------

    function publishPost() {

        if (!postText || !postsContainer) {
            return;
        }

        const text = postText.value.trim();

        if (!text && pendingImages.length === 0 && !pendingVideo) {
            showToast(
                "Escribe algo",
                "Agrega una opinión, una imagen o un video antes de publicar."
            );
            postText.focus();
            return;
        }

        if (text.length > MAX_CHARS) {
            showToast(
                "Texto demasiado largo",
                `Tu publicación debe tener máximo ${MAX_CHARS} caracteres.`
            );
            return;
        }

        const finish = (data) => {

            const element = buildPostElement(data);

            postsContainer.prepend(element);
            setupPostButtons();
            closeModal();

            pendingImages = [];
            renderPreviews();
            clearVideo();

            element.classList.add("post-fresh");
            element.scrollIntoView({ behavior: "smooth", block: "center" });

            CORO.fx.burst(publishButton, ["✨", "🌎", "💬"]);

            showToast(
                "Publicación creada",
                "Tu publicación ya está en el Feed."
            );
        };

        const lang = postLangSelect ? postLangSelect.value : currentLang();
        const community = postCommunitySelect ? postCommunitySelect.value : "";

        // ---- con servidor: sube las imágenes y guarda la publicación para todas las personas ----
        if (REMOTE) {

            publishButton.disabled = true;

            (async () => {
                try {
                    const urls = [];

                    for (const image of pendingImages) {
                        urls.push(await SB.social.uploadImage(image));
                    }

                    let videoUrl = null;
                    if (pendingVideo) {
                        showToast("Subiendo video…", "No cierres la página, puede tardar un poco.");
                        videoUrl = await SB.social.uploadPostVideo(pendingVideo.file);
                    }

                    const row = await SB.social.createPost({
                        body: text, images: urls, lang: lang, community: community, video: videoUrl
                    });

                    finish(rowToData(row));

                } catch (error) {
                    showToast(
                        "No se pudo publicar",
                        error.message || "Revisa tu conexión e inténtalo de nuevo."
                    );
                } finally {
                    publishButton.disabled = false;
                }
            })();

            return;
        }

        // ---- sin servidor: se guarda en este navegador ----
        const data = {
            id: `user-post-${Date.now()}`,
            author: profileName,
            initial: initial,
            place: profileCountry,
            text: text,
            images: pendingImages.slice(),
            lang: lang,
            community: community,
            createdAt: new Date().toISOString()
        };

        const list = loadUserPosts();
        list.unshift(data);

        if (!persistUserPosts(list)) {
            showToast(
                "No se pudo publicar",
                "El almacenamiento del navegador está lleno. Prueba con menos imágenes."
            );
            return;
        }

        finish(data);
    }

    if (publishButton) {
        publishButton.addEventListener("click", publishPost);
    }


    // ---------------------------------------------------------
    // ELIMINAR (solo publicaciones propias)
    // ---------------------------------------------------------

    async function deleteUserPost(post) {

        if (post.dataset.own !== "true") {
            return;
        }

        const sure = await CORO.confirm(
            "¿Eliminar esta publicación? No se puede deshacer.",
            { ok: "Eliminar", cancel: "Cancelar", icon: "🗑️" }
        );

        if (!sure) {
            return;
        }

        const id = post.dataset.postId;

        if (isRemoteId(id)) {
            try {
                await SB.social.deletePost(id);
            } catch (error) {
                showToast("No se pudo eliminar", error.message || "Inténtalo de nuevo.");
                return;
            }
            delete RC.comments[id];
            delete RC.likes[id];
        } else {
            persistUserPosts(
                loadUserPosts().filter((item) => item.id !== id)
            );
        }

        saveSavedPosts(
            getSavedPosts().filter((item) => item.id !== id)
        );

        if (!isRemoteId(id)) {
            const comments = loadComments();
            delete comments[id];
            CORO.writeJSON(COMMENTS_KEY, comments);
        }

        post.classList.add("post-leaving");

        setTimeout(() => post.remove(), 420);

        showToast(
            "Publicación eliminada",
            "Ya no aparece en tu Feed."
        );
    }


    // ---------------------------------------------------------
    // COMPARTIR
    // ---------------------------------------------------------

    function postLink(post) {
        return `${location.href.split("#")[0]}#${post.dataset.postId}`;
    }

    function postSnippet(post) {

        const parts = Array.from(post.querySelectorAll(".post-content p"))
            .map((p) => CORO.i18n.original(p));

        const text = parts.join(" ").replace(/\s+/g, " ").trim();

        return text.length > 140
            ? `${text.slice(0, 137)}…`
            : text;
    }

    function sharePost(post) {

        CORO.share({
            title: "Publicación en CORO",
            text: postSnippet(post),
            url: postLink(post)
        });
    }

    function setupShare(post) {

        const button =
            post.querySelector(".share-button");

        if (!button || button.dataset.shareConfigured === "true") {
            return;
        }

        button.dataset.shareConfigured = "true";
        button.setAttribute("aria-label", "Compartir publicación");

        button.addEventListener("click", (event) => {
            event.preventDefault();
            sharePost(post);
        });
    }


    // ---------------------------------------------------------
    // ME GUSTA (con contador que se conserva al recargar)
    // ---------------------------------------------------------

    function loadLikes() {
        const data = CORO.readJSON(LIKES_KEY, {});
        return data && typeof data === "object" ? data : {};
    }

    function paintLike(button, liked, base) {

        button.classList.toggle("liked", liked);
        button.setAttribute("aria-pressed", String(liked));

        const counter = button.querySelector(".like-count");

        if (counter) {
            counter.textContent = String(base + (liked ? 1 : 0));
        }

        const icon = button.querySelector("span:not(.like-count), i");

        if (icon) {
            if (icon.tagName === "I") {
                icon.classList.toggle("fa-solid", liked);
                icon.classList.toggle("fa-regular", !liked);
            } else {
                icon.textContent = liked ? "♥" : "♡";
            }
        }
    }

    function setupLike(post) {

        const button = post.querySelector(".like-button");

        if (!button || button.dataset.likeConfigured === "true") {
            return;
        }

        button.dataset.likeConfigured = "true";

        const counter = button.querySelector(".like-count");
        const base = parseInt(
            (counter ? counter.textContent : "0").replace(/\D/g, ""), 10
        ) || 0;

        const postId = post.dataset.postId;

        // ---- publicación del servidor: los likes vienen de todas las personas ----
        if (isRemoteId(postId)) {

            const others = () => {
                const set = setOf(RC.likes, postId);
                return set.size - (set.has(ME) ? 1 : 0);
            };

            const repaint = () => paintLike(button, setOf(RC.likes, postId).has(ME), others());

            button.__repaint = repaint;
            repaint();

            button.addEventListener("click", (event) => {

                event.preventDefault();

                const set = setOf(RC.likes, postId);
                const liked = !set.has(ME);

                if (liked) { set.add(ME); } else { set.delete(ME); }

                repaint();
                CORO.fx.bump(counter);

                if (liked) {
                    CORO.fx.burst(button);
                }

                SB.social.likePost(postId, liked).catch((error) => {
                    if (liked) { set.delete(ME); } else { set.add(ME); }
                    repaint();
                    showToast("No se pudo guardar tu like", error.message || "Inténtalo de nuevo.");
                });
            });

            return;
        }

        paintLike(button, !!loadLikes()[postId], base);

        button.addEventListener("click", (event) => {

            event.preventDefault();

            const likes = loadLikes();
            const liked = !likes[postId];

            if (liked) {
                likes[postId] = true;
            } else {
                delete likes[postId];
            }

            CORO.writeJSON(LIKES_KEY, likes);

            paintLike(button, liked, base);
            CORO.fx.bump(counter);

            if (liked) {
                CORO.fx.burst(button);
            }
        });
    }


    // ---------------------------------------------------------
    // COMENTARIOS
    // ---------------------------------------------------------

    const SEED_COMMENTS = {
        "feed-post-1": [
            {
                id: "seed-1-1", author: "Luis Hernández", initial: "L",
                text: "¡Qué buena iniciativa! ¿Hay alguna comunidad enfocada en educación rural?",
                minutes: 18, likes: 6
            },
            {
                id: "seed-1-2", author: "Ana Martínez", initial: "A", parent: "seed-1-1",
                text: "Sí, en la sección Comunidades hay varias. ¡Échale un vistazo!",
                minutes: 11, likes: 2
            },
            {
                id: "seed-1-3", author: "Maya Torres", initial: "M",
                text: "Yo también la descubrí hace poco, el intercambio de experiencias es muy valioso.",
                minutes: 7, likes: 4
            }
        ],
        "feed-post-2": [
            {
                id: "seed-2-1", author: "Ana Martínez", initial: "A",
                text: "Estoy aprendiendo portugués y me encanta cómo suena. 🇧🇷",
                minutes: 52, likes: 5
            },
            {
                id: "seed-2-2", author: "Maya Torres", initial: "M",
                text: "Yo practico náhuatl con mi abuela. ¡Cada palabra tiene una historia!",
                minutes: 35, likes: 9
            }
        ],
        "feed-post-3": [
            {
                id: "seed-3-1", author: "Luis Hernández", initial: "L",
                text: "Cuenten conmigo, me gustaría aportar con grabaciones de audio.",
                minutes: 95, likes: 3
            },
            {
                id: "seed-3-2", author: "Ana Martínez", initial: "A",
                text: "Gran proyecto. ¿Dónde podemos unirnos?",
                minutes: 80, likes: 1
            }
        ]
    };

    function loadComments() {
        const data = CORO.readJSON(COMMENTS_KEY, {});
        return data && typeof data === "object" ? data : {};
    }

    function loadCommentLikes() {
        const data = CORO.readJSON(COMMENT_LIKES_KEY, {});
        return data && typeof data === "object" ? data : {};
    }

    function commentsFor(postId) {

        if (isRemoteId(postId)) {
            return (RC.comments[postId] || []).map((row) => {
                const likes = RC.clikes[row.id];
                const name = row.author_name || "Usuario CORO";
                return {
                    id: row.id,
                    author: name,
                    initial: name.charAt(0).toUpperCase() || "C",
                    text: row.body,
                    lang: row.lang,
                    ts: row.created_at,
                    parent: row.parent,
                    own: row.author === ME,
                    remote: true,
                    likes: likes ? likes.size - (likes.has(ME) ? 1 : 0) : 0
                };
            });
        }

        const seeds = (SEED_COMMENTS[postId] || []).map((item) => ({
            ...item,
            seed: true,
            ts: new Date(Date.now() - item.minutes * 60000).toISOString()
        }));

        const mine = loadComments()[postId] || [];

        return seeds.concat(mine);
    }

    function buildComment(item, post, isReply) {

        const li = document.createElement("li");
        li.className = "comment" + (isReply ? " is-reply" : "");
        li.dataset.id = item.id;

        const avatar = document.createElement("div");
        avatar.className = "comment-avatar" + (item.seed || item.own === false ? "" : " is-me");
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = item.initial || "C";

        const main = document.createElement("div");
        main.className = "comment-main";

        const bubble = document.createElement("div");
        bubble.className = "comment-bubble";

        const author = document.createElement("strong");
        author.className = "comment-author";
        author.setAttribute("data-no-i18n", "");
        author.textContent = item.author;

        const text = document.createElement("p");
        text.className = "comment-text";

        if (item.seed) {
            text.textContent = item.text;
        } else {
            CORO.i18n.ugc(text, item.text, item.lang || "es");
        }

        bubble.append(author, text);

        const meta = document.createElement("div");
        meta.className = "comment-meta";

        const time = document.createElement("time");
        time.dataset.ts = item.ts;
        time.textContent = CORO.timeAgo(item.ts);

        const likeButton = document.createElement("button");
        likeButton.type = "button";
        likeButton.className = "comment-like";

        const liked = item.remote
            ? setOf(RC.clikes, item.id).has(ME)
            : !!loadCommentLikes()[item.id];
        const heart = document.createElement("span");
        const count = document.createElement("span");
        const baseLikes = item.likes || 0;

        function paint(isLiked) {
            likeButton.classList.toggle("liked", isLiked);
            likeButton.setAttribute("aria-pressed", String(isLiked));
            heart.textContent = isLiked ? "♥" : "♡";
            count.textContent = String(baseLikes + (isLiked ? 1 : 0));
        }

        paint(liked);
        likeButton.append(heart, count);

        likeButton.addEventListener("click", () => {
            let now;
            if (item.remote) {
                const set = setOf(RC.clikes, item.id);
                now = !set.has(ME);
                if (now) { set.add(ME); } else { set.delete(ME); }
                SB.social.likeComment(item.id, now).catch((error) => {
                    if (now) { set.delete(ME); } else { set.add(ME); }
                    paint(!now);
                    showToast("No se pudo guardar tu like", error.message || "Inténtalo de nuevo.");
                });
            } else {
                const likes = loadCommentLikes();
                now = !likes[item.id];
                if (now) { likes[item.id] = true; } else { delete likes[item.id]; }
                CORO.writeJSON(COMMENT_LIKES_KEY, likes);
            }
            paint(now);
            CORO.fx.bump(count);
            if (now) { CORO.fx.burst(likeButton, ["❤️"]); }
        });

        const replyButton = document.createElement("button");
        replyButton.type = "button";
        replyButton.className = "comment-reply";
        replyButton.textContent = "Responder";

        replyButton.addEventListener("click", () => {
            startReply(post, {
                id: isReply ? item.parent : item.id,
                author: item.author
            });
        });

        meta.append(time, likeButton, replyButton);

        if (item.remote && item.own === false) {
            const rep = document.createElement("button");
            rep.type = "button";
            rep.className = "comment-report";
            rep.textContent = "Reportar";
            rep.addEventListener("click", () => {
                CORO.report({ type: "comment", id: item.id, excerpt: item.text, author: item.author });
            });
            meta.appendChild(rep);
        }

        if (!item.seed && item.own !== false) {

            const del = document.createElement("button");
            del.type = "button";
            del.className = "comment-delete";
            del.textContent = "Eliminar";

            del.addEventListener("click", async () => {

                const sure = await CORO.confirm(
                    "¿Eliminar este comentario?",
                    { ok: "Eliminar", cancel: "Cancelar", icon: "💬" }
                );

                if (!sure) { return; }

                const postId = post.dataset.postId;

                if (item.remote) {
                    try {
                        await SB.social.deleteComment(item.id);
                    } catch (error) {
                        showToast("No se pudo eliminar", error.message || "Inténtalo de nuevo.");
                        return;
                    }
                    RC.comments[postId] = (RC.comments[postId] || []).filter(
                        (entry) => entry.id !== item.id && entry.parent !== item.id
                    );
                } else {
                    const data = loadComments();

                    data[postId] = (data[postId] || []).filter(
                        (entry) => entry.id !== item.id && entry.parent !== item.id
                    );

                    CORO.writeJSON(COMMENTS_KEY, data);
                }

                li.classList.add("comment-leaving");
                setTimeout(() => renderComments(post), 320);
            });

            meta.appendChild(del);
        }

        main.append(bubble, meta);

        if (!isReply) {
            const replies = document.createElement("ul");
            replies.className = "comment-replies";
            main.appendChild(replies);
        }

        li.append(avatar, main);

        return li;
    }

    function updateCommentCount(post, total) {

        const counter = post.querySelector(".comment-count");

        if (!counter) { return; }

        const before = counter.textContent;

        counter.textContent = String(total);

        if (before !== String(total)) {
            CORO.fx.bump(counter);
        }
    }

    function renderComments(post, newId) {

        const box = post.querySelector(".comments");

        if (!box) { return; }

        const list = box.querySelector(".comment-list");
        const all = commentsFor(post.dataset.postId);

        list.innerHTML = "";

        const tops = all.filter(
            (item) => !item.parent || !all.some((other) => other.id === item.parent)
        );

        tops.forEach((item) => {

            const li = buildComment(item, post, false);
            const replies = li.querySelector(".comment-replies");

            all.filter((reply) => reply.parent === item.id).forEach((reply) => {
                replies.appendChild(buildComment(reply, post, true));
            });

            list.appendChild(li);
        });

        if (!all.length) {
            const empty = document.createElement("li");
            empty.className = "comment-empty";
            empty.textContent = "Sé la primera persona en comentar.";
            list.appendChild(empty);
        }

        if (newId) {
            const fresh = list.querySelector(`[data-id="${newId}"]`);
            if (fresh) {
                fresh.classList.add("comment-new");
                fresh.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
        }

        updateCommentCount(post, all.length);
    }

    function startReply(post, target) {

        const box = post.querySelector(".comments");

        box.classList.add("open");
        post.__replyTo = target;

        const note = box.querySelector(".comment-reply-note");
        const name = note.querySelector("[data-reply-name]");

        name.textContent = target.author;
        note.hidden = false;

        box.querySelector("textarea").focus();
    }

    function clearReply(post) {
        post.__replyTo = null;
        const note = post.querySelector(".comment-reply-note");
        if (note) { note.hidden = true; }
    }

    function addComment(post, textarea) {

        const text = textarea.value.trim();

        if (!text) {
            return;
        }

        if (text.length > MAX_COMMENT) {
            showToast(
                "Comentario demasiado largo",
                `Tu comentario debe tener máximo ${MAX_COMMENT} caracteres.`
            );
            return;
        }

        const postId = post.dataset.postId;

        if (isRemoteId(postId)) {

            const parent = post.__replyTo ? post.__replyTo.id : null;

            textarea.disabled = true;

            SB.social.addComment({
                post_id: postId, parent: parent, body: text, lang: currentLang()
            }).then((row) => {

                const list = RC.comments[postId] || (RC.comments[postId] = []);

                if (!list.some((entry) => entry.id === row.id)) {
                    list.push(row);
                }

                textarea.value = "";
                textarea.style.height = "";
                textarea.dispatchEvent(new Event("input"));
                clearReply(post);

                renderComments(post, row.id);

            }).catch((error) => {
                showToast("No se pudo comentar", error.message || "Inténtalo de nuevo.");
            }).finally(() => {
                textarea.disabled = false;
                textarea.focus({ preventScroll: true });
            });

            return;
        }

        const data = loadComments();

        const item = {
            id: CORO.makeId("c"),
            author: profileName,
            initial: initial,
            text: text,
            lang: currentLang(),
            ts: new Date().toISOString(),
            parent: post.__replyTo ? post.__replyTo.id : null
        };

        (data[postId] = data[postId] || []).push(item);

        if (!CORO.writeJSON(COMMENTS_KEY, data)) {
            showToast(
                "No se pudo comentar",
                "El almacenamiento del navegador está lleno."
            );
            return;
        }

        textarea.value = "";
        textarea.style.height = "";
        textarea.dispatchEvent(new Event("input"));
        clearReply(post);

        renderComments(post, item.id);
    }

    function setupComment(post) {

        const button = post.querySelector(".comment-button");

        if (!button || button.dataset.commentConfigured === "true") {
            return;
        }

        button.dataset.commentConfigured = "true";
        button.setAttribute("aria-expanded", "false");

        const box = document.createElement("section");
        box.className = "comments";
        box.setAttribute("aria-label", "Comentarios");

        const inner = document.createElement("div");
        inner.className = "comments-inner";

        const list = document.createElement("ul");
        list.className = "comment-list";

        const note = document.createElement("p");
        note.className = "comment-reply-note";
        note.hidden = true;

        const noteText = document.createElement("span");
        noteText.textContent = "Respondiendo a ";

        const noteName = document.createElement("strong");
        noteName.setAttribute("data-reply-name", "");
        noteName.setAttribute("data-no-i18n", "");

        const noteCancel = document.createElement("button");
        noteCancel.type = "button";
        noteCancel.setAttribute("aria-label", "Cancelar respuesta");
        noteCancel.textContent = "×";
        noteCancel.addEventListener("click", () => clearReply(post));

        note.append(noteText, noteName, noteCancel);

        const form = document.createElement("form");
        form.className = "comment-form";

        const me = document.createElement("div");
        me.className = "comment-avatar is-me";
        me.setAttribute("aria-hidden", "true");
        me.textContent = initial;

        const wrap = document.createElement("div");
        wrap.className = "comment-input-wrap";

        const textarea = document.createElement("textarea");
        textarea.rows = 1;
        textarea.maxLength = MAX_COMMENT + 40;
        textarea.placeholder = "Escribe un comentario…";
        textarea.setAttribute("aria-label", "Escribe un comentario…");

        const send = document.createElement("button");
        send.type = "submit";
        send.className = "comment-send";
        send.disabled = true;
        send.setAttribute("aria-label", "Enviar comentario");
        send.textContent = "➤";

        wrap.append(textarea, send);
        form.append(me, wrap);

        inner.append(list, note, form);
        box.appendChild(inner);

        const actions = post.querySelector(".post-actions");
        actions.parentNode.insertBefore(box, actions.nextSibling);

        textarea.addEventListener("input", () => {
            send.disabled = textarea.value.trim().length === 0;
            textarea.style.height = "auto";
            textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
        });

        textarea.addEventListener("keydown", (event) => {
            if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                form.requestSubmit();
            }
        });

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            addComment(post, textarea);
        });

        button.addEventListener("click", (event) => {

            event.preventDefault();

            const open = box.classList.toggle("open");

            button.setAttribute("aria-expanded", String(open));
            button.classList.toggle("is-open", open);

            if (open) {
                setTimeout(() => textarea.focus({ preventScroll: true }), 350);
            }
        });

        renderComments(post);
    }

    document.addEventListener("coro:langchange", () => {
        document.querySelectorAll(".post-card").forEach((post) => {
            const counter = post.querySelector(".comment-count");
            if (counter) { counter.textContent = counter.textContent; }
        });
    });


    // ---------------------------------------------------------
    // MENÚ "⋯" DE CADA PUBLICACIÓN
    // ---------------------------------------------------------

    function closeAllMenus() {
        document.querySelectorAll(".post-menu-list").forEach((list) => {
            list.hidden = true;
            list.parentNode
                .querySelector(".more-button")
                ?.setAttribute("aria-expanded", "false");
        });
    }

    document.addEventListener("click", closeAllMenus);

    function setupMenu(post) {

        const more = post.querySelector(".more-button");

        if (!more || more.dataset.menuConfigured === "true") {
            return;
        }

        more.dataset.menuConfigured = "true";

        let list = post.querySelector(".post-menu-list");

        // Publicaciones de ejemplo: se crea un menú mínimo
        if (!list) {

            const wrapper = document.createElement("div");
            wrapper.className = "post-menu";
            more.parentNode.insertBefore(wrapper, more);
            wrapper.appendChild(more);

            list = document.createElement("div");
            list.className = "post-menu-list";
            list.setAttribute("role", "menu");
            list.hidden = true;

            [["copy", "Copiar enlace"], ["report", "Reportar publicación"]].forEach(([action, label]) => {
                const item = document.createElement("button");
                item.type = "button";
                item.dataset.action = action;
                item.setAttribute("role", "menuitem");
                item.textContent = label;
                list.appendChild(item);
            });

            wrapper.appendChild(list);
        }

        more.setAttribute("aria-haspopup", "true");
        more.setAttribute("aria-expanded", "false");

        more.addEventListener("click", (event) => {
            event.stopPropagation();
            const wasHidden = list.hidden;
            closeAllMenus();
            list.hidden = !wasHidden;
            more.setAttribute("aria-expanded", String(wasHidden));
        });

        list.addEventListener("click", async (event) => {

            const item = event.target.closest("button[data-action]");

            if (!item) {
                return;
            }

            event.stopPropagation();
            closeAllMenus();

            if (item.dataset.action === "copy") {
                const ok = await CORO.copyText(postLink(post));
                showToast(
                    ok ? "Enlace copiado" : "No se pudo copiar",
                    ok ? "Pégalo donde quieras compartirlo." : "Copia el enlace desde la barra del navegador."
                );
            }

            if (item.dataset.action === "report") {
                const d = post.__data;
                const authorEl = post.querySelector(".post-user strong");
                CORO.report({
                    type: "post",
                    id: post.dataset.postId || post.id,
                    excerpt: d && d.text
                        ? d.text
                        : post.textContent.replace(/\s+/g, " ").trim().slice(0, 200),
                    author: d ? d.author : (authorEl ? authorEl.textContent.trim() : "")
                });
            }

            if (item.dataset.action === "delete") {
                deleteUserPost(post);
            }

            if (item.dataset.action === "pin") {
                const id = post.dataset.postId, on = !post.classList.contains("is-pinned");
                try {
                    await SB.social.setPinned(id, on);
                    applyPinned(post, on);
                    showToast(on ? "Publicación fijada" : "Ya no está fijada", on ? "Aparece arriba para todas las personas." : "Volvió a su lugar.");
                } catch (error) {
                    showToast("No se pudo fijar", error.message || "Inténtalo de nuevo.");
                }
            }
        });
    }


    // ---------------------------------------------------------
    // ABRIR UNA PUBLICACIÓN DESDE UN ENLACE COMPARTIDO
    // ---------------------------------------------------------

    function focusHashPost() {

        const id = decodeURIComponent(location.hash.slice(1));

        if (!id) {
            return;
        }

        const target = document.getElementById(id);

        if (!target || !target.classList.contains("post-card")) {
            return;
        }

        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.add("post-highlight");

        setTimeout(() => {
            target.classList.remove("post-highlight");
        }, 2400);
    }


    // =========================================================
    // FILTROS DEL FEED
    // =========================================================

    const filters =
        document.querySelectorAll(".filter");

    function applyFilter(selected) {

        const posts = postsContainer
            ? postsContainer.querySelectorAll(".post-card")
            : [];

        posts.forEach((post) => {

            const categories =
                (post.dataset.category || "recent").split(/\s+/);

            const show =
                selected === "all" || categories.includes(selected);

            post.style.display = show ? "" : "none";
        });
    }

    filters.forEach((filter) => {
        filter.addEventListener("click", () => {

            filters.forEach((item) => item.classList.remove("active"));
            filter.classList.add("active");

            applyFilter(filter.dataset.filter || "all");
        });
    });

    // =========================================================
    // ACCIONES DE CREACIÓN
    // =========================================================

    if (imagePostButton) {
        imagePostButton.addEventListener("click", () => {
            openModal();
            if (imageInput) {
                imageInput.click();
            }
        });
    }

    if (languagePostButton) {
        languagePostButton.addEventListener("click", () => {
            openModal();
            if (postLangSelect) {
                setTimeout(() => postLangSelect.focus(), 150);
            }
        });
    }

    if (communityPostButton) {
        communityPostButton.addEventListener("click", () => {
            openModal();
            if (postCommunitySelect) {
                setTimeout(() => postCommunitySelect.focus(), 150);
            }
        });
    }

    // =========================================================
    // BÚSQUEDA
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

    // Cerrar sidebar al seleccionar una opción
    if (sidebar) {
        const sidebarLinks =
            sidebar.querySelectorAll(
                ".nav-item"
            );

        sidebarLinks.forEach((link) => {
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
        });
    }

    // =========================================================
    // CERRAR MODAL CON ESCAPE
    // =========================================================

    document.addEventListener(
        "keydown",
        (event) => {
            if (
                event.key === "Escape"
            ) {
                closeModal();

                if (
                    sidebar &&
                    window.innerWidth <= 900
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
        }
    );

    // =========================================================
    // CERRAR SESIÓN
    // =========================================================

    const logoutButton =
        document.getElementById("logoutButton");

    if (logoutButton) {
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
    }

    // =========================================================
    // TOAST
    // =========================================================

    function showToast(title, message) {
        CORO.toast(title, message);
    }

    // =========================================================
    // ESCAPAR HTML
    // =========================================================

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // =========================================================
    // INICIALIZAR PUBLICACIONES
    // =========================================================

    // ---------------------------------------------------------
    // CARGA DESDE EL SERVIDOR + TIEMPO REAL
    // ---------------------------------------------------------

    async function loadRemoteFeed() {

        ME = await SB.userId();

        const rows = await SB.social.listPosts(60);
        const ids = rows.map((row) => row.id);

        const [likes, comments] = await Promise.all([
            SB.social.postLikes(ids),
            SB.social.listComments(ids)
        ]);

        const clikes = await SB.social.commentLikes(comments.map((row) => row.id));

        RC.likes = {}; RC.comments = {}; RC.clikes = {};

        likes.forEach((row) => setOf(RC.likes, row.post_id).add(row.user_id));
        clikes.forEach((row) => setOf(RC.clikes, row.comment_id).add(row.user_id));

        comments
            .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
            .forEach((row) => (RC.comments[row.post_id] = RC.comments[row.post_id] || []).push(row));

        return rows;
    }

    /* marca o quita el "fijado" de una publicación ya dibujada */
    function applyPinned(post, on) {
        post.classList.toggle("is-pinned", on);
        let note = post.querySelector(".post-pinned");
        if (on && !note) {
            note = document.createElement("div");
            note.className = "post-pinned"; note.setAttribute("role", "note"); note.textContent = "📌 Publicación fijada";
            post.querySelector(".post-header").after(note);
        } else if (!on && note) { note.remove(); }
        const pin = post.querySelector('[data-action="pin"]');
        if (pin) { pin.textContent = on ? "📌 Quitar fijado" : "📌 Fijar arriba"; }
        if (on && postsContainer.firstElementChild !== post) { postsContainer.prepend(post); }
    }

    function repaintLikes() {
        document.querySelectorAll(".like-button").forEach((button) => {
            if (button.__repaint) { button.__repaint(); }
        });
    }

    async function refreshRemoteLikes() {
        try {
            const ids = Array.from(postsContainer.querySelectorAll(".post-card"))
                .map((post) => post.dataset.postId)
                .filter(isRemoteId);

            const likes = await SB.social.postLikes(ids);

            ids.forEach((id) => { RC.likes[id] = new Set(); });
            likes.forEach((row) => setOf(RC.likes, row.post_id).add(row.user_id));

            repaintLikes();
        } catch (error) { /* sin conexión: se intenta de nuevo más tarde */ }
    }

    function rerenderComments(postId) {
        const el = document.getElementById(postId);
        if (el && el.classList.contains("post-card")) { renderComments(el); }
    }

    function watchRemote() {

        SB.subscribe("posts", (payload) => {

            if (payload.eventType === "INSERT") {

                const row = payload.new;

                if (!row || row.author === ME || document.getElementById(row.id)) { return; }

                const element = buildPostElement(rowToData(row));
                postsContainer.prepend(element);
                setupPostButtons();
                element.classList.add("post-fresh");

            } else if (payload.eventType === "UPDATE" && payload.new) {

                const el = document.getElementById(payload.new.id);
                if (el && el.classList.contains("post-card")) { applyPinned(el, !!payload.new.pinned); }

            } else if (payload.eventType === "DELETE" && payload.old) {

                const el = document.getElementById(payload.old.id);
                if (el && el.classList.contains("post-card")) { el.remove(); }
            }
        });

        SB.subscribe("comments", (payload) => {

            if (payload.eventType === "INSERT") {

                const row = payload.new;

                if (!row) { return; }

                const list = RC.comments[row.post_id] || (RC.comments[row.post_id] = []);

                if (!list.some((entry) => entry.id === row.id)) {
                    list.push(row);
                    rerenderComments(row.post_id);
                }

            } else if (payload.eventType === "DELETE" && payload.old) {

                const gone = payload.old.id;

                Object.keys(RC.comments).forEach((postId) => {
                    const before = RC.comments[postId].length;
                    RC.comments[postId] = RC.comments[postId].filter(
                        (entry) => entry.id !== gone && entry.parent !== gone
                    );
                    if (RC.comments[postId].length !== before) { rerenderComments(postId); }
                });
            }
        });

        setInterval(refreshRemoteLikes, 60000);

        document.addEventListener("visibilitychange", () => {
            if (!document.hidden) { refreshRemoteLikes(); }
        });
    }

    async function initRemote() {

        try {
            const [rows] = await Promise.all([
                loadRemoteFeed(),
                CORO.backend.syncCommunities ? CORO.backend.syncCommunities() : null
            ]);

            resetComposerOptions();

            const fragment = document.createDocumentFragment();
            rows.forEach((row) => fragment.appendChild(buildPostElement(rowToData(row))));
            postsContainer.prepend(fragment);

            setupPostButtons();
            watchRemote();

        } catch (error) {

            // Sin tablas o sin conexión: el Feed sigue funcionando en este navegador
            REMOTE = false;
            renderUserPosts();
            setupPostButtons();

            showToast(
                "Feed en modo local",
                "No se pudo conectar con el servidor; tus publicaciones se guardan solo en este navegador."
            );
        }

        focusHashPost();
    }

    resetComposerOptions();

    if (REMOTE && postsContainer) {
        setupPostButtons();
        initRemote();
    } else {
        renderUserPosts();
        setupPostButtons();
        focusHashPost();
    }

    window.addEventListener("hashchange", focusHashPost);
    setInterval(refreshTimes, 60000);
});