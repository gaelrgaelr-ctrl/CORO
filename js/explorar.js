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

    const searchInput =
        document.getElementById("exploreSearch");

    const searchButton =
        document.getElementById("searchExploreButton");

    const cards =
        Array.from(
            document.querySelectorAll(".discover-card")
        );

    const categories =
        document.querySelectorAll(".category-card");

    const resultTitle =
        document.getElementById("resultTitle");

    const resultCount =
        document.getElementById("resultCount");

    const emptyState =
        document.getElementById("emptyState");

    const resetExplore =
        document.getElementById("resetExplore");

    const languageButtons =
        document.querySelectorAll(
            ".language-list button"
        );

    const logoutButton =
        document.getElementById("logoutButton");

    const languageButton =
        document.getElementById("languageButton");

    const mobileMenu =
        document.getElementById("mobileMenu");

    const sidebar =
        document.getElementById("sidebar");

    const toast =
        document.getElementById("toast");

    const toastTitle =
        document.getElementById("toastTitle");

    const toastMessage =
        document.getElementById("toastMessage");


    /* =====================================
       STATE
    ====================================== */

    let selectedCategory = "Todas";

    let toastTimer;


    /* =====================================
       TOAST
    ====================================== */

    function showToast(title, message) {

        toastTitle.textContent = title;

        toastMessage.textContent = message;

        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {

            toast.classList.remove("show");

        }, 3000);

    }


    /* =====================================
       FILTER
    ====================================== */

    function performSearch() {

        const search =
            searchInput.value
                .trim()
                .toLowerCase();

        let visible = 0;


        cards.forEach(card => {

            const category =
                card.dataset.category || "";

            const searchable =
                card.dataset.search || "";

            const cardText =
                card.textContent.toLowerCase();


            const categoryMatches =
                selectedCategory === "Todas" ||
                category === selectedCategory;


            const searchMatches =
                !search ||
                searchable
                    .toLowerCase()
                    .includes(search) ||
                cardText.includes(search);


            const shouldShow =
                categoryMatches &&
                searchMatches;


            if (shouldShow) {

                card.style.display = "";

                visible++;

            } else {

                card.style.display = "none";

            }

        });


        resultCount.textContent =
            visible === 1
                ? "1 resultado"
                : `${visible} resultados`;


        if (visible === 0) {

            emptyState.classList.add(
                "visible"
            );

        } else {

            emptyState.classList.remove(
                "visible"
            );

        }


        if (search) {

            resultTitle.textContent =
                `Resultados para "${searchInput.value}"`;

        } else if (
            selectedCategory !== "Todas"
        ) {

            resultTitle.textContent =
                selectedCategory;

        } else {

            resultTitle.textContent =
                "Tendencias en CORO";

        }

    }


    /* =====================================
       SEARCH
    ====================================== */

    searchInput.addEventListener(
        "input",
        performSearch
    );


    searchButton.addEventListener(
        "click",
        () => {

            performSearch();

            document
                .querySelector(".discover-section")
                .scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

        }
    );


    searchInput.addEventListener(
        "keydown",
        event => {

            if (event.key === "Enter") {

                event.preventDefault();

                performSearch();

            }

        }
    );


    /* =====================================
       CATEGORIES
    ====================================== */

    categories.forEach(category => {

        category.addEventListener(
            "click",
            () => {

                categories.forEach(item => {

                    item.classList.remove(
                        "selected"
                    );

                });


                const value =
                    category.dataset.category;


                selectedCategory =
                    value;


                category.classList.add(
                    "selected"
                );


                performSearch();


                document
                    .querySelector(".discover-section")
                    .scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

            }
        );

    });


    /* =====================================
       RESET
    ====================================== */

    resetExplore.addEventListener(
        "click",
        () => {

            selectedCategory = "Todas";

            searchInput.value = "";

            categories.forEach(item => {

                item.classList.remove(
                    "selected"
                );

            });

            performSearch();

        }
    );


    /* =====================================
       LANGUAGE BUTTONS
    ====================================== */

    languageButtons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const language =
                    button.dataset.language;


                showToast(
                    "Idioma seleccionado",
                    `Explorando contenido en ${language}.`
                );

            }
        );

    });


    /* =====================================
       RESULT ACTIONS
    ====================================== */

    document
        .querySelectorAll(".discover-action")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const action =
                        button.dataset.action;


                    if (action === "community") {

                        window.location.href =
                            "comunidades.html";

                        return;

                    }


                    if (action === "person") {

                        const card = button.closest(".discover-card") || button;

                        const personName =
                            (card.querySelector("h3, h4, strong") || card).textContent.trim();

                        CORO.sheet({
                            title: personName,
                            intro: "Perfil público en CORO",
                            submit: "Seguir",
                            cancel: "Cerrar",
                            fields: [],
                            build(box) {
                                const info = document.createElement("p");
                                info.className = "coro-sheet-intro";
                                info.textContent = (card.querySelector("p") || card).textContent.trim();
                                box.appendChild(info);
                            },
                            onSubmit() {
                                showToast("Siguiendo", "Ahora sigues a " + personName + ".");
                            }
                        });

                        return;

                    }


                    if (action === "topic") {

                        showToast(
                            "Tema",
                            "Mostrando publicaciones relacionadas."
                        );

                    }

                }
            );

        });


    /* LANGUAGE CENTER: lo gestiona CORO.i18n (js/i18n.js) */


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
       INITIAL
    ====================================== */

    performSearch();

});