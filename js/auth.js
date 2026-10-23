document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    const emailInput = document.getElementById("email");

    const passwordInput = document.getElementById("password");

    const rememberInput = document.getElementById("remember");

    const togglePassword =
        document.getElementById("togglePassword");

    const loginButton =
        document.getElementById("loginButton");

    const loginButtonText =
        document.getElementById("loginButtonText");

    const loginMessage =
        document.getElementById("loginMessage");

    const googleButton =
        document.getElementById("googleButton");

    const appleButton =
        document.getElementById("appleButton");

    const forgotPassword =
        document.getElementById("forgotPassword");


    /* =========================
       VERIFICAR ELEMENTOS
    ========================= */

    if (!loginForm) {
        console.error("CORO: No se encontró #loginForm");
        return;
    }


    /* =========================
       RECORDAR CORREO
    ========================= */

    const savedEmail =
        localStorage.getItem("coro_remember_email");

    if (savedEmail) {

        emailInput.value = savedEmail;

        rememberInput.checked = true;
    }


    /* =========================
       MOSTRAR / OCULTAR PASSWORD
    ========================= */

    if (togglePassword) {

        togglePassword.addEventListener("click", () => {

            const isPassword =
                passwordInput.type === "password";

            if (isPassword) {

                passwordInput.type = "text";

                togglePassword.textContent = "🙈";

                togglePassword.setAttribute(
                    "aria-label",
                    "Ocultar contraseña"
                );

            } else {

                passwordInput.type = "password";

                togglePassword.textContent = "👁";

                togglePassword.setAttribute(
                    "aria-label",
                    "Mostrar contraseña"
                );
            }

        });
    }


    /* =========================
       MENSAJES
    ========================= */

    function showMessage(message) {

        loginMessage.textContent = message;

        loginMessage.className =
            "message show error";
    }


    function clearMessage() {

        loginMessage.textContent = "";

        loginMessage.className = "message";
    }


    /* =========================
       VALIDAR EMAIL
    ========================= */

    function validEmail(email) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            .test(email);
    }


    /* =========================
       LOGIN
    ========================= */

    loginForm.addEventListener("submit", (event) => {

        event.preventDefault();

        clearMessage();


        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;


        /* VALIDACIONES */

        if (!email) {

            showMessage(
                "Escribe tu correo electrónico."
            );

            emailInput.focus();

            return;
        }


        if (!validEmail(email)) {

            showMessage(
                "Escribe un correo electrónico válido."
            );

            emailInput.focus();

            return;
        }


        if (!password) {

            showMessage(
                "Escribe tu contraseña."
            );

            passwordInput.focus();

            return;
        }


        if (password.length < 6) {

            showMessage(
                "La contraseña debe tener al menos 6 caracteres."
            );

            passwordInput.focus();

            return;
        }


        /* =========================
           ESTADO DE CARGA
        ========================= */

        loginButton.disabled = true;

        loginButton.classList.add("loading");

        const loginLabel = loginButtonText.textContent;

        loginButtonText.textContent =
            "Iniciando sesión...";


        /* =========================
           RECORDAR EMAIL
        ========================= */

        if (rememberInput.checked) {

            localStorage.setItem(
                "coro_remember_email",
                email
            );

        } else {

            localStorage.removeItem(
                "coro_remember_email"
            );
        }


        /* =========================
           CREAR SESIÓN
        ========================= */

        if (window.CORO && CORO.backend && CORO.backend.enabled) {

            CORO.backend.signIn(email, password)
                .then(() => { window.location.href = "feed.html"; })
                .catch((error) => {

                    loginButton.disabled = false;

                    loginButton.classList.remove("loading");

                    loginButtonText.textContent = loginLabel;

                    showMessage(error.message);

                });

            return;
        }

        setTimeout(() => {

            /*
             * IMPORTANTE:
             * Aquí NO guardamos la contraseña.
             */

            sessionStorage.setItem(
                "coro_logged_in",
                "true"
            );

            sessionStorage.setItem(
                "coro_user_email",
                email
            );


            /* =========================
               IR AL FEED
            ========================= */

            window.location.href =
                "feed.html";

        }, 700);

    });


    /* =========================
       GOOGLE
    ========================= */

    if (googleButton) {

        googleButton.addEventListener("click", () => {

            showMessage(
                "El acceso con Google se conectará en una versión posterior."
            );

        });
    }


    /* =========================
       APPLE
    ========================= */

    if (appleButton) {

        appleButton.addEventListener("click", () => {

            showMessage(
                "El acceso con Apple se conectará en una versión posterior."
            );

        });
    }


    /* =========================
       CONTRASEÑA OLVIDADA
    ========================= */

    if (forgotPassword) {

        forgotPassword.addEventListener(
            "click",
            (event) => {

                event.preventDefault();

                CORO.sheet({
                    title: "Recuperar contraseña",
                    intro: "Escribe tu correo y te enviaremos un enlace para restablecerla.",
                    submit: "Enviar enlace",
                    fields: [
                        { name: "email", label: "Correo electrónico", type: "email", placeholder: "tu@correo.com" }
                    ],
                    onSubmit(values) {

                        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
                            showMessage("Escribe un correo válido.");
                            return false;
                        }

                        loginMessage.textContent =
                            "Si el correo existe, recibirás un enlace para restablecer tu contraseña.";
                        loginMessage.className = "message show success";
                    }
                });

            }
        );
    }

});