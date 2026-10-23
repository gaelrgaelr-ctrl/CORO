/* =========================================
   CORO - CONFIGURACIÓN
========================================= */


/* =========================================
   SESIÓN
========================================= */

const loggedIn =
    sessionStorage.getItem("coro_logged_in");

if (loggedIn !== "true") {

    window.location.href =
        "login.html";

}


/* =========================================
   ELEMENTOS
========================================= */

const sidebar =
    document.getElementById("sidebar");

const mobileMenu =
    document.getElementById("mobileMenu");

const logoutBtn =
    document.getElementById("logoutBtn");

const securityLogout =
    document.getElementById("securityLogout");

const languageBtn =
    document.getElementById("languageBtn");

const profileButton =
    document.getElementById("profileButton");

const searchButton =
    document.getElementById("searchButton");

const toast =
    document.getElementById("toast");

const toastMessage =
    document.getElementById("toastMessage");

const profileInitial =
    document.getElementById("profileInitial");

const accountInitial =
    document.getElementById("accountInitial");

const accountName =
    document.getElementById("accountName");

const accountEmail =
    document.getElementById("accountEmail");

const nameInput =
    document.getElementById("nameInput");

const countryInput =
    document.getElementById("countryInput");

const languageSelect =
    document.getElementById("languageSelect");

const saveAccount =
    document.getElementById("saveAccount");

const clearData =
    document.getElementById("clearData");


/* =========================================
   TABS
========================================= */

const settingsTabs =
    document.querySelectorAll(".settings-tab");

const settingsContents =
    document.querySelectorAll(".settings-content");


settingsTabs.forEach(tab => {

    tab.addEventListener(
        "click",
        () => {

            const section =
                tab.dataset.section;


            settingsTabs.forEach(item => {

                item.classList.remove(
                    "active"
                );

            });


            settingsContents.forEach(content => {

                content.classList.remove(
                    "active"
                );

            });


            tab.classList.add(
                "active"
            );


            const selected =
                document.getElementById(
                    section
                );


            if (selected) {

                selected.classList.add(
                    "active"
                );

            }

        }
    );

});


/* =========================================
   PERFIL
========================================= */

function loadProfileData() {

    const name =
        localStorage.getItem(
            "coro_profile_name"
        ) || "Usuario CORO";


    const country =
        localStorage.getItem(
            "coro_profile_country"
        ) || "";


    const language =
        localStorage.getItem(
            "coro_profile_language"
        ) || "Español";


    const email =
        sessionStorage.getItem(
            "coro_user_email"
        ) || "usuario@coro.global";


    const initial =
        name
            .trim()
            .charAt(0)
            .toUpperCase() || "U";


    if (profileInitial) {

        profileInitial.textContent =
            initial;

    }


    if (accountInitial) {

        accountInitial.textContent =
            initial;

    }


    if (accountName) {

        accountName.textContent =
            name;

    }


    if (accountEmail) {

        accountEmail.textContent =
            email;

    }


    if (nameInput) {

        nameInput.value =
            name === "Usuario CORO"
                ? ""
                : name;

    }


    if (countryInput) {

        countryInput.value =
            country;

    }


    if (languageSelect) {

        const option =
            [...languageSelect.options]
                .find(
                    option =>
                        option.value === language
                );


        if (option) {

            languageSelect.value =
                language;

        }

    }

}


/* =========================================
   GUARDAR CUENTA
========================================= */

if (saveAccount) {

    saveAccount.addEventListener(
        "click",
        () => {

            const name =
                nameInput.value.trim();


            const country =
                countryInput.value.trim();


            const language =
                languageSelect.value;


            if (!name) {

                showToast(
                    "Escribe tu nombre antes de guardar"
                );

                nameInput.focus();

                return;

            }


            localStorage.setItem(
                "coro_profile_name",
                name
            );


            localStorage.setItem(
                "coro_profile_country",
                country
            );


            localStorage.setItem(
                "coro_profile_language",
                language
            );


            loadProfileData();


            showToast(
                "Información de cuenta actualizada"
            );

        }
    );

}


/* =========================================
   NOTIFICACIONES
========================================= */

const notificationInputs = [

    {
        id: "messagesNotifications",
        key: "coro_notifications_messages"
    },

    {
        id: "communityNotifications",
        key: "coro_notifications_communities"
    },

    {
        id: "followersNotifications",
        key: "coro_notifications_followers"
    },

    {
        id: "weeklyNotifications",
        key: "coro_notifications_weekly"
    }

];


notificationInputs.forEach(item => {

    const checkbox =
        document.getElementById(
            item.id
        );


    if (!checkbox) {
        return;
    }


    const stored =
        localStorage.getItem(
            item.key
        );


    if (stored !== null) {

        checkbox.checked =
            stored === "true";

    }


    checkbox.addEventListener(
        "change",
        () => {

            localStorage.setItem(
                item.key,
                checkbox.checked
            );


            showToast(
                checkbox.checked
                    ? "Notificación activada"
                    : "Notificación desactivada"
            );

        }
    );

});


/* =========================================
   PRIVACIDAD
========================================= */

const privacyInputs = [

    {
        id: "profileVisible",
        key: "coro_privacy_profile"
    },

    {
        id: "showCountry",
        key: "coro_privacy_country"
    },

    {
        id: "showLanguage",
        key: "coro_privacy_language"
    }

];


privacyInputs.forEach(item => {

    const checkbox =
        document.getElementById(
            item.id
        );


    if (!checkbox) {
        return;
    }


    const stored =
        localStorage.getItem(
            item.key
        );


    if (stored !== null) {

        checkbox.checked =
            stored === "true";

    }


    checkbox.addEventListener(
        "change",
        () => {

            localStorage.setItem(
                item.key,
                checkbox.checked
            );


            showToast(
                "Preferencia de privacidad actualizada"
            );

        }
    );

});


/* =========================================
   APARIENCIA
========================================= */

const themeCards =
    document.querySelectorAll(".theme-card");


themeCards.forEach(card => {

    card.addEventListener(
        "click",
        () => {

            const theme =
                card.dataset.theme;




            themeCards.forEach(item => {

                item.classList.remove(
                    "active"
                );

            });


            card.classList.add(
                "active"
            );


            CORO.theme.set(theme === "dark" ? "dark" : theme === "auto" ? "auto" : "light");


            showToast(
                theme === "dark"
                    ? "Apariencia configurada en modo oscuro"
                    : "Apariencia configurada en modo claro"
            );

        }
    );

});


/* =========================================
   IDIOMA DE INTERFAZ
========================================= */

const interfaceLanguage =
    document.getElementById(
        "interfaceLanguage"
    );


if (interfaceLanguage) {

    interfaceLanguage.value = CORO.i18n.lang;

    interfaceLanguage.addEventListener(
        "change",
        () => {

            CORO.i18n.setLang(interfaceLanguage.value);

        }
    );

    document.addEventListener("coro:langchange", () => {
        interfaceLanguage.value = CORO.i18n.lang;
    });

}


/* tema guardado → tarjeta activa */
(function () {
    const saved = CORO.theme.get() === "dark" ? "dark" : "light";
    themeCards.forEach((c) => c.classList.toggle("active", c.dataset.theme === saved));
})();


/* =========================================
   IDIOMA SIDEBAR
========================================= */

/* idioma: lo gestiona CORO.i18n */


/* =========================================
   PERFIL
========================================= */

if (profileButton) {

    profileButton.addEventListener(
        "click",
        () => {

            window.location.href =
                "perfil.html";

        }
    );

}


/* =========================================
   EXPLORAR
========================================= */

if (searchButton) {

    searchButton.addEventListener(
        "click",
        () => {

            window.location.href =
                "explorar.html";

        }
    );

}


/* =========================================
   MOBILE MENU
========================================= */

if (mobileMenu) {

    mobileMenu.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "open"
            );

        }
    );

}


/* =========================================
   CERRAR SIDEBAR MOBILE
========================================= */

document
    .querySelectorAll(".nav-item")
    .forEach(item => {

        item.addEventListener(
            "click",
            () => {

                if (
                    window.innerWidth <= 800
                ) {

                    sidebar.classList.remove(
                        "open"
                    );

                }

            }
        );

    });


/* =========================================
   LOGOUT
========================================= */

function logout() {

    sessionStorage.removeItem(
        "coro_logged_in"
    );

    sessionStorage.removeItem(
        "coro_user_email"
    );


    window.location.href =
        "login.html";

}


if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        logout
    );

}


if (securityLogout) {

    securityLogout.addEventListener(
        "click",
        logout
    );

}


/* =========================================
   ELIMINAR DATOS LOCALES
========================================= */

if (clearData) {

    clearData.addEventListener(
        "click",
        () => {

            CORO.confirm(
                "¿Seguro que quieres eliminar los datos locales de CORO?",
                { ok: "Eliminar datos" }
            ).then((confirmed) => {

                if (!confirmed) {
                    return;
                }

                const keepLang = localStorage.getItem("coro_lang");

                localStorage.clear();

                if (keepLang) {
                    localStorage.setItem("coro_lang", keepLang);
                }

                showToast(
                    "Datos locales eliminados"
                );

                setTimeout(
                    () => {

                        loadProfileData();

                    },
                    400
                );

            });

        }
    );

}


/* =========================================
   TOAST
========================================= */

let toastTimeout;


function showToast(message) {

    if (!toast || !toastMessage) {
        return;
    }


    toastMessage.textContent =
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
            2800
        );

}


/* =========================================
   INICIO
========================================= */

loadProfileData();