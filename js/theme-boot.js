/* Aplica el tema guardado antes de pintar la página (evita parpadeo). */
(function () {
    try {
        var theme = localStorage.getItem("coro_theme");
        var dark = theme === "dark" ||
            (theme === "auto" && window.matchMedia &&
             window.matchMedia("(prefers-color-scheme: dark)").matches);
        document.documentElement.dataset.theme = dark ? "dark" : "light";
    } catch (error) { /* sin almacenamiento: tema claro */ }
})();
