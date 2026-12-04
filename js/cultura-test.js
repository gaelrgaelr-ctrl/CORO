/* CORO — Test de cultura corporativa (Clan, Adhocracia, Mercado, Jerarquía). Todo se calcula en tu navegador; no se guarda nada. */
(function () {
    "use strict";
    const box = document.getElementById("cultTestBody");
    if (!box) { return; }
    const T = { clan: "Clan", adho: "Adhocracia", merc: "Mercado", jera: "Jerarquía" };
    const INFO = {
        clan: "Tu equipo se parece a una familia: se cuidan, se apoyan y se importa la lealtad. Cuidado: puede costar decir las cosas difíciles.",
        adho: "Tu equipo prueba cosas nuevas y le gusta innovar. Cuidado: puede faltar orden y descanso.",
        merc: "Tu equipo se enfoca en resultados y metas. Cuidado: la competencia excesiva puede cansar a las personas.",
        jera: "Tu equipo valora las reglas, los procesos y los niveles claros. Cuidado: puede ser lento para cambiar."
    };
    const Q = [
        ["¿Cómo es el ambiente?", ["Como una familia", "clan"], ["Lleno de ideas nuevas", "adho"], ["Se habla de metas y resultados", "merc"], ["Ordenado, con reglas claras", "jera"]],
        ["¿Quién lidera mejor?", ["Quien cuida y escucha", "clan"], ["Quien se atreve a innovar", "adho"], ["Quien exige resultados", "merc"], ["Quien organiza y coordina", "jera"]],
        ["¿Qué mantiene unido al grupo?", ["La confianza y la lealtad", "clan"], ["Las ganas de crear algo nuevo", "adho"], ["Ganar y cumplir objetivos", "merc"], ["Las reglas y los procedimientos", "jera"]],
        ["¿Qué se considera éxito?", ["Que todos estén bien y unidos", "clan"], ["Ser pioneros", "adho"], ["Superar a los demás", "merc"], ["Que todo funcione sin fallas", "jera"]]
    ];
    let i = 0; const score = { clan: 0, adho: 0, merc: 0, jera: 0 };
    function show() {
        if (i >= Q.length) {
            const rank = Object.keys(score).sort((a, b) => score[b] - score[a]), top = rank[0];
            box.innerHTML = '<div class="cx-ok" role="status"><b>Predomina: ' + T[top] + '</b><br>' + INFO[top] + '</div><p>Resultados: ' + rank.map((k) => T[k] + " " + score[k]).join(" · ") + '</p><button type="button" class="btn-ghost" id="cultAgain">Repetir el test</button>';
            document.getElementById("cultAgain").addEventListener("click", () => { i = 0; Object.keys(score).forEach((k) => { score[k] = 0; }); show(); });
            return;
        }
        const q = Q[i];
        box.innerHTML = '<fieldset class="cult-q"><legend><b>Pregunta ' + (i + 1) + " de " + Q.length + ":</b> " + q[0] + '</legend>' +
            q.slice(1).map((o, n) => '<button type="button" class="cult-opt" data-k="' + o[1] + '">' + o[0] + "</button>").join("") + "</fieldset>";
        box.querySelectorAll(".cult-opt").forEach((b) => b.addEventListener("click", () => { score[b.dataset.k]++; i++; show(); }));
        const lg = box.querySelector("legend"); lg.setAttribute("tabindex", "-1");
    }
    show();
})();
