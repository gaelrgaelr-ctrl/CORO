document.addEventListener("DOMContentLoaded", () => {


    /* =========================
       SESIÓN
    ========================== */

    const loggedIn =
        sessionStorage.getItem(
            "coro_logged_in"
        );


    if (loggedIn !== "true") {

        window.location.href =
            "login.html";

        return;

    }


    /* =========================
       DATOS
    ========================== */

    let profileName =
        localStorage.getItem(
            "coro_profile_name"
        ) || "Usuario CORO";


    let profileCountry =
        localStorage.getItem(
            "coro_profile_country"
        ) || "Comunidad global";


    let profileLanguage =
        localStorage.getItem(
            "coro_profile_language"
        ) || "Español";


    let profileDescription =
        localStorage.getItem(
            "coro_profile_description"
        ) ||
        "Forma parte de la comunidad global de CORO.";


    /* =========================
       ELEMENTOS
    ========================== */

    const miniName =
        document.getElementById(
            "miniName"
        );


    const miniCountry =
        document.getElementById(
            "miniCountry"
        );


    const miniAvatar =
        document.getElementById(
            "miniAvatar"
        );


    const topAvatar =
        document.getElementById(
            "topAvatar"
        );


    const profileAvatar =
        document.getElementById(
            "profileAvatar"
        );


    const profileNameElement =
        document.getElementById(
            "profileName"
        );


    const profileUsername =
        document.getElementById(
            "profileUsername"
        );


    const profileDescriptionElement =
        document.getElementById(
            "profileDescription"
        );


    const profileCountryElement =
        document.getElementById(
            "profileCountry"
        );


    const profileLanguageElement =
        document.getElementById(
            "profileLanguage"
        );


    const mainLanguageLabel =
        document.getElementById(
            "mainLanguageLabel"
        );


    const postAvatarOne =
        document.getElementById(
            "postAvatarOne"
        );


    const postAvatarTwo =
        document.getElementById(
            "postAvatarTwo"
        );


    const postNameOne =
        document.getElementById(
            "postNameOne"
        );


    const postNameTwo =
        document.getElementById(
            "postNameTwo"
        );


    /* =========================
       PRIMERA LETRA
    ========================== */

    function getInitial(name) {

        if (!name) {
            return "C";
        }

        return name
            .charAt(0)
            .toUpperCase();

    }


    function updateProfileUI() {

        const initial =
            getInitial(profileName);


        if (miniName) {

            miniName.textContent =
                profileName;

        }


        if (miniCountry) {

            miniCountry.textContent =
                profileCountry;

        }


        if (miniAvatar) {

            miniAvatar.textContent =
                initial;

        }


        if (topAvatar) {

            topAvatar.textContent =
                initial;

        }


        if (profileAvatar) {

            profileAvatar.textContent =
                initial;

        }


        if (profileNameElement) {

            profileNameElement.textContent =
                profileName;

        }


        if (profileUsername) {

            profileUsername.textContent =
                "@" +
                profileName
                    .toLowerCase()
                    .replace(/\s+/g, "_");

        }


        if (profileDescriptionElement) {

            profileDescriptionElement.textContent =
                profileDescription;

        }


        if (profileCountryElement) {

            profileCountryElement.textContent =
                profileCountry;

        }


        if (profileLanguageElement) {

            profileLanguageElement.textContent =
                profileLanguage;

        }


        if (mainLanguageLabel) {

            mainLanguageLabel.textContent =
                profileLanguage;

        }


        if (postAvatarOne) {

            postAvatarOne.textContent =
                initial;

        }


        if (postAvatarTwo) {

            postAvatarTwo.textContent =
                initial;

        }


        if (postNameOne) {

            postNameOne.textContent =
                profileName;

        }


        if (postNameTwo) {

            postNameTwo.textContent =
                profileName;

        }

    }


    updateProfileUI();


    /* =========================
       SIDEBAR MOBILE
    ========================== */

    const mobileMenu =
        document.getElementById(
            "mobileMenu"
        );


    const sidebar =
        document.getElementById(
            "sidebar"
        );


    if (mobileMenu && sidebar) {

        mobileMenu.addEventListener(
            "click",
            () => {

                sidebar.classList.toggle(
                    "open"
                );

            }
        );

    }


    /* =========================
       EDITAR PERFIL
    ========================== */

    const editProfileButton =
        document.getElementById(
            "editProfileButton"
        );


    const editModal =
        document.getElementById(
            "editModal"
        );


    const closeEditModal =
        document.getElementById(
            "closeEditModal"
        );


    const cancelEdit =
        document.getElementById(
            "cancelEdit"
        );


    const editProfileForm =
        document.getElementById(
            "editProfileForm"
        );


    const editName =
        document.getElementById(
            "editName"
        );


    const editDescription =
        document.getElementById(
            "editDescription"
        );


    const editCountry =
        document.getElementById(
            "editCountry"
        );


    const modalProfileAvatar =
        document.getElementById(
            "modalProfileAvatar"
        );


    function openEditModal() {

        editName.value =
            profileName;

        editDescription.value =
            profileDescription;

        editCountry.value =
            profileCountry;


        modalProfileAvatar.textContent =
            getInitial(profileName);


        editModal.classList.add(
            "active"
        );


        editName.focus();

    }


    function closeModal() {

        editModal.classList.remove(
            "active"
        );

    }


    if (editProfileButton) {

        editProfileButton.addEventListener(
            "click",
            openEditModal
        );

    }


    if (closeEditModal) {

        closeEditModal.addEventListener(
            "click",
            closeModal
        );

    }


    if (cancelEdit) {

        cancelEdit.addEventListener(
            "click",
            closeModal
        );

    }


    if (editModal) {

        editModal.addEventListener(
            "click",
            (event) => {

                if (
                    event.target ===
                    editModal
                ) {

                    closeModal();

                }

            }
        );

    }


    /* =========================
       GUARDAR CAMBIOS
    ========================== */

    if (editProfileForm) {

        editProfileForm.addEventListener(
            "submit",
            (event) => {

                event.preventDefault();


                const newName =
                    editName.value.trim();


                const newDescription =
                    editDescription.value.trim();


                const newCountry =
                    editCountry.value.trim();


                if (
                    newName.length < 2
                ) {

                    showToast(
                        "El nombre es demasiado corto."
                    );

                    editName.focus();

                    return;

                }


                if (
                    !newCountry
                ) {

                    showToast(
                        "Escribe tu país o región."
                    );

                    editCountry.focus();

                    return;

                }


                profileName =
                    newName;


                profileDescription =
                    newDescription ||
                    "Forma parte de la comunidad global de CORO.";


                profileCountry =
                    newCountry;


                /* =========================
                   LOCAL STORAGE
                ========================== */

                localStorage.setItem(
                    "coro_profile_name",
                    profileName
                );


                localStorage.setItem(
                    "coro_profile_description",
                    profileDescription
                );


                localStorage.setItem(
                    "coro_profile_country",
                    profileCountry
                );


                updateProfileUI();


                closeModal();


                showToast(
                    "Perfil actualizado correctamente."
                );

            }
        );

    }


    /* =========================
       GESTIONAR IDIOMAS
    ========================== */

    const languageButton =
        document.getElementById(
            "languageButton"
        );


    /* idioma: lo gestiona CORO.i18n */


    /* =========================
       BUSCAR
    ========================== */

    const searchButton =
        document.getElementById(
            "searchButton"
        );


    if (searchButton) {

        searchButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "explorar.html";

            }
        );

    }


    /* =========================
       NOTIFICACIONES
    ========================== */

    const notificationButton =
        document.getElementById(
            "notificationButton"
        );


    if (notificationButton) {

        notificationButton.addEventListener(
            "click",
            () => {

                showToast(
                    "Tienes 3 notificaciones nuevas."
                );

            }
        );

    }


    /* =========================
       CERRAR SESIÓN
    ========================== */

    const logoutButton =
        document.getElementById(
            "logoutButton"
        );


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


    /* =========================
       ESCAPE
    ========================== */

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Escape" &&
                editModal.classList.contains(
                    "active"
                )
            ) {

                closeModal();

            }

        }
    );


    /* =========================
       TOAST
    ========================== */

    let toastTimeout;


    function showToast(message) {

        const toast =
            document.getElementById(
                "toast"
            );


        toast.textContent =
            message;


        toast.classList.add(
            "show"
        );


        clearTimeout(
            toastTimeout
        );


        toastTimeout =
            setTimeout(
                () => {

                    toast.classList.remove(
                        "show"
                    );

                },
                2500
            );

    }


});