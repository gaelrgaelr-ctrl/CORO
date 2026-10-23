document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // ELEMENTOS
    // =========================================

    const registerForm = document.getElementById("registerForm");

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");

    const passwordInput = document.getElementById("password");
    const confirmPasswordInput =
        document.getElementById("confirmPassword");

    const countryInput =
        document.getElementById("country");

    const regionInput =
        document.getElementById("region");

    const languageInput =
        document.getElementById("language");

    const indigenousLanguageInput =
        document.getElementById("indigenousLanguage");

    const guidelinesInput =
        document.getElementById("guidelines");

    const registerButton =
        document.getElementById("registerButton");

    const registerButtonText =
        document.getElementById("registerButtonText");

    const registerMessage =
        document.getElementById("registerMessage");

    const togglePassword =
        document.getElementById("togglePassword");

    const toggleConfirmPassword =
        document.getElementById("toggleConfirmPassword");


    // =========================================
    // MOSTRAR / OCULTAR CONTRASEÑA
    // =========================================

    if (togglePassword && passwordInput) {

        togglePassword.addEventListener("click", () => {

            const isPassword =
                passwordInput.type === "password";

            passwordInput.type =
                isPassword ? "text" : "password";

            togglePassword.textContent =
                isPassword ? "🙈" : "👁";

            togglePassword.setAttribute(
                "aria-label",
                isPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
            );
        });
    }


    if (
        toggleConfirmPassword &&
        confirmPasswordInput
    ) {

        toggleConfirmPassword.addEventListener(
            "click",
            () => {

                const isPassword =
                    confirmPasswordInput.type === "password";

                confirmPasswordInput.type =
                    isPassword ? "text" : "password";

                toggleConfirmPassword.textContent =
                    isPassword ? "🙈" : "👁";

                toggleConfirmPassword.setAttribute(
                    "aria-label",
                    isPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                );
            }
        );
    }


    // =========================================
    // MENSAJES
    // =========================================

    function showMessage(message, type = "error") {

        if (!registerMessage) {
            return;
        }

        registerMessage.textContent = message;

        registerMessage.className =
            `register-message show ${type}`;
    }


    function clearMessage() {

        if (!registerMessage) {
            return;
        }

        registerMessage.textContent = "";

        registerMessage.className =
            "register-message";
    }


    // =========================================
    // VALIDAR EMAIL
    // =========================================

    function validEmail(email) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }


    // =========================================
    // LIMPIAR TEXTO
    // =========================================

    function cleanText(value) {

        return value
            .trim()
            .replace(/\s+/g, " ");
    }


    // =========================================
    // CAMBIO DE PAÍS
    // =========================================

    if (countryInput && regionInput) {

        countryInput.addEventListener("change", () => {

            const country =
                countryInput.value;

            if (!country) {

                regionInput.placeholder =
                    "Ej. Hidalgo, California, Quebec...";

                return;
            }


            const placeholders = {

                "México":
                    "Ej. Hidalgo, Jalisco, Nuevo León...",

                "Estados Unidos":
                    "Ej. California, Texas, Florida...",

                "Canadá":
                    "Ej. Quebec, Ontario, Alberta...",

                "España":
                    "Ej. Andalucía, Cataluña, Galicia...",

                "Brasil":
                    "Ej. São Paulo, Bahia, Paraná...",

                "Argentina":
                    "Ej. Buenos Aires, Córdoba, Mendoza...",

                "Colombia":
                    "Ej. Antioquia, Cundinamarca, Valle del Cauca...",

                "Perú":
                    "Ej. Lima, Cusco, Arequipa...",

                "Chile":
                    "Ej. Valparaíso, Biobío, Los Lagos...",

                "India":
                    "Ej. Maharashtra, Punjab, Kerala...",

                "Australia":
                    "Ej. Queensland, Victoria, New South Wales...",

                "Reino Unido":
                    "Ej. England, Scotland, Wales..."

            };


            regionInput.placeholder =
                placeholders[country] ||
                "Ej. Estado, provincia, región o territorio...";
        });
    }


    // =========================================
    // ENVÍO DEL FORMULARIO
    // =========================================

    if (registerForm) {

        registerForm.addEventListener(
            "submit",
            async (event) => {

                event.preventDefault();

                clearMessage();


                // ---------------------------------
                // OBTENER DATOS
                // ---------------------------------

                const name =
                    cleanText(nameInput.value);

                const email =
                    emailInput.value
                        .trim()
                        .toLowerCase();

                const password =
                    passwordInput.value;

                const confirmPassword =
                    confirmPasswordInput.value;

                const country =
                    countryInput.value;

                const region =
                    cleanText(regionInput.value);

                const language =
                    languageInput.value;

                const indigenousLanguage =
                    indigenousLanguageInput.value;

                const guidelinesAccepted =
                    guidelinesInput.checked;


                // ---------------------------------
                // VALIDAR NOMBRE
                // ---------------------------------

                if (name.length < 2) {

                    showMessage(
                        "Escribe un nombre válido para continuar."
                    );

                    nameInput.focus();

                    return;
                }


                // ---------------------------------
                // VALIDAR EMAIL
                // ---------------------------------

                if (!validEmail(email)) {

                    showMessage(
                        "Introduce un correo electrónico válido."
                    );

                    emailInput.focus();

                    return;
                }


                // ---------------------------------
                // VALIDAR CONTRASEÑA
                // ---------------------------------

                if (password.length < 8) {

                    showMessage(
                        "La contraseña debe tener al menos 8 caracteres."
                    );

                    passwordInput.focus();

                    return;
                }


                // ---------------------------------
                // CONFIRMAR CONTRASEÑA
                // ---------------------------------

                if (password !== confirmPassword) {

                    showMessage(
                        "Las contraseñas no coinciden."
                    );

                    confirmPasswordInput.focus();

                    return;
                }


                // ---------------------------------
                // VALIDAR PAÍS
                // ---------------------------------

                if (!country) {

                    showMessage(
                        "Selecciona tu país."
                    );

                    countryInput.focus();

                    return;
                }


                // ---------------------------------
                // VALIDAR REGIÓN
                // ---------------------------------

                if (region.length < 2) {

                    showMessage(
                        "Escribe tu estado, provincia, región o territorio."
                    );

                    regionInput.focus();

                    return;
                }


                // ---------------------------------
                // VALIDAR IDIOMA
                // ---------------------------------

                if (!language) {

                    showMessage(
                        "Selecciona tu idioma principal."
                    );

                    languageInput.focus();

                    return;
                }


                // ---------------------------------
                // VALIDAR NORMAS
                // ---------------------------------

                if (!guidelinesAccepted) {

                    showMessage(
                        "Debes aceptar las normas de convivencia de CORO."
                    );

                    guidelinesInput.focus();

                    return;
                }


                // ---------------------------------
                // BOTÓN DE CARGA
                // ---------------------------------

                registerButton.disabled = true;

                const registerLabel = registerButtonText.textContent;

                registerButtonText.textContent =
                    "Creando tu cuenta...";

                // ---------------------------------
                // CUENTA REAL EN EL SERVIDOR (si está configurado)
                // ---------------------------------

                if (window.CORO && CORO.backend && CORO.backend.enabled) {

                    try {

                        await CORO.backend.signUp(email, password, {
                            name: name,
                            country: country,
                            region: region,
                            lang: (CORO.i18n && CORO.i18n.lang) || "es",
                            indigenous: indigenousLanguage || "",
                            bio: ""
                        });

                    } catch (error) {

                        registerButton.disabled = false;

                        registerButtonText.textContent = registerLabel;

                        showMessage(error.message, error.needsConfirm ? "success" : undefined);

                        return;
                    }
                }


                // ---------------------------------
                // GUARDAR PERFIL
                // ---------------------------------

                localStorage.setItem(
                    "coro_profile_name",
                    name
                );

                localStorage.setItem(
                    "coro_profile_country",
                    country
                );

                localStorage.setItem(
                    "coro_profile_region",
                    region
                );

                localStorage.setItem(
                    "coro_profile_language",
                    language
                );


                // ---------------------------------
                // LENGUA INDÍGENA
                // ---------------------------------

                if (
                    indigenousLanguage &&
                    indigenousLanguage !==
                    "No hablo una lengua indígena" &&
                    indigenousLanguage !==
                    "Prefiero no indicarlo"
                ) {

                    localStorage.setItem(
                        "coro_profile_indigenous_language",
                        indigenousLanguage
                    );

                } else {

                    localStorage.removeItem(
                        "coro_profile_indigenous_language"
                    );
                }


                // ---------------------------------
                // SESIÓN
                // ---------------------------------

                sessionStorage.setItem(
                    "coro_logged_in",
                    "true"
                );

                sessionStorage.setItem(
                    "coro_user_email",
                    email
                );

                // aparecer en el buscador de amigos
                if (window.CORO && CORO.friends) { CORO.friends.syncSelf(); }


                // ---------------------------------
                // MENSAJE
                // ---------------------------------

                showMessage(
                    "¡Cuenta creada correctamente! Bienvenido a CORO.",
                    "success"
                );


                // ---------------------------------
                // REDIRECCIÓN
                // ---------------------------------

                setTimeout(() => {

                    window.location.href =
                        "feed.html";

                }, 800);

            }
        );
    }

});