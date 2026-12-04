/* CORO — Ahorro de datos: las fotos esperan a que las toques, los videos no se precargan y se apagan los efectos pesados. */
(function () {
    "use strict";
    var root = document.documentElement; root.setAttribute("data-saver", "");
    var PIX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
    function guardImg(img) {
        if (img.dataset.saved || !img.closest(".post-images,.post-card .post-content,.article-body,.news-card")) { return; }
        var src = img.getAttribute("src"); if (!src || src === PIX || /^data:/.test(src)) { return; }
        img.dataset.saved = "1"; img.dataset.src = src; img.src = PIX; img.loading = "lazy";
        var b = document.createElement("button"); b.type = "button"; b.className = "saver-btn"; b.textContent = "📷 Tocar para ver la foto (usa datos)";
        b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); img.src = img.dataset.src; b.remove(); });
        img.insertAdjacentElement("afterend", b);
    }
    function guardVideo(v) { v.preload = "none"; v.removeAttribute("autoplay"); }
    function scan(n) {
        if (!n || n.nodeType !== 1) { return; }
        if (n.tagName === "IMG") { guardImg(n); } else if (n.tagName === "VIDEO") { guardVideo(n); }
        n.querySelectorAll && n.querySelectorAll("img,video").forEach(function (x) { x.tagName === "IMG" ? guardImg(x) : guardVideo(x); });
    }
    scan(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(scan); }); }).observe(document.body, { childList: true, subtree: true });
})();
