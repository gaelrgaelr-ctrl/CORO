/* CORO — globo giratorio de la portada (canvas, sin librerías) */
(function () {
    "use strict";
    var W0 = window.CORO_WORLD, host = document.querySelector(".globe");
    if (!host || !W0) { return; }
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var rad = Math.PI / 180, land = [];
    W0.rows.forEach(function (row, i) {
        var lat = (89 - i * W0.step) * rad;
        for (var j = 0; j < row.length; j++) {
            if (row.charCodeAt(j) === 49) { land.push([Math.sin(lat), Math.cos(lat), (-179 + j * W0.step) * rad]); }
        }
    });

    host.classList.add("is-canvas");
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);
    var ctx = canvas.getContext("2d"), S = 360, dpr = 1, R = 150, hue = 217, lon = -90, tilt = 0.38, dragging = false, lastX = 0, vel = 0;

    function readHue() {
        var h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--c-h"));
        hue = isNaN(h) ? 217 : h;
    }
    function resize() {
        var r = host.getBoundingClientRect();
        S = Math.max(200, r.width || 360);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = canvas.height = Math.round(S * dpr);
        canvas.style.width = canvas.style.height = S + "px";
        R = S * 0.4;
    }

    function draw() {
        var c = S / 2, ct = Math.cos(tilt), st = Math.sin(tilt), sz = Math.max(2, R / 80), b, k;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, S, S);
        var glow = ctx.createRadialGradient(c, c, R * .9, c, c, R * 1.3);
        glow.addColorStop(0, "hsla(" + hue + ",90%,70%,.40)"); glow.addColorStop(1, "hsla(" + hue + ",90%,70%,0)");
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(c, c, R * 1.3, 0, 7); ctx.fill();
        var sea = ctx.createRadialGradient(c - R * .35, c - R * .4, R * .1, c, c, R);
        sea.addColorStop(0, "hsl(" + hue + ",70%,46%)"); sea.addColorStop(1, "hsl(" + hue + ",75%,16%)");
        ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fill();
        for (b = 0; b < 3; b++) {
            ctx.fillStyle = "hsla(" + hue + "," + (80 + b * 6) + "%," + (68 + b * 9) + "%," + (0.6 + b * .2) + ")";
            ctx.beginPath();
            for (k = 0; k < land.length; k++) {
                var p = land[k], d = p[2] - lon * rad, cd = Math.cos(d), z = st * p[0] + ct * p[1] * cd;
                if (z <= 0) { continue; }
                if ((z < .33 ? 0 : z < .66 ? 1 : 2) !== b) { continue; }
                ctx.rect(c + R * p[1] * Math.sin(d) - sz / 2, c - R * (ct * p[0] - st * p[1] * cd) - sz / 2, sz, sz);
            }
            ctx.fill();
        }
        var sh = ctx.createRadialGradient(c - R * .3, c - R * .35, R * .3, c, c, R);
        sh.addColorStop(0, "rgba(255,255,255,.14)"); sh.addColorStop(.7, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,10,.55)");
        ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fill();
    }

    var last = 0;
    function frame(t) {
        var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
        if (!dragging) { vel += (7 - vel) * Math.min(1, dt * 2); lon += vel * dt; }
        draw();
        requestAnimationFrame(frame);
    }

    host.addEventListener("pointerdown", function (e) { dragging = true; lastX = e.clientX; host.setPointerCapture(e.pointerId); });
    host.addEventListener("pointermove", function (e) { if (dragging) { var dx = e.clientX - lastX; lastX = e.clientX; lon -= dx * 0.4; vel = -dx * 4; } });
    ["pointerup", "pointercancel"].forEach(function (n) { host.addEventListener(n, function () { dragging = false; }); });
    window.addEventListener("resize", resize);
    document.addEventListener("coro:culturechange", readHue);
    readHue(); resize();
    if (reduce) { draw(); } else { requestAnimationFrame(frame); }
})();
