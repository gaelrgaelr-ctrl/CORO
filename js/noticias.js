/* ==================================================
   CORO — NOTICIAS (impacto en la globalización)

   FUENTES
   - "demo"  : noticias de EJEMPLO escritas para el proyecto. Simulan
               la llegada de noticias nuevas cada cierto tiempo.
   - "gnews" : noticias reales desde la API de GNews (gnews.io).
               Configura CORO.config.news en js/shared.js.

   Las noticias reales no vienen clasificadas: el administrador
   marca su impacto (positivo / negativo / mixto) desde la tarjeta.
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!CORO.initShell()) {
        return;
    }

    const CFG = CORO.config.news;
    const OVERRIDES_KEY = "coro_news_impacto";

    const TOPICS = [
        "Economía", "Cultura", "Idiomas",
        "Tecnología", "Medio ambiente", "Sociedad"
    ];

    const IMPACT_LABEL = {
        positive: "Impacto mayormente positivo",
        negative: "Impacto mayormente negativo",
        mixed: "Impacto mixto",
        pending: "Sin clasificar"
    };


    /* ==================================================
       FUENTE 1: DEMOSTRACIÓN
       (Contenido de ejemplo, no son noticias reales.)
    ================================================== */

    const DEMO_NEWS = [
        {
            id: "demo-1",
            title: "Bloques comerciales firman un acuerdo para reducir aranceles",
            summary: "El pacto busca facilitar el intercambio de bienes entre las regiones firmantes durante los próximos años.",
            topic: "Economía",
            source: "Ejemplo · Agencia CORO",
            impact: "mixed",
            positives: [
                "Productos importados más baratos para los consumidores.",
                "Más oportunidades de exportación para pequeñas y medianas empresas."
            ],
            negatives: [
                "Mayor presión competitiva sobre productores locales.",
                "Posible pérdida de empleos en sectores poco competitivos."
            ]
        },
        {
            id: "demo-2",
            title: "Retrasos en una ruta marítima clave encarecen el transporte de mercancías",
            summary: "Navieras reportan demoras y recargos que se trasladan a los precios finales de varios productos.",
            topic: "Economía",
            source: "Ejemplo · Agencia CORO",
            impact: "negative",
            positives: [
                "Aumenta el interés por proveedores más cercanos.",
                "Se estimula la inversión en rutas alternativas."
            ],
            negatives: [
                "Suben los costos de envío para empresas y consumidores.",
                "Escasez temporal de algunos productos y alza de precios."
            ]
        },
        {
            id: "demo-3",
            title: "Herramientas de traducción amplían su soporte a lenguas indígenas",
            summary: "Nuevos modelos incorporan idiomas con pocos recursos digitales, con participación de hablantes en su desarrollo.",
            topic: "Idiomas",
            source: "Ejemplo · Agencia CORO",
            impact: "positive",
            positives: [
                "Más acceso a información en la lengua materna.",
                "Ayuda a visibilizar y documentar lenguas con pocos hablantes en línea."
            ],
            negatives: [
                "Riesgo de usar datos de las comunidades sin su consentimiento.",
                "Traducciones imprecisas pueden distorsionar significados culturales."
            ]
        },
        {
            id: "demo-4",
            title: "El trabajo remoto internacional abre empleos a talento de otros países",
            summary: "Cada vez más empresas contratan personal en el extranjero sin exigir que se mude.",
            topic: "Tecnología",
            source: "Ejemplo · Agencia CORO",
            impact: "mixed",
            positives: [
                "Acceso a empleos globales sin necesidad de migrar.",
                "Ingresos del exterior que circulan en las economías locales."
            ],
            negatives: [
                "Competencia que puede presionar los salarios a la baja.",
                "Dudas sobre protección laboral e impuestos entre países."
            ]
        },
        {
            id: "demo-5",
            title: "Países discuten metas conjuntas para reducir emisiones del transporte internacional",
            summary: "Las negociaciones buscan un marco común para aviación y transporte marítimo.",
            topic: "Medio ambiente",
            source: "Ejemplo · Agencia CORO",
            impact: "positive",
            positives: [
                "Coordinación global frente a un problema compartido.",
                "Incentivos para tecnologías de transporte más limpias."
            ],
            negatives: [
                "Mayores costos de adaptación para economías en desarrollo.",
                "Cumplimiento difícil de verificar entre países."
            ]
        },
        {
            id: "demo-6",
            title: "Series de producción local llegan a audiencias de todo el mundo",
            summary: "Las plataformas de streaming apuestan por contenido subtitulado y doblado de regiones poco representadas.",
            topic: "Cultura",
            source: "Ejemplo · Agencia CORO",
            impact: "mixed",
            positives: [
                "Mayor visibilidad para creadores de regiones poco representadas.",
                "Intercambio cultural y aprendizaje de idiomas."
            ],
            negatives: [
                "Pocas plataformas deciden qué contenido se ve.",
                "Riesgo de adaptar historias a gustos globales y perder matices locales."
            ]
        }
    ];

    /*
     * Simulación: al cargar se muestran las primeras 4; las demás
     * "llegan" una a una cada CFG.refreshSeconds segundos.
     */
    const demoProvider = {

        name: "demo",
        cursor: 0,

        async initial() {
            const now = Date.now();
            const first = DEMO_NEWS.slice(0, 4).map((item, index) => ({
                ...item,
                demo: true,
                publishedAt: new Date(now - (index + 1) * 17 * 60000).toISOString()
            }));
            this.cursor = 4;
            return first;
        },

        async poll() {
            if (this.cursor >= DEMO_NEWS.length) { return []; }
            const item = DEMO_NEWS[this.cursor++];
            return [{ ...item, demo: true, publishedAt: new Date().toISOString() }];
        }
    };


    /* ==================================================
       FUENTE 2: GNEWS (noticias reales)
       Verifica los términos de uso y límites del plan de GNews.
       Una clave en el navegador queda visible: para publicar el
       sitio, haz la consulta desde un servidor propio.
    ================================================== */

    const gnewsProvider = {

        name: "gnews",
        seen: new Set(),

        async fetchArticles() {

            const url =
                "https://gnews.io/api/v4/search" +
                `?q=${encodeURIComponent(CFG.query)}` +
                `&lang=${encodeURIComponent(CFG.lang)}&max=10` +
                `&apikey=${encodeURIComponent(CFG.gnewsApiKey)}`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            return (data.articles || []).map((article) => ({
                id: "gn-" + btoa(unescape(encodeURIComponent(article.url))).slice(-24),
                title: article.title,
                summary: article.description || "",
                topic: "Economía",
                source: article.source?.name || "GNews",
                url: article.url,
                impact: "pending",
                positives: [],
                negatives: [],
                publishedAt: article.publishedAt
            }));
        },

        async initial() {
            const list = await this.fetchArticles();
            list.forEach((item) => this.seen.add(item.id));
            return list;
        },

        async poll() {
            const list = await this.fetchArticles();
            const fresh = list.filter((item) => !this.seen.has(item.id));
            fresh.forEach((item) => this.seen.add(item.id));
            return fresh;
        }
    };

    /* ==================================================
       FUENTE 3: RSS (noticias reales, SIN clave)
       Lee los RSS públicos de medios mediante rss2json.com
       (gratis, sin registro). Si falla, se usa la demo.
    ================================================== */

    const RSS_FEEDS = [
        "https://news.google.com/rss/search?q=globalizaci%C3%B3n+OR+comercio+internacional&hl=es-419&gl=MX&ceid=MX:es-419",
        "https://news.google.com/rss/search?q=cultura+OR+idiomas+OR+tecnolog%C3%ADa+mundo&hl=es-419&gl=MX&ceid=MX:es-419",
        "https://feeds.bbci.co.uk/mundo/rss.xml"
    ];

    const TOPIC_WORDS = {
        "Economía": ["econom", "comerci", "arancel", "inflaci", "mercado", "empresa", "bolsa", "dólar", "banco", "export", "import", "precio"],
        "Tecnología": ["tecnolog", "inteligencia artificial", " ia ", "digital", "internet", "software", "chip", "robot", "redes sociales"],
        "Medio ambiente": ["clima", "ambient", "carbono", "energía", "contamin", "calor", "sequía", "emisiones"],
        "Idiomas": ["idioma", "lengua", "lingü", "traduc"],
        "Cultura": ["cultur", "cine", "música", "arte", "festival", "patrimonio", "turismo", "libro"]
    };

    function guessTopic(text) {
        const t = " " + text.toLowerCase() + " ";
        for (const [topic, words] of Object.entries(TOPIC_WORDS)) {
            if (words.some((w) => t.includes(w))) {
                return topic;
            }
        }
        return "Sociedad";
    }

    function cleanHtml(html) {
        const div = document.createElement("div");
        div.innerHTML = html || "";
        return (div.textContent || "").replace(/\s+/g, " ").trim();
    }

    const rssProvider = {

        name: "rss",
        seen: new Set(),

        async fetchArticles() {

            const results = await Promise.allSettled(RSS_FEEDS.map(async (feed) => {
                const url = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(feed);
                const response = await fetch(url);
                if (!response.ok) { throw new Error("HTTP " + response.status); }
                const data = await response.json();
                if (data.status !== "ok") { throw new Error("rss"); }
                return (data.items || []).map((item) => {
                    let title = cleanHtml(item.title);
                    let source = cleanHtml(data.feed?.title || "").replace(/ - Google News$/i, "");
                    const m = title.match(/^(.*) - ([^-]{2,40})$/);
                    if (m) { title = m[1]; source = m[2]; }
                    const summary = cleanHtml(item.description).slice(0, 220);
                    return {
                        id: "rss-" + btoa(unescape(encodeURIComponent(item.link))).slice(-24),
                        title,
                        summary: summary === title ? "" : summary,
                        topic: guessTopic(title + " " + summary),
                        source: source || "Noticias",
                        url: item.link,
                        impact: "pending",
                        positives: [],
                        negatives: [],
                        publishedAt: item.pubDate
                    };
                });
            }));

            const all = results.filter((r) => r.status === "fulfilled").flatMap((r) => r.value);

            if (!all.length) {
                throw new Error("sin noticias");
            }

            const unique = new Map();
            all.forEach((a) => unique.set(a.id, a));

            return [...unique.values()]
                .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
                .slice(0, 30);
        },

        async initial() {
            const list = await this.fetchArticles();
            list.forEach((item) => this.seen.add(item.id));
            return list;
        },

        async poll() {
            const list = await this.fetchArticles();
            const fresh = list.filter((item) => !this.seen.has(item.id));
            fresh.forEach((item) => this.seen.add(item.id));
            return fresh;
        }
    };

    const useGnews = CFG.provider === "gnews" && !!CFG.gnewsApiKey;
    let provider = useGnews ? gnewsProvider : (CFG.provider === "rss" ? rssProvider : demoProvider);


    /* ==================================================
       ESTADO Y ELEMENTOS
    ================================================== */

    const listBox = document.getElementById("newsList");
    const emptyState = document.getElementById("newsEmpty");
    const impactChips = document.getElementById("impactChips");
    const topicSelect = document.getElementById("topicSelect");
    const liveBar = document.getElementById("liveBar");
    const liveLabel = document.getElementById("liveLabel");
    const updatedAt = document.getElementById("updatedAt");
    const pauseButton = document.getElementById("pauseButton");
    const demoBanner = document.getElementById("demoBanner");
    const balanceBar = document.getElementById("balanceBar");
    const balanceLegend = document.getElementById("balanceLegend");

    const admin = CORO.isAdmin();

    let news = [];
    let freshIds = new Set();
    let impactFilter = "all";
    let topicFilter = "all";
    let paused = false;
    let lastUpdate = Date.now();
    let timer = null;


    function overrides() {
        const data = CORO.readJSON(OVERRIDES_KEY, {});
        return data && typeof data === "object" ? data : {};
    }

    function effectiveImpact(item) {
        return overrides()[item.id] || item.impact;
    }


    /* ==================================================
       RENDER
    ================================================== */

    function makeList(items) {
        const ul = document.createElement("ul");
        items.forEach((text) => {
            const li = document.createElement("li");
            li.textContent = text;
            ul.appendChild(li);
        });
        return ul;
    }

    function makeColumn(className, title, items) {
        const col = document.createElement("div");
        col.className = `rep-col ${className}`;
        const h = document.createElement("h4");
        h.textContent = title;
        col.append(h, makeList(items));
        return col;
    }

    function buildCard(item) {

        const impact = effectiveImpact(item);

        const card = document.createElement("article");
        card.className = `news-card impact-${impact}` + (freshIds.has(item.id) ? " is-new" : "");

        // Línea superior
        const top = document.createElement("div");
        top.className = "news-top";

        const badge = document.createElement("span");
        badge.className = "impact-badge";
        badge.textContent = IMPACT_LABEL[impact] || IMPACT_LABEL.pending;

        const topic = document.createElement("span");
        topic.className = "tag";
        topic.textContent = item.topic.toUpperCase();

        const when = document.createElement("time");
        when.dataset.ts = item.publishedAt;
        when.textContent = CORO.timeAgo(item.publishedAt);

        const source = document.createElement("span");
        source.textContent = `· ${item.source}`;

        top.append(badge, topic, when, source);

        if (item.demo) {
            const example = document.createElement("span");
            example.className = "example-tag";
            example.textContent = "EJEMPLO";
            top.appendChild(example);
        }

        const title = document.createElement("h3");
        title.textContent = item.title;

        const summary = document.createElement("p");
        summary.className = "summary";
        summary.textContent = item.summary;

        card.append(top, title, summary);

        // Repercusiones
        const reps = document.createElement("div");
        reps.className = "repercussions";

        if (item.positives.length || item.negatives.length) {
            reps.append(
                makeColumn("rep-pos", "👍 REPERCUSIONES POSITIVAS", item.positives),
                makeColumn("rep-neg", "👎 REPERCUSIONES NEGATIVAS", item.negatives)
            );
        } else {
            const pending = document.createElement("div");
            pending.className = "rep-col rep-pending";
            pending.textContent =
                "El equipo de CORO aún no ha analizado cómo esta noticia afecta a la globalización.";
            reps.appendChild(pending);
        }

        card.appendChild(reps);

        // Acciones
        const actions = document.createElement("div");
        actions.className = "news-actions";

        const share = document.createElement("button");
        share.type = "button";
        share.className = "btn";
        share.textContent = "↗ Compartir";
        share.addEventListener("click", () => {
            CORO.share({
                title: item.title,
                text: item.summary,
                url: item.url || `${location.href.split("#")[0]}#${item.id}`
            });
        });
        actions.appendChild(share);

        if (item.url) {
            const link = document.createElement("a");
            link.href = item.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Leer la noticia completa →";
            actions.appendChild(link);
        }

        // Clasificación (solo administrador)
        if (admin && !item.demo) {

            const select = document.createElement("select");
            select.className = "select-input";
            select.setAttribute("aria-label", "Clasificar impacto");

            [["pending", "Sin clasificar"], ["positive", "Positivo"],
             ["negative", "Negativo"], ["mixed", "Mixto"]].forEach(([value, label]) => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = label;
                option.selected = value === impact;
                select.appendChild(option);
            });

            select.addEventListener("change", () => {
                const map = overrides();
                map[item.id] = select.value;
                CORO.writeJSON(OVERRIDES_KEY, map);
                render();
            });

            actions.appendChild(select);
        }

        card.appendChild(actions);

        return card;
    }

    function visibleNews() {
        return news.filter((item) =>
            (impactFilter === "all" || effectiveImpact(item) === impactFilter) &&
            (topicFilter === "all" || item.topic === topicFilter)
        );
    }

    function renderBalance(items) {

        const count = { positive: 0, mixed: 0, negative: 0 };

        items.forEach((item) => {
            const impact = effectiveImpact(item);
            if (impact in count) { count[impact] += 1; }
        });

        const total = count.positive + count.mixed + count.negative;

        balanceBar.innerHTML = "";

        ["positive", "mixed", "negative"].forEach((key) => {
            const part = document.createElement("span");
            part.className = `b-${key}`;
            part.style.width = total ? `${(count[key] / total) * 100}%` : "0";
            balanceBar.appendChild(part);
        });

        balanceBar.setAttribute(
            "aria-label",
            `Positivas ${count.positive}, mixtas ${count.mixed}, negativas ${count.negative}`
        );

        balanceLegend.innerHTML = "";

        [["positive", "#2fa36b", "Positivas"],
         ["mixed", "#e3a748", "Mixtas"],
         ["negative", "#d64545", "Negativas"]].forEach(([key, color, label]) => {
            const span = document.createElement("span");
            const dot = document.createElement("i");
            dot.style.background = color;
            span.append(dot, `${label}: ${count[key]}`);
            balanceLegend.appendChild(span);
        });
    }

    function render() {

        const items = visibleNews();

        listBox.innerHTML = "";
        emptyState.hidden = items.length > 0;

        items.forEach((item) => listBox.appendChild(buildCard(item)));

        renderBalance(items);
    }


    /* ==================================================
       FILTROS
    ================================================== */

    const IMPACT_FILTERS = [
        ["all", "Todas"], ["positive", "Positivas"],
        ["negative", "Negativas"], ["mixed", "Mixtas"]
    ];

    function renderImpactChips() {

        impactChips.innerHTML = "";

        IMPACT_FILTERS.forEach(([value, label]) => {

            const button = document.createElement("button");
            button.type = "button";
            button.className = "chip" + (value === impactFilter ? " active" : "");
            button.textContent = label;
            button.setAttribute("aria-pressed", String(value === impactFilter));

            button.addEventListener("click", () => {
                impactFilter = value;
                renderImpactChips();
                render();
            });

            impactChips.appendChild(button);
        });
    }

    TOPICS.forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        topicSelect.appendChild(option);
    });

    topicSelect.addEventListener("change", () => {
        topicFilter = topicSelect.value;
        render();
    });


    /* ==================================================
       "EN VIVO"
    ================================================== */

    function refreshClock() {

        const seconds = Math.floor((Date.now() - lastUpdate) / 1000);

        updatedAt.textContent =
            seconds < 5 ? "Actualizado ahora"
            : seconds < 60 ? `Actualizado hace ${seconds} s`
            : `Actualizado hace ${Math.floor(seconds / 60)} min`;

        document.querySelectorAll("time[data-ts]").forEach((node) => {
            node.textContent = CORO.timeAgo(node.dataset.ts);
        });
    }

    async function poll() {

        if (paused) {
            return;
        }

        try {
            const fresh = await provider.poll();

            lastUpdate = Date.now();

            if (fresh.length) {
                fresh.forEach((item) => freshIds.add(item.id));
                news = [...fresh, ...news];
                render();

                CORO.toast(
                    "Nueva noticia",
                    fresh[0].title
                );

                setTimeout(() => {
                    fresh.forEach((item) => freshIds.delete(item.id));
                    render();
                }, 6000);
            }

        } catch (error) {
            CORO.toast(
                "No se pudo actualizar",
                "Se reintentará en unos segundos."
            );
        }
    }

    function setPaused(value) {
        paused = value;
        liveBar.classList.toggle("paused", paused);
        liveLabel.textContent = paused ? "EN PAUSA" : "EN VIVO";
        pauseButton.textContent = paused ? "▶ Reanudar" : "⏸ Pausar";
        pauseButton.setAttribute("aria-pressed", String(paused));
    }

    pauseButton.addEventListener("click", () => setPaused(!paused));


    /* ==================================================
       INICIO
    ================================================== */

    async function start() {

        demoBanner.hidden = provider.name !== "demo";

        if (provider.name === "rss") {
            CFG.refreshSeconds = Math.max(300, CFG.refreshSeconds);
        }

        if (CFG.provider === "gnews" && !CFG.gnewsApiKey) {
            demoBanner.hidden = false;
        }

        try {
            news = await provider.initial();
        } catch (error) {
            if (provider.name === "rss") {
                provider = demoProvider;
                demoBanner.hidden = false;
                CORO.toast(
                    "Sin conexión a las noticias reales",
                    "Mostrando noticias de ejemplo."
                );
                try { news = await provider.initial(); } catch (e) { news = []; }
            } else {
                news = [];
                CORO.toast(
                    "No se pudieron cargar las noticias",
                    "Revisa la clave de la API o tu conexión."
                );
            }
        }

        lastUpdate = Date.now();

        renderImpactChips();
        render();
        refreshClock();

        setInterval(refreshClock, 1000);

        timer = setInterval(
            poll,
            Math.max(15, CFG.refreshSeconds) * 1000
        );
    }

    start();
});
