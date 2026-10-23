/* ==================================================
   CORO — GLOBAL COMMUNITY
   MAIN JAVASCRIPT
================================================== */


/* ==================================================
   DOM READY
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    initializeClickAnimations();

    initializeScrollAnimations();

    initializeGlobeInteraction();

    initializeLanguageInteraction();

    initializeSmoothNavigation();

});


/* ==================================================
   BUTTON CLICK ANIMATION
================================================== */

function initializeClickAnimations() {

    const buttons = document.querySelectorAll(
        ".primary-btn, .secondary-btn, .register-btn"
    );


    buttons.forEach((button) => {


        button.addEventListener("click", () => {


            button.classList.add("clicked");


            setTimeout(() => {

                button.classList.remove("clicked");

            }, 180);


        });


    });

}


/* ==================================================
   SCROLL REVEAL
================================================== */

function initializeScrollAnimations() {


    const elements = document.querySelectorAll(
        ".reveal-element"
    );


    if (!elements.length) {
        return;
    }


    const observer = new IntersectionObserver(

        (entries) => {


            entries.forEach((entry) => {


                if (entry.isIntersecting) {


                    entry.target.classList.add("show");


                    observer.unobserve(
                        entry.target
                    );


                }


            });


        },

        {
            threshold: 0.15
        }

    );


    elements.forEach((element) => {

        observer.observe(element);

    });

}


/* ==================================================
   GLOBE INTERACTION
================================================== */

function initializeGlobeInteraction() {


    const globe =
        document.querySelector(".globe");


    if (!globe) {
        return;
    }


    globe.addEventListener(
        "mousemove",
        (event) => {


            const rect =
                globe.getBoundingClientRect();


            const x =
                event.clientX - rect.left;


            const y =
                event.clientY - rect.top;


            const centerX =
                rect.width / 2;


            const centerY =
                rect.height / 2;


            const rotateX =
                ((y - centerY) / centerY) * -5;


            const rotateY =
                ((x - centerX) / centerX) * 5;


            globe.style.transform = `
                perspective(600px)
                rotateX(${rotateX}deg)
                rotateY(${rotateY}deg)
                scale(1.03)
            `;


        }
    );


    globe.addEventListener(
        "mouseleave",
        () => {


            globe.style.transform = `
                perspective(600px)
                rotateX(0deg)
                rotateY(0deg)
                scale(1)
            `;


        }
    );

}


/* ==================================================
   LANGUAGE BUTTON
================================================== */

function initializeLanguageInteraction() {


    const languageButton =
        document.querySelector(".language-btn");


    if (!languageButton) {
        return;
    }


    languageButton.addEventListener(
        "click",
        () => {


            languageButton.classList.toggle(
                "language-active"
            );




        }
    );

}


/* ==================================================
   SMOOTH NAVIGATION
================================================== */

function initializeSmoothNavigation() {


    const navigationLinks =
        document.querySelectorAll(
            'a[href^="#"]'
        );


    navigationLinks.forEach((link) => {


        link.addEventListener(
            "click",
            (event) => {


                const targetId =
                    link.getAttribute("href");


                if (
                    !targetId ||
                    targetId === "#"
                ) {

                    return;

                }


                const target =
                    document.querySelector(
                        targetId
                    );


                if (!target) {
                    return;
                }


                event.preventDefault();


                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });


            }
        );


    });

}


/* ==================================================
   CONSOLE
================================================== */

