/* ==================================================
   CORO — PALETAS CULTURALES

   Cada idioma y cada país tiene una paleta inspirada en colores
   de su cultura (textiles, cerámica, arte, naturaleza, tradiciones),
   no en su bandera. Al cambiar de idioma o de ubicación (país del
   perfil) se recolorean los elementos principales de la página.

   Los colores de las hojas de estilo son variables --c-*;
   aquí se calculan a partir de dos colores base: principal y acento.
================================================== */

(function (global) {
    "use strict";

    /* id: [nombre, principal, acento, tono del fondo oscuro, significado] */
    const PALETTES = {
        core:   ["CORO global", "#1769e0", "#e0455b", "#1769e0", "El azul original de CORO: conexión y confianza."],
        mx:     ["Rosa mexicano", "#d81b7b", "#f59e0b", "#7a1250", "El rosa mexicano de los textiles y la artesanía, con el naranja del cempasúchil del Día de Muertos."],
        es:     ["Albero y flamenco", "#c0392b", "#e0a82e", "#5a1a14", "Rojo flamenco y el ocre dorado del albero andaluz."],
        rio:    ["Cielo del Plata", "#2f86d0", "#f2b632", "#0d3358", "El celeste del cielo rioplatense y el dorado del sol de las pampas."],
        cafe:   ["Café y esmeralda", "#7b4b2a", "#2fa05f", "#3a2312", "El café de la zona cafetera y el verde esmeralda de sus montañas."],
        andes:  ["Textil andino", "#b3263f", "#e5a823", "#2a1240", "Magenta y dorado de los tejidos andinos, sobre un fondo de lana oscura."],
        caribe: ["Caribe", "#14807a", "#f26b5b", "#0a3a3a", "Verde palma y turquesa del mar, con coral."],
        br:     ["Amazonia", "#1b9e5a", "#f5b700", "#0a3a22", "El verde de la selva amazónica y el amarillo del sol tropical."],
        pt:     ["Azulejo", "#1f5aa8", "#e2a72e", "#0c2750", "El azul y blanco de los azulejos portugueses con detalles dorados."],
        fr:     ["Lavanda de Provenza", "#7a58ad", "#e3b94f", "#2a1b45", "La lavanda de la Provenza y el dorado del champán."],
        de:     ["Selva Negra", "#1f6b4a", "#e0a100", "#0b2c20", "El verde profundo del bosque y el ámbar de la cerveza y la artesanía."],
        it:     ["Terracota toscana", "#b7472a", "#6b8e23", "#4a1d12", "La terracota de Toscana y el verde del olivo."],
        gb:     ["Verde inglés", "#0b5d3b", "#c8202f", "#05281a", "Verde de los campos y rojo de los buzones británicos."],
        ie:     ["Esmeralda irlandesa", "#1f8a4c", "#f2a33a", "#0a3a20", "Los verdes de la isla esmeralda y el oro de la tradición celta."],
        us:     ["Denim y atardecer", "#2f5fa7", "#e2682f", "#112849", "Azul denim y el naranja de los atardeceres de la Ruta 66."],
        maple:  ["Arce y bosque", "#b5261e", "#2f7a4d", "#4a0f0b", "El rojo del follaje de otoño y el verde del bosque boreal."],
        nordic: ["Aurora nórdica", "#2f6f8f", "#33c48a", "#0f2b3a", "El azul gris de los fiordos y el verde de la aurora boreal."],
        sv:     ["Rojo Falu", "#a8332a", "#f2c230", "#3f1411", "El rojo Falu de las casas suecas, con el amarillo del Midsommar."],
        nl:     ["Naranja y Delft", "#e0600f", "#1f4e9c", "#3a1c05", "El naranja de la casa real y el azul de la cerámica de Delft."],
        amber:  ["Ámbar del Báltico", "#c4801a", "#3b6a8c", "#3e2608", "El ámbar del Báltico y el azul de la cerámica popular de Europa central."],
        ru:     ["Jojloma", "#b5121b", "#e3b04b", "#2a0a0c", "Rojo, oro y negro de la laca tradicional rusa Jojloma."],
        aegean: ["Egeo", "#1b73c4", "#d9a521", "#0c2f52", "El azul y blanco de las islas del Egeo y el oro del sol."],
        tr:     ["Turquesa de Iznik", "#0f8f9c", "#e04a3b", "#06383e", "El turquesa y el rojo de la cerámica de Iznik."],
        ar:     ["Esmeralda y oro", "#0b7a5c", "#c9a227", "#043a2c", "El verde esmeralda del arte islámico con caligrafía dorada."],
        ma:     ["Azul Majorelle", "#2f4ebf", "#e0a100", "#101d57", "El azul Majorelle de los jardines de Marrakech y el azafrán."],
        in:     ["Azafrán", "#d96a12", "#0a7e8c", "#4a2108", "El azafrán (kesari) de los festivales y el azul pavo real."],
        cn:     ["Rojo y oro", "#c8161d", "#d9a441", "#4a0a0d", "El rojo de la fortuna y el oro imperial, usados en festivales y celebraciones."],
        jade:   ["Jade", "#2e7d6b", "#d4a537", "#0e2f28", "El jade, piedra de la pureza, con acentos dorados."],
        jp:     ["Bermellón y sumi", "#d2452a", "#f2a0b3", "#3a1410", "El bermellón de los torii, el negro de la tinta sumi y el rosa del sakura."],
        ko:     ["Celadón", "#3e9c8b", "#e4572e", "#0d2f2a", "El verde celadón de la cerámica Goryeo y el coral del hanbok."],
        vn:     ["Hué imperial", "#b8860b", "#d6457e", "#3d2c05", "El amarillo imperial de Hué y el rosa del loto."],
        id:     ["Batik sogan", "#8a5a2b", "#2b4c7e", "#35200c", "El marrón sogan del batik de Java con índigo."],
        sea:    ["Trópico", "#0e8f7a", "#e07b00", "#073a31", "Verde tropical y naranja de las orquídeas y los templos del sudeste asiático."],
        sw:     ["Shuka maasái", "#c23b22", "#2a7fba", "#3d1a10", "El rojo de las mantas shuka maasái y el azul de sus collares de cuentas."],
        wax:    ["Wax africano", "#d9531e", "#0f9d8a", "#401a09", "Naranja y turquesa de las telas wax estampadas de África occidental."],
        outback:["Outback", "#b5502a", "#5e8c61", "#431d0f", "El ocre rojo del desierto australiano y el verde del eucalipto."],
        aotearoa:["Pounamu", "#2f7f68", "#c9a24a", "#0e3128", "El verde pounamu (jade maorí) y el dorado de la fibra de lino."],
        pacifico:["Pacífico", "#0e7490", "#e0457b", "#06323f", "El azul de la laguna y la flor de hibisco."],
        uk:     ["Vyshyvanka", "#a6243a", "#e0b13d", "#2a0a10", "El rojo de los bordados vyshyvanka y el dorado del trigo."],
        he:     ["Piedra de Jerusalén", "#9c7a3c", "#3b6ea5", "#33290f", "El tono dorado de la piedra de Jerusalén y el azul del mar Mediterráneo."],
        fa:     ["Isfahán", "#1e6e8e", "#e0a526", "#0a2a3a", "El azul de los azulejos de Isfahán con detalles de azafrán."],
        th:     ["Templos dorados", "#9c5a12", "#b0399a", "#3a2308", "El dorado de los templos y el violeta de las orquídeas."],
        bn:     ["Terracota de Bengala", "#a8481f", "#1f7a4d", "#3a1a0a", "La terracota de los templos de Bengala y el verde del delta."],
        ur:     ["Arte de camiones", "#c4204f", "#0fa3a3", "#3a0a1e", "Los colores vivos del arte de los camiones y la cerámica del sur de Asia."],
        ca:     ["Trencadís", "#d1572b", "#12908a", "#3a1608", "Los mosaicos de trencadís del modernismo catalán."],
        ro:     ["Azul Voroneț", "#2b7cb3", "#c8352e", "#0c2e45", "El azul de los monasterios pintados de Bucovina y el rojo de los bordados."],
        cs:     ["Granate bohemio", "#9a1f3c", "#d4a63a", "#3a0a18", "El granate de Bohemia y el brillo del cristal."],
        ms:     ["Songket", "#7a2e7a", "#d4a63a", "#2a0f2a", "El violeta real y el hilo dorado de los tejidos songket."],
        nah:    ["Cempasúchil y obsidiana", "#d9731a", "#2c9f9f", "#1a1410", "El naranja del cempasúchil, el turquesa de las joyas y el negro de la obsidiana."],
        yua:    ["Azul maya", "#2a9cb0", "#d9531e", "#0a2f3a", "El famoso azul maya de los murales y el rojo de la cochinilla."],
        qu:     ["Tejido de Chinchero", "#a8284a", "#1f9a8a", "#2a0f1a", "Los rojos y turquesas de los tejidos andinos tradicionales."],
        ay:     ["Altiplano", "#c2412d", "#3b7cc4", "#2d1410", "El rojo de la tierra del altiplano y el azul del lago Titicaca."],
        gn:     ["Yerba mate y ñandutí", "#4a7a2c", "#d94f3a", "#102a0c", "El verde de la yerba mate y los colores del encaje ñandutí."],
        mi:     ["Whero y pounamu", "#a63a24", "#2f7f68", "#2a0f0a", "El rojo ocre (kōkōwai) de la talla maorí y el verde del pounamu."],
        haw:    ["Lehua y mar", "#c4281f", "#0e8aa6", "#3a0f0c", "El rojo de la flor de lehua y el azul del Pacífico."],
        nv:     ["Arenisca y turquesa", "#b8512a", "#29a8a0", "#3a1a0f", "El rojo de las mesas de arenisca y el turquesa de la joyería navajo."],
        se:     ["Gákti sámi", "#b22a2a", "#2f6fb5", "#1a1a38", "El rojo y el azul del gákti, el traje tradicional sámi, bajo la noche ártica."],
        iu:     ["Hielo ártico", "#2b6f94", "#e6a54a", "#0b2536", "El azul del hielo y el naranja del sol de medianoche."],
        arn:    ["Textil mapuche", "#a8202a", "#1f4f9c", "#2a0f10", "El rojo, el azul y el negro de los tejidos mapuche."],
        /* ---- idiomas añadidos ---- */
        p_af: ["Protea del Cabo", "#b83a52", "#e8a317", "#3a1018", "La flor protea de Sudáfrica y el dorado del veld."],
        p_sq: ["Águila y granate", "#a31d24", "#d4a63a", "#2a0a0c", "El rojo de los bordados albaneses con detalles dorados."],
        p_hy: ["Albaricoque armenio", "#c2411f", "#6b2a8c", "#2a1010", "El naranja del albaricoque y el granate de la granada, frutas de Armenia."],
        p_az: ["Alfombra de Ganja", "#1b7a9a", "#d9531e", "#0a2f3e", "El azul del Caspio y el rojo de las alfombras azerbaiyanas."],
        p_eu: ["Monte vasco", "#b3262a", "#2d8a4e", "#2a0d0e", "El rojo de la tradición vasca y el verde de sus montes."],
        p_be: ["Rushnyk", "#b5121b", "#c9a24a", "#2a0a0c", "El rojo de los bordados rushnyk y el lino dorado."],
        p_bs: ["Verde Neretva", "#2f8a6b", "#d9531e", "#0c3a2c", "El verde esmeralda del río Neretva y el cobre de la artesanía bosnia."],
        p_bg: ["Rosa de Kazanlak", "#b5305a", "#e0a526", "#3a0a1e", "La rosa búlgara de Kazanlak y el dorado del girasol."],
        p_hr: ["Adriático", "#1d7fb0", "#e0553a", "#0a3250", "El azul del Adriático y el coral rojo de Dalmacia."],
        p_da: ["Hygge", "#b8453a", "#e0b05a", "#35150f", "El ladrillo rojo de Copenhague y la luz cálida del hygge."],
        p_et: ["Lino báltico", "#2f6c9c", "#d98a2a", "#102a42", "El azul del mar Báltico y los textiles de lino estonios."],
        p_fi: ["Mil lagos", "#2a6aa8", "#e0405a", "#0f2a48", "El azul de los mil lagos y el rojo de las amapolas Unikko."],
        p_gl: ["Rías gallegas", "#2a7a82", "#d98a2a", "#0c3238", "El verde mar de las rías y el ámbar de los hórreos."],
        p_ka: ["Vino qvevri", "#8a1f3a", "#d4a63a", "#2a0a14", "El granate del vino en vasijas qvevri y el dorado de sus iglesias."],
        p_gu: ["Bandhani", "#d4351c", "#f0b21a", "#3a0f08", "El rojo y el amarillo de los tejidos bandhani de Guyarat."],
        p_is: ["Hielo y lava", "#2f6f8f", "#d9531e", "#0f2430", "El azul glaciar y el naranja de la lava islandesa."],
        p_kk: ["Cielo de la estepa", "#1a8fb0", "#d9a421", "#0a3042", "El cielo azul de la estepa y el oro del águila real."],
        p_lv: ["Banda de Lielvārde", "#9a1f2c", "#c9a24a", "#2a0a10", "El granate de las bandas tradicionales letonas y el ámbar."],
        p_lt: ["Ámbar lituano", "#2f7a46", "#e0a21a", "#0e2e1a", "El verde de los bosques y el ámbar del Báltico."],
        p_mk: ["Lago de Ohrid", "#2a78a8", "#e0a526", "#0e2f48", "El azul del lago de Ohrid y el oro de los iconos."],
        p_ml: ["Remansos de Kerala", "#1f8a4c", "#e8b020", "#0a3a20", "El verde de los remansos de Kerala y el oro de la kasavu."],
        p_mr: ["Paithani", "#6a2a8c", "#e0a21a", "#24103a", "El violeta y el oro de los saris Paithani."],
        p_mt: ["Piedra y luzzu", "#d98a1f", "#1f78b4", "#3a2208", "La piedra dorada de La Valeta y el azul de las barcas luzzu."],
        p_mn: ["Cielo azul eterno", "#1c75b5", "#d9531e", "#0a2f50", "El cielo azul de Mongolia y el naranja de los deel."],
        p_ne: ["Rododendro", "#c4204f", "#2a7ab0", "#3a0a18", "El rojo del rododendro y el azul del Himalaya."],
        p_no: ["Rosemaling", "#a8322a", "#2a6f9c", "#2a1410", "El rojo, el azul y el ocre de la pintura rosemaling."],
        p_pa: ["Phulkari", "#e0561a", "#b0239a", "#401408", "Los colores vivos de los bordados phulkari del Punyab."],
        p_sr: ["Kilim de Pirot", "#9a2a2a", "#2a7a6a", "#2a1010", "El rojo y el verde de los kilims de Pirot."],
        p_si: ["Té de Ceilán", "#1f7a6a", "#d9a21a", "#0a3a32", "El verde del té de Ceilán y el dorado de los templos."],
        p_sk: ["Čičmany", "#b83a2a", "#3a6fa8", "#2a1210", "El rojo y el azul de la decoración popular de Čičmany."],
        p_sl: ["Lago Bled", "#2a8a7a", "#d94a3a", "#0c3a34", "El verde esmeralda del lago Bled y el rojo de las flores de balcón."],
        p_ta: ["Seda de Kanchipuram", "#8a1f6a", "#e0a21a", "#2e0a24", "El magenta y el oro de la seda de Kanchipuram."],
        p_te: ["Pochampally", "#c43a1a", "#1f7a8c", "#3a1008", "El rojo y el turquesa de los ikat de Pochampally."],
        p_uz: ["Suzani", "#c4283a", "#1f8a8a", "#2a0a14", "El rojo y el turquesa de los bordados suzani de Samarcanda."],
        p_cy: ["Dragón galés", "#2a7a3a", "#c8202f", "#0e2e14", "El verde de los valles de Gales y el dragón rojo."],
        p_zu: ["Abalorios zulúes", "#2a6fb8", "#e04a1a", "#0e2748", "Los colores del trabajo de cuentas zulú."],
        p_xh: ["Ocre xhosa", "#c46a2a", "#2a7a6a", "#3a1c0a", "El ocre y el turquesa de los trajes tradicionales xhosa."],
        p_yo: ["Aso Oke", "#2a3f9a", "#e0a21a", "#10184a", "El índigo y el oro de las telas Aso Oke."],
        p_ig: ["Arte uli", "#b8321a", "#1a7a5a", "#3a1008", "El rojo y el verde del arte uli igbo."],
        p_ha: ["Cuero del Sahel", "#a8602a", "#1f6fb0", "#3a200c", "El cuero y el índigo de Kano."],
        p_am: ["Tilet etíope", "#c4881a", "#1f7a4a", "#3a240a", "El dorado del café etíope y el verde de las tierras altas."],
        p_so: ["Cielo del Cuerno", "#2a7ab8", "#d9a21a", "#0a2a48", "El azul del océano Índico y el dorado del incienso."],
        p_my: ["Pagodas doradas", "#b8222f", "#e0a21a", "#3a0a10", "El rubí y el oro de las pagodas de Birmania."],
        p_km: ["Angkor", "#a8602a", "#2a7a8a", "#3a200c", "La piedra arenisca de Angkor y el verde de los arrozales."],
        p_lo: ["Seda lao", "#8a2a7a", "#e0a21a", "#2a0e28", "El violeta y el oro de la seda lao."],
        p_ps: ["Granada afgana", "#a8222f", "#2a7a5a", "#2a0c10", "El granate de las granadas y el verde de los valles afganos."],
        p_ku: ["Fuego de Newroz", "#d9531a", "#1f8a4a", "#401808", "El naranja de las hogueras de Newroz y el verde de las montañas."],
        p_eo: ["Verde esperanza", "#1f8a4a", "#e0a21a", "#0a3a20", "El verde de la esperanza y el dorado de la fraternidad."],
        p_gd: ["Tartán de las Highlands", "#7a1f3a", "#2a6a4a", "#2a0a14", "El granate y el verde de los tartanes escoceses."],
        p_br: ["Ermine bretón", "#2a5aa0", "#c8a24a", "#0e2448", "El azul del Atlántico y el dorado de los trajes bretones."],
        p_lb: ["Valles de Luxemburgo", "#2a7ab0", "#c8a24a", "#0e2f4a", "El azul de los valles y el dorado de los castillos."],
        p_fy: ["Pompeblêden", "#2a5aa0", "#d94a3a", "#0e2448", "El azul y el rojo de las pompeblêden frisias."],
        p_oc: ["Cruz occitana", "#c4a21a", "#c4282f", "#3a2c08", "El amarillo y el rojo de la cruz occitana."],
        p_quc: ["Huipil maya", "#c4282f", "#2a9a8a", "#2a0a0e", "El rojo y el turquesa de los huipiles k'iche'."],
        p_kek: ["Quetzal y selva", "#2a8a5a", "#c4282f", "#0a3a24", "El verde del quetzal y la selva de Alta Verapaz."],
        p_zap: ["Grana cochinilla", "#a8222f", "#2a8a9a", "#2a0a10", "El rojo de la grana cochinilla de los tapetes zapotecos."],
        p_mix: ["Púrpura mixteco", "#7a2a8a", "#d9a21a", "#24103a", "El púrpura de caracol y el oro de la tradición mixteca."],
        p_oto: ["Bordado tenango", "#2a8a9a", "#d9531e", "#0a3a42", "Los azules y naranjas de los bordados otomíes."],
        p_tzo: ["Altos de Chiapas", "#c4282f", "#2a6fb8", "#2a0a0e", "El rojo y el azul de los trajes de los Altos de Chiapas."],
        p_guc: ["Mochila wayuu", "#d9531a", "#2a8a9a", "#401808", "El naranja y el turquesa de las mochilas wayuu."],
        p_cr: ["Pradera cree", "#c4281f", "#2a7ab8", "#2a0e0a", "El rojo de la tierra y el azul del cielo de las praderas."],
        p_oj: ["Bosque anishinaabe", "#b8321a", "#2a7a4a", "#2a140a", "El rojo de los arces y el verde del bosque de los Grandes Lagos."],
        p_lkt: ["Cuentas lakota", "#c4281f", "#2a7ab8", "#2a0e0a", "Los rojos y azules de los bordados de cuentas lakota."],
        p_kl: ["Hielo de Groenlandia", "#2a6aa8", "#e0553a", "#0e2a48", "El azul del hielo y el rojo de las casas de Nuuk."],
        p_rap: ["Moái y océano", "#2a7a8a", "#c4501a", "#0c323a", "El turquesa del Pacífico y el rojo de la roca volcánica de los moái."],
        p_sm: ["Tatau samoano", "#c4282f", "#2a6fb8", "#2a0a0e", "El rojo y el azul de la tradición del tatau."],
        p_to: ["Tapa tongano", "#8a3a2a", "#d9a21a", "#2e140e", "El marrón y el dorado de la tela tapa tongana."],
        p_fj: ["Masi fiyiano", "#2a1a1a", "#c4501a", "#140a0a", "El negro y el óxido de las telas masi."],
        p_ty: ["Tiaré de Tahití", "#2a8a7a", "#e8a8b0", "#0c3a34", "El verde laguna y el blanco rosado de la flor de tiaré."],
        p_tzm: ["Azul amazigh", "#2a5aa0", "#d9a21a", "#0e2448", "El azul y el amarillo de las joyas y alfombras amazigh."],
        p_ain: ["Bordado ainu", "#2a3a6a", "#c4281f", "#10162e", "El índigo y el rojo de los bordados ainu."],
        p_ak: ["Kente akan", "#c58a12", "#1f7a3a", "#2a1c04", "El oro y el verde de las telas kente ashanti."],
        p_an: ["Pirineo aragonés", "#b3262e", "#e0a82e", "#2c0a0c", "El rojo y el oro de la bandera de Aragón."],
        p_as: ["Seda muga", "#c9921a", "#9a2a2a", "#2a1c04", "El dorado de la seda muga y el rojo del gamosa de Assam."],
        p_ba: ["Cielo baskir", "#2a8ab0", "#4a9a3a", "#0c2e3e", "El azul, verde y blanco de Baskortostán."],
        p_bm: ["Bògòlanfini", "#8a5a2a", "#d9a21a", "#2a1608", "El barro ocre y negro de las telas bògòlanfini de Malí."],
        p_bo: ["Banderas de oración", "#c4281f", "#2a6ab0", "#2e0a08", "Los cinco colores de las banderas de oración tibetanas."],
        p_ce: ["Cumbres chechenas", "#2a7a4a", "#b3262e", "#0c2e1a", "El verde y el rojo de las montañas del Cáucaso."],
        p_ceb: ["Mar de Cebú", "#1a7ab0", "#e0b02a", "#0a2e44", "El azul del mar de las Visayas y el sol dorado."],
        p_ckb: ["Sol kurdo", "#c4281f", "#e0b02a", "#2e0a08", "El rojo, amarillo y verde del sol kurdo de Newroz."],
        p_co: ["Isla de Córcega", "#2a2a2a", "#c9a02a", "#101010", "La cabeza de moro negra y el blanco corso."],
        p_cv: ["Bordado chuvasio", "#b3262e", "#2a6a4a", "#2c0a0c", "El rojo vivo de los bordados tradicionales chuvasios."],
        p_dv: ["Atolón de Maldivas", "#1a8a8a", "#c4281f", "#0a3030", "El turquesa del atolón y el rojo de la bandera maldiva."],
        p_dz: ["Dragón del trueno", "#d9621a", "#c9a02a", "#331606", "El naranja y el amarillo de las túnicas de Bután."],
        p_ee: ["Kente ewé", "#c4281f", "#2a7a3a", "#2e0a08", "El rojo y el verde de los kente del pueblo ewé."],
        p_fo: ["Islas Feroe", "#2a5aa0", "#c4281f", "#0e2448", "El azul, rojo y blanco de la cruz nórdica de las Feroe."],
        p_ht: ["Azul haitiano", "#1a3a8a", "#c4281f", "#0a1a40", "El azul y el rojo de Haití y sus colores del arte naïf."],
        p_jv: ["Batik javanés", "#7a4a2a", "#d9a21a", "#241408", "El marrón y el dorado de los batik de Java."],
        p_kn: ["Cúrcuma y kumkum", "#c9921a", "#b3262e", "#2a1c04", "El amarillo cúrcuma y el rojo kumkum de Karnataka."],
        p_ks: ["Azafrán de Cachemira", "#7a3a8a", "#d9a21a", "#240e2a", "El violeta del azafrán y los lagos de Cachemira."],
        p_ky: ["Yurta kirguís", "#c4281f", "#e0b02a", "#2e0a08", "El rojo y el sol amarillo de la yurta kirguís."],
        p_la: ["Púrpura imperial", "#7a1a4a", "#c9a02a", "#2a0618", "El púrpura y el oro de Roma."],
        p_lg: ["Corona de Buganda", "#c9a02a", "#2a2a2a", "#2a1c04", "El amarillo, negro y rojo de la grulla coronada de Uganda."],
        p_ln: ["Río Congo", "#1a7ab0", "#e0b02a", "#0a2e44", "El azul del río Congo y el amarillo de su bandera."],
        p_mg: ["Baobab de Madagascar", "#2a8a4a", "#d9621a", "#0c3018", "El verde y el naranja de los baobabs y la vainilla."],
        p_nn: ["Fiordo noruego", "#2a6a9a", "#c4281f", "#0c2a40", "El azul de los fiordos y el rojo de las casas de madera."],
        p_ny: ["Lago Malaui", "#1a7a9a", "#2a8a3a", "#0a2e3a", "El azul del lago Malaui y el verde de sus colinas."],
        p_om: ["Gada oromo", "#2a8a3a", "#c4281f", "#0c3014", "El verde, rojo y negro de la cultura oromo."],
        p_or: ["Pattachitra", "#c4501a", "#2a5aa0", "#2e1206", "El naranja y el azul de las pinturas pattachitra de Odisha."],
        p_os: ["Alanos del Cáucaso", "#c4281f", "#e0b02a", "#2e0a08", "El rojo y el amarillo de Osetia."],
        p_rm: ["Alpes grisones", "#2a7a4a", "#b3262e", "#0c2e1a", "El verde alpino y el rojo suizo de los Grisones."],
        p_rw: ["Mil colinas", "#2a7ab0", "#e0b02a", "#0c2e44", "El azul, amarillo y verde de Ruanda, país de las mil colinas."],
        p_sa: ["Azafrán sánscrito", "#d9621a", "#c9921a", "#331606", "El azafrán de los textos y templos védicos."],
        p_sc: ["Cuatro moros", "#b3262e", "#2a2a2a", "#2c0a0c", "El rojo y el negro de los Cuatro Moros de Cerdeña."],
        p_sd: ["Ajrak de Sindh", "#1a3a8a", "#b3262e", "#0a1a40", "El índigo y el rojo de las telas ajrak de Sindh."],
        p_sn: ["Piedra de Zimbabue", "#2a8a3a", "#d9a21a", "#0c3014", "El verde y el dorado de Gran Zimbabue."],
        p_st: ["Manta basotho", "#2a5aa0", "#d9a21a", "#0e2448", "El azul y el amarillo de la manta y el sombrero basotho."],
        p_su: ["Terrazas sundanesas", "#2a8a5a", "#e0b02a", "#0c3020", "El verde de los arrozales de Java Occidental."],
        p_tg: ["Pamir", "#2a8a4a", "#c4281f", "#0c3018", "El verde, rojo y blanco de Tayikistán y el Pamir."],
        p_ti: ["Mar Rojo", "#2a8ab0", "#c4281f", "#0c2e3e", "El azul del mar Rojo y el rojo de Eritrea."],
        p_tk: ["Alfombra turcomana", "#9a2a2a", "#2a5a3a", "#2c0c0c", "El rojo y el verde de las alfombras turcomanas."],
        p_tn: ["Delta del Okavango", "#2a8ab0", "#2a2a2a", "#0c2e3e", "El azul claro y el negro de Botsuana."],
        p_tt: ["Tulipán tártaro", "#2a8a4a", "#c4281f", "#0c3018", "El verde y el rojo del tulipán de Tatarstán."],
        p_ug: ["Atlas uigur", "#2a7a9a", "#c4281f", "#0c2e3a", "El azul y el rojo de la seda atlas de Hotan."],
        p_wo: ["Teranga", "#2a8a3a", "#e0b02a", "#0c3014", "El verde, amarillo y rojo del Senegal."],
        p_yi: ["Teatro yidis", "#2a3a6a", "#c9a02a", "#10162e", "El azul medianoche y el dorado de los libros yidis."],
        p_hmn: ["Bordado hmong", "#c4281f", "#2a3a8a", "#2e0a08", "El rojo y el azul índigo del paj ntaub hmong."],
        p_sah: ["Hielo de Yakutia", "#2a6ab0", "#e0e0e0", "#0c2444", "El azul del hielo y el blanco de Sajá."],
        p_mam: ["Huipil mam", "#b3262e", "#2a8a5a", "#2c0a0c", "El rojo y verde de los huipiles de Huehuetenango."],
        p_hch: ["Chaquira huichol", "#c4281f", "#2a8ab0", "#2e0a08", "Los colores vivos de las chaquiras y estambres wixárika."],
        p_tar: ["Barrancas rarámuri", "#c9501a", "#2a7a5a", "#2e1206", "El naranja y el verde de las faldas y las Barrancas del Cobre."],
        p_mic: ["Estrella mi'kmaq", "#2a4a8a", "#e0e0e0", "#0c1a3a", "El azul y el blanco de la estrella de ocho puntas mi'kmaq."],
        p_moh: ["Wampum mohawk", "#5a3a8a", "#e0e0e0", "#1c1030", "El violeta y el blanco de los cinturones wampum."],
        p_gil: ["Atolón de Kiribati", "#1a8ab0", "#e0b02a", "#0a3040", "El azul del Pacífico y el sol de Kiribati."],
        p_mh: ["Olas marshallesas", "#1a5aa0", "#d9621a", "#0a2444", "El azul y el naranja de la bandera de las Islas Marshall."],
        p_shp: ["Kené shipibo", "#2a2a2a", "#e0e0e0", "#101010", "El negro y el blanco de los diseños geométricos kené."],
        p_pjt: ["Uluru", "#c4501a", "#d9a21a", "#2e1206", "El ocre rojo de Uluru y la tierra del desierto central."],
        p_kab: ["Cerámica cabileña", "#d9a21a", "#2a5aa0", "#2a1c04", "El amarillo, azul y rojo de la cerámica de Cabilia."],
        p_tzh: ["Brocado tseltal", "#b3262e", "#2a5aa0", "#2c0a0c", "El rojo y azul de los brocados de Chiapas."],
        p_tot: ["Vainilla totonaca", "#2a8a4a", "#e0e0d0", "#0c3018", "El verde de la selva y el blanco de la vainilla de Papantla."],
        p_maa: ["Sierra mazateca", "#2a8a6a", "#d9a21a", "#0c3024", "El verde de la sierra y el amarillo de los hongos sagrados."],
        p_maz: ["Mazahua colorida", "#c4281f", "#2a8ab0", "#2e0a08", "El rojo y turquesa de los vestidos mazahua."],
        p_hus: ["Huasteca", "#2a8a4a", "#c9501a", "#0c3018", "El verde y el naranja de la Huasteca potosina."],
        p_ctu: ["Palenque ch'ol", "#2a7a5a", "#c9921a", "#0c2e22", "El verde de la selva y el dorado de Palenque."],
        p_tsz: ["Michoacán p'urhépecha", "#2a6ab0", "#d9621a", "#0c2444", "El azul del lago de Pátzcuaro y el naranja de las pirekuas."],
        p_mir: ["Cempoaltépetl", "#2a7a8a", "#b3262e", "#0c2e34", "El verde azulado de la sierra mixe y el rojo bordado."],
        p_tcf: ["Montaña de Guerrero", "#c9501a", "#2a7a8a", "#2e1206", "El naranja y turquesa de la Montaña de Guerrero."],
        p_mfy: ["Danza del venado", "#8a5a2a", "#2a8a4a", "#2a1608", "El café y verde de la danza del venado yoreme."],
        p_yaq: ["Pascola yaqui", "#b3262e", "#2a2a2a", "#2c0a0c", "El rojo y negro de los pascolas yaquis."],
        p_trc: ["Huipil triqui", "#c4281f", "#e0b02a", "#2e0a08", "El rojo intenso y amarillo del huipil triqui."],
        p_cso: ["Selva chinanteca", "#2a8a3a", "#b3262e", "#0c3014", "El verde húmedo de Oaxaca y el rojo de los bordados."],
        p_zoc: ["Zoque", "#c9501a", "#2a7a8a", "#2e1206", "El naranja y turquesa de los zoques de Chiapas."],
        p_chf: ["Tabasco chontal", "#2a8a5a", "#c9921a", "#0c3020", "El verde de los pantanos y el dorado del cacao."],
        p_poi: ["Sierra de Santa Marta", "#2a7a4a", "#d9621a", "#0c2e1a", "El verde y naranja de la sierra veracruzana."],
        p_amu: ["Telar amuzgo", "#b0267a", "#2a8ab0", "#2c0a20", "El rosa y azul de los textiles de telar de cintura."],
        p_crn: ["Nayar", "#d9a21a", "#2a5aa0", "#2a1c04", "El amarillo y azul de los coras de Nayarit."],
        p_stp: ["Tepehuano", "#8a5a2a", "#c4501a", "#2a1608", "El ocre y terracota de la sierra de Durango."],
        p_pbs: ["Pame", "#c9921a", "#2a7a5a", "#2a1c04", "El amarillo y verde del semidesierto potosino."],
        p_sei: ["Mar de Cortés", "#1a7ab0", "#c4281f", "#0a2e44", "El azul del mar de Cortés y el rojo de los collares comcaac."],
        p_klb: ["Baja California", "#c9921a", "#2a6ab0", "#2a1c04", "El dorado del desierto y el azul del Pacífico."],
        p_ppi: ["Paipai", "#a0522a", "#2a8a6a", "#2a1408", "La arcilla y el verde del valle de Santa Catarina."],
        p_dih: ["Valle de Guadalupe", "#7a3a8a", "#c9a02a", "#240e2a", "El violeta de la uva y el dorado del valle de Guadalupe."],
        p_coc: ["Río Colorado", "#2a8ab0", "#c9921a", "#0c2e3e", "El azul del río Colorado y el dorado del desierto."],
        p_lac: ["Selva lacandona", "#1a6a3a", "#c4501a", "#0a2412", "El verde profundo de la selva y el rojo de los dioses."],
        p_pls: ["Popoloca", "#c9501a", "#d9a21a", "#2e1206", "El naranja y dorado de la mixteca poblana."],
        p_mat: ["Valle de Toluca", "#2a8a4a", "#c4281f", "#0c3018", "El verde del valle de Toluca y el rojo del bordado."],
        p_ctp: ["Costa chatina", "#2a8ab0", "#c9501a", "#0c2e3e", "El azul del Pacífico y el naranja de la costa oaxaqueña."],
        p_cuc: ["Cañada cuicateca", "#b0267a", "#2a8a4a", "#2c0a20", "El rosa y verde de los bordados de la Cañada."],
        p_huv: ["Lagunas del Istmo", "#1a8aa0", "#e0b02a", "#0a3038", "El turquesa de las lagunas del Istmo y el dorado del sol."],
        p_toj: ["Tojolabal", "#2a5aa0", "#c4281f", "#0e2448", "El azul y rojo de las comunidades tojolabales."],
        p_kjb: ["Q'anjob'al", "#c4281f", "#2a8a5a", "#2e0a08", "El rojo y verde de los güipiles de Huehuetenango."],
        p_jac: ["Popti'", "#2a7a9a", "#d9621a", "#0c2e3a", "El azul y naranja de la sierra de los Cuchumatanes."],
        p_ocu: ["Ocuilan", "#2a7a4a", "#c9921a", "#0c2e1a", "El verde y dorado de los bosques de Ocuilan."],
        p_pia: ["Pima", "#a0522a", "#2a6a8a", "#2a1408", "El café de la barranca y el azul del cielo serrano."],
        p_var: ["Guarijío", "#c9501a", "#2a8a5a", "#2e1206", "El naranja de la barranca y el verde de la sierra."],
        p_kic: ["Kikapú", "#b3262e", "#e0e0d0", "#2c0a0c", "El rojo y blanco de los kikapú de Coahuila."],
        p_tee: ["Sierra tepehua", "#2d7a55", "#d9482b", "#0e2e22", "El verde de la sierra veracruzana e hidalguense y el rojo de los bordados."],
        p_pei: ["Semidesierto jonaz", "#a8541d", "#3f8a8a", "#2e1608", "El ocre del semidesierto de Guanajuato y el turquesa de su cielo."],
        p_mhc: ["Sierra mocho'", "#2b7a3d", "#d7a21e", "#0d2e17", "El verde de la Sierra Madre de Chiapas y el dorado del maíz."],
        p_clo: ["Sierra chontal", "#9c3d27", "#2f8f6b", "#2e120b", "El rojo de la tierra oaxaqueña y el verde de la sierra."],
        p_coz: ["Mixteca chocholteca", "#b0561e", "#4a7fb5", "#2e1608", "El ocre de la Mixteca y el azul de su cielo claro."],
        p_ixc: ["Mixteca baja", "#a63f2a", "#d9a82e", "#2c120c", "El rojo de la grana cochinilla y el amarillo del maíz."],
        p_ood: ["Desierto de Sonora", "#a8461f", "#2e8a6e", "#2e1409", "El naranja del desierto de Sonora y el verde del saguaro."],
        p_cak: ["Huipil kaqchikel", "#a62d5a", "#d9a82e", "#34102a", "El magenta y el dorado de los huipiles de Chimaltenango."],
        p_cac: ["Cuchumatanes", "#2f6a8f", "#d9602b", "#102a3e", "El azul de las montañas de los Cuchumatanes y el naranja de sus tejidos."],
        p_ixl: ["Huipil ixil", "#8a2a3c", "#d9ad2e", "#2c0e14", "El rojo y el dorado de los huipiles del triángulo ixil."],
        p_cab: ["Caribe garífuna", "#0f7a7a", "#d9a82e", "#083636", "El turquesa del mar Caribe y el amarillo del sol y la arena."],
        p_miq: ["Costa miskita", "#1f6a8f", "#2e9e5a", "#0c2a3d", "El azul de la costa del Caribe y el verde de La Mosquitia."],
        p_gym: ["Naguas ngäbe", "#c04a2e", "#2a8a5a", "#34120a", "Los colores vivos de las naguas ngäbe y el verde de la cordillera."],
        p_cuk: ["Mola guna", "#b3262e", "#d9ad2a", "#340c0e", "El rojo y el amarillo de las molas de Guna Yala."],
        p_emp: ["Selva emberá", "#2b7a4a", "#d9502b", "#0d2c1a", "El verde del Chocó y el rojo del achiote."],
        p_qvi: ["Poncho kichwa", "#1f4f9c", "#d9482b", "#0e2347", "El azul de los ponchos de Otavalo y el rojo de sus tejidos."],
        p_jiv: ["Selva shuar", "#2a7a3a", "#c8321f", "#0e2b16", "El verde de la Amazonía y el rojo de las plumas y el achiote."],
        p_tca: ["Río Amazonas", "#1f7a5a", "#d9a21e", "#0b2e22", "El verde del Amazonas y el amarillo de los frutos tropicales."],
        p_tob: ["Chaco qom", "#a8461f", "#2f7a6a", "#2e1409", "El ocre del Gran Chaco y el verde de sus montes."],
        p_mzh: ["Monte wichí", "#8f5a1f", "#2e7a5a", "#2c1c08", "El marrón de la tierra del Chaco y el verde del monte."],
        p_ppl: ["Volcanes pipiles", "#a8461f", "#2f8a8a", "#2e1409", "El ocre del cacao y el turquesa de los lagos de El Salvador."],
        p_mop: ["Selva mopán", "#2b7a3d", "#d9a21e", "#0d2e17", "El verde de la selva de Belice y el dorado del copal."],
        "p_ab": ["Costa abjasia", "#2f6f4f", "#c8321f", "#0f2e22", "El verde de la costa del mar Negro y el rojo de la tradición abjasia."],
        "p_ace": ["Aceh", "#9c2f2f", "#d9a82e", "#2e0e0e", "El rojo y el dorado de los bordados de Aceh."],
        "p_ach": ["Sabana acholi", "#8f4f1f", "#2e8a5a", "#2c1808", "El ocre de la sabana del norte de Uganda y el verde del Nilo."],
        "p_alz": ["Lago Alberto", "#1f6f7a", "#d9a82e", "#0a2e34", "El azul del lago Alberto y el dorado del sol."],
        "p_awa": ["Awadh", "#b0561e", "#2f6f9c", "#2e1608", "El azafrán de Awadh y el azul de la tradición de Lucknow."],
        "p_ban": ["Arrozales de Bali", "#1f7a5a", "#d9a82e", "#0b2e22", "El verde de los arrozales de Bali y el oro de sus templos."],
        "p_btx": ["Ulos karo", "#a02424", "#e8e0d0", "#2a0a0a", "El rojo, blanco y negro de los tejidos ulos."],
        "p_bts": ["Ulos simalungun", "#8a2424", "#d9a82e", "#2a0a0a", "El rojo y el dorado de los tejidos ulos."],
        "p_bbc": ["Lago Toba", "#1f5f8f", "#c8321f", "#0c2a42", "El azul del lago Toba y el rojo de los ulos."],
        "p_bem": ["Sabana bemba", "#2f7a3a", "#d9a82e", "#0e2e14", "El verde de Zambia y el dorado de la sabana."],
        "p_bew": ["Betawi", "#b0321f", "#2f7a6a", "#2e0f0a", "El rojo de la ondel-ondel y el verde de la antigua Batavia."],
        "p_bho": ["Bhojpuri", "#b0561e", "#2f7a3a", "#2e1608", "El azafrán de las cosechas y el verde del Ganges."],
        "p_bik": ["Volcán Mayón", "#a8461f", "#2f7a5a", "#2e1409", "El naranja del volcán Mayón y el verde de los cocotales."],
        "p_bua": ["Baikal", "#1f5f9c", "#d9a82e", "#0c2547", "El azul del lago Baikal y el dorado de las estepas."],
        "p_yue": ["Cantón", "#b01f2f", "#d9a82e", "#2e0a10", "El rojo y el dorado de las celebraciones de Cantón."],
        "p_zh_TW": ["Taiwán", "#1f4f9c", "#d9321f", "#0e2347", "El azul del estrecho y el rojo de los faroles de Taipéi."],
        "p_crh": ["Crimea", "#1f6f9c", "#d9a82e", "#0b2a42", "El azul del mar Negro y el dorado de los ornamentos tártaros de Crimea."],
        "p_din": ["Nilo dinka", "#8f4f1f", "#d9a82e", "#2c1808", "El ocre del Nilo Blanco y el dorado del ganado."],
        "p_doi": ["Jammu", "#a8461f", "#2f6f9c", "#2e1409", "El naranja de Jammu y el azul del río Tawi."],
        "p_dov": ["Zambeze", "#2f7a4a", "#d9a82e", "#0e2e1a", "El verde del valle del Zambeze y el dorado del sol."],
        "p_ff": ["Sahel fulani", "#a02a2a", "#d9a82e", "#2a0c0c", "El rojo y el dorado de los tejidos fulani y de la sabana del Sahel."],
        "p_gaa": ["Accra", "#1f7a4a", "#d9a82e", "#0b2e1a", "El verde y dorado de Accra y de las telas kente."],
        "p_cnh": ["Colinas chin", "#a8321f", "#2f7a3a", "#2e0e0a", "El rojo de los tejidos chin y el verde de sus colinas."],
        "p_hil": ["Iloílo", "#1f6f9c", "#d9a82e", "#0b2a42", "El azul del estrecho de Guimaras y el dorado de la fiesta Dinagyang."],
        "p_hu": ["Páprika", "#a8321f", "#2f7a3a", "#2e0e0a", "El rojo de la páprika húngara y el verde de la puszta."],
        "p_hrx": ["Colinas del sur", "#1f6a4a", "#d9a82e", "#0b2a1c", "El verde de las colinas del sur de Brasil y el dorado de la cosecha."],
        "p_ilo": ["Ilocos", "#a8461f", "#2f6f9c", "#2e1409", "El ocre de las iglesias de Ilocos y el azul del mar."],
        "p_pam": ["Pampanga", "#a8321f", "#d9a82e", "#2e0e0a", "El rojo de los faroles de San Fernando y el dorado de la fiesta."],
        "p_cgg": ["Kigezi", "#2f7a3a", "#d9a82e", "#0e2e14", "El verde de los montes de Kigezi y el amarillo del sol."],
        "p_ktu": ["Cuenca del Congo", "#1f7a5a", "#d9a82e", "#0b2e22", "El verde de la cuenca del Congo y el dorado del río."],
        "p_gom": ["Goa", "#1f6f9c", "#d9a82e", "#0b2a42", "El azul del mar de Goa y el dorado de sus playas."],
        "p_kri": ["Sierra Leona", "#1f7a4a", "#2f6f9c", "#0b2e1a", "El verde de las colinas y el azul del Atlántico en Sierra Leona."],
        "p_ltg": ["Latgalia", "#1f6f9c", "#d9a82e", "#0b2a42", "El azul de los lagos de Latgalia y el dorado de su cerámica."],
        "p_lij": ["Liguria", "#1f5f8f", "#d9a82e", "#0c2a42", "El azul del mar Ligur y el ocre de las casas de Génova."],
        "p_li": ["Limburgo", "#a8321f", "#d9a82e", "#2e0e0a", "El rojo y el dorado del carnaval limburgués."],
        "p_lmo": ["Lagos lombardos", "#1f6a9c", "#2f7a3a", "#0b2a42", "El azul de los lagos lombardos y el verde de la llanura padana."],
        "p_luo": ["Lago Victoria", "#1f6f7a", "#d9a82e", "#0a2e34", "El azul del lago Victoria y el dorado del sol."],
        "p_mai": ["Mithila", "#b0321f", "#2f7a3a", "#2e0f0a", "El rojo y el verde de la pintura Madhubani."],
        "p_mak": ["Pinisi", "#1f4f9c", "#d9a82e", "#0e2347", "El azul de los barcos pinisi y el dorado de Célebes."],
        "p_ms_Arab": ["Jawi", "#1f6a4a", "#d9a82e", "#0b2a1c", "El verde y el dorado de la caligrafía jawi."],
        "p_chm": ["Bordado mari", "#a8321f", "#e8e0d0", "#2e0e0a", "El rojo y el blanco de los bordados mari."],
        "p_mni_Mtei": ["Manipur", "#1f6a4a", "#d9a82e", "#0b2a1c", "El verde del lago Loktak y el dorado del baile Ras Lila."],
        "p_min": ["Minangkabau", "#a8321f", "#d9a82e", "#2e0e0a", "El rojo y el dorado de las casas de techo de cuerno."],
        "p_lus": ["Mizoram", "#a02a3a", "#e8e0d0", "#2a0c14", "El rojo y el blanco de los puan mizo."],
        "p_nr": ["Casas ndebele", "#1f5f9c", "#d9321f", "#0e2347", "Los colores geométricos de las casas pintadas ndebele."],
        "p_new": ["Katmandú newar", "#a8321f", "#d9a82e", "#2e0e0a", "El rojo de los templos de Katmandú y el dorado de sus pagodas."],
        "p_nso": ["Tierra sepedi", "#8f4f1f", "#2f7a5a", "#2c1808", "El ocre del Limpopo y el verde de sus montañas."],
        "p_nus": ["Nilo nuer", "#8f4f1f", "#d9a82e", "#2c1808", "El ocre de las llanuras del Nilo y el dorado del ganado."],
        "p_pag": ["Golfo de Lingayen", "#1f6f9c", "#d9a82e", "#0b2a42", "El azul del golfo de Lingayen y el dorado de la sal."],
        "p_pap": ["Willemstad", "#1f5f9c", "#d9a82e", "#0e2347", "El azul del Caribe y el amarillo de las casas de Willemstad."],
        "p_pa_Arab": ["Shahmukhi", "#1f6a4a", "#d9a82e", "#0b2a1c", "El verde y el dorado de la caligrafía de Lahore."],
        "p_rom": ["Rueda romaní", "#a8321f", "#2f6f9c", "#2e0e0a", "El rojo de la rueda romaní y el azul del cielo abierto."],
        "p_rn": ["Colinas de Burundi", "#2f7a3a", "#c8321f", "#0e2e14", "El verde de las colinas y el rojo de los tambores de Burundi."],
        "p_sg": ["Selva centroafricana", "#2f7a3a", "#d9a82e", "#0e2e14", "El verde de la selva centroafricana y el dorado del sol."],
        "p_crs": ["Seychelles", "#1f6f9c", "#2f7a3a", "#0b2a42", "El azul del océano Índico y el verde de las palmeras."],
        "p_shn": ["Montañas shan", "#1f6a4a", "#d9a82e", "#0b2a1c", "El verde de las montañas shan y el dorado de las pagodas."],
        "p_scn": ["Cítricos de Sicilia", "#b0561e", "#1f6f9c", "#2e1608", "El naranja de los cítricos sicilianos y el azul del Mediterráneo."],
        "p_szl": ["Silesia", "#1f5f8f", "#d9a82e", "#0c2a42", "El azul y el dorado de la Silesia."],
        "p_ss": ["Esuatini", "#1f4f9c", "#d9a82e", "#0e2347", "El azul y el dorado de Esuatini."],
        "p_tet": ["Tais timorense", "#a8321f", "#d9a82e", "#2e0e0a", "El rojo y el dorado de los tais de Timor."],
        "p_ts": ["Tierra tsonga", "#1f7a4a", "#d9a82e", "#0b2e1a", "El verde del lowveld y el dorado de las telas tsonga."],
        chr:    ["Fuego y monte", "#a14a1c", "#3d7a4c", "#2a1408", "El color del fuego del consejo y el verde de las montañas Apalaches."]
    };

    /* idioma → paleta por defecto */
    const LANG_PALETTE = {
        es: "mx", en: "core", pt: "br", fr: "fr", de: "de", it: "it", ja: "jp",
        ko: "ko", zh: "cn", ar: "ar", hi: "in", ru: "ru", tr: "tr", nl: "nl",
        sv: "sv", sw: "sw", vi: "vn", id: "id",
        pl: "amber", el: "aegean", uk: "uk", he: "he", fa: "fa", th: "th", bn: "bn", ur: "ur",
        ca: "ca", ro: "ro", cs: "cs", fil: "sea", ms: "ms",
        nah: "nah", yua: "yua", qu: "qu", gn: "gn", ay: "ay", mi: "mi", haw: "haw",
        nv: "nv", se: "se", iu: "iu", arn: "arn", chr: "chr",
        af: "p_af", sq: "p_sq", hy: "p_hy", az: "p_az", eu: "p_eu", be: "p_be", bs: "p_bs", bg: "p_bg", hr: "p_hr", da: "p_da", et: "p_et", fi: "p_fi", gl: "p_gl", ka: "p_ka", gu: "p_gu", is: "p_is", ga: "ie", kk: "p_kk", lv: "p_lv", lt: "p_lt", mk: "p_mk", ml: "p_ml", mr: "p_mr", mt: "p_mt", mn: "p_mn", ne: "p_ne", no: "p_no", pa: "p_pa", sr: "p_sr", si: "p_si", sk: "p_sk", sl: "p_sl", ta: "p_ta", te: "p_te", uz: "p_uz", cy: "p_cy", zu: "p_zu", xh: "p_xh", yo: "p_yo", ig: "p_ig", ha: "p_ha", am: "p_am", so: "p_so", my: "p_my", km: "p_km", lo: "p_lo", ps: "p_ps", ku: "p_ku", eo: "p_eo", gd: "p_gd", br: "p_br", lb: "p_lb", fy: "p_fy", oc: "p_oc", quc: "p_quc", kek: "p_kek", zap: "p_zap", mix: "p_mix", oto: "p_oto", tzo: "p_tzo", guc: "p_guc", cr: "p_cr", oj: "p_oj", lkt: "p_lkt", kl: "p_kl", rap: "p_rap", sm: "p_sm", to: "p_to", fj: "p_fj", ty: "p_ty", tzm: "p_tzm", ain: "p_ain",
        ak: "p_ak", an: "p_an", as: "p_as", ba: "p_ba", bm: "p_bm", bo: "p_bo", ce: "p_ce", ceb: "p_ceb", ckb: "p_ckb", co: "p_co", cv: "p_cv", dv: "p_dv", dz: "p_dz", ee: "p_ee", fo: "p_fo", ht: "p_ht", jv: "p_jv", kn: "p_kn", ks: "p_ks", ky: "p_ky", la: "p_la", lg: "p_lg", ln: "p_ln", mg: "p_mg", nn: "p_nn", ny: "p_ny", om: "p_om", or: "p_or", os: "p_os", rm: "p_rm", rw: "p_rw", sa: "p_sa", sc: "p_sc", sd: "p_sd", sn: "p_sn", st: "p_st", su: "p_su", tg: "p_tg", ti: "p_ti", tk: "p_tk", tn: "p_tn", tt: "p_tt", ug: "p_ug", wo: "p_wo", yi: "p_yi", hmn: "p_hmn", sah: "p_sah", mam: "p_mam", hch: "p_hch", tar: "p_tar", mic: "p_mic", moh: "p_moh", gil: "p_gil", mh: "p_mh", shp: "p_shp", pjt: "p_pjt", kab: "p_kab",
        tzh: "p_tzh", tot: "p_tot", maa: "p_maa", maz: "p_maz", hus: "p_hus", ctu: "p_ctu", tsz: "p_tsz", mir: "p_mir", tcf: "p_tcf", mfy: "p_mfy", yaq: "p_yaq", trc: "p_trc", cso: "p_cso", zoc: "p_zoc", chf: "p_chf", poi: "p_poi", amu: "p_amu", crn: "p_crn", stp: "p_stp", pbs: "p_pbs", sei: "p_sei", klb: "p_klb", ppi: "p_ppi", dih: "p_dih", coc: "p_coc", lac: "p_lac", pls: "p_pls", mat: "p_mat", ctp: "p_ctp", cuc: "p_cuc", huv: "p_huv", toj: "p_toj", kjb: "p_kjb", jac: "p_jac", ocu: "p_ocu", pia: "p_pia", var: "p_var", kic: "p_kic", tee: "p_tee", pei: "p_pei", mhc: "p_mhc", clo: "p_clo", coz: "p_coz", ixc: "p_ixc", ood: "p_ood", cak: "p_cak", cac: "p_cac", ixl: "p_ixl", cab: "p_cab", miq: "p_miq", gym: "p_gym", cuk: "p_cuk", emp: "p_emp", qvi: "p_qvi", jiv: "p_jiv", tca: "p_tca", tob: "p_tob", mzh: "p_mzh", ppl: "p_ppl", mop: "p_mop", "ab": "p_ab", "ace": "p_ace", "ach": "p_ach", "alz": "p_alz", "awa": "p_awa", "ban": "p_ban", "btx": "p_btx", "bts": "p_bts", "bbc": "p_bbc", "bem": "p_bem", "bew": "p_bew", "bho": "p_bho", "bik": "p_bik", "bua": "p_bua", "yue": "p_yue", "zh-TW": "p_zh_TW", "crh": "p_crh", "din": "p_din", "doi": "p_doi", "dov": "p_dov", "ff": "p_ff", "gaa": "p_gaa", "cnh": "p_cnh", "hil": "p_hil", "hu": "p_hu", "hrx": "p_hrx", "ilo": "p_ilo", "pam": "p_pam", "cgg": "p_cgg", "ktu": "p_ktu", "gom": "p_gom", "kri": "p_kri", "ltg": "p_ltg", "lij": "p_lij", "li": "p_li", "lmo": "p_lmo", "luo": "p_luo", "mai": "p_mai", "mak": "p_mak", "ms-Arab": "p_ms_Arab", "chm": "p_chm", "mni-Mtei": "p_mni_Mtei", "min": "p_min", "lus": "p_lus", "nr": "p_nr", "new": "p_new", "nso": "p_nso", "nus": "p_nus", "pag": "p_pag", "pap": "p_pap", "pa-Arab": "p_pa_Arab", "rom": "p_rom", "rn": "p_rn", "sg": "p_sg", "crs": "p_crs", "shn": "p_shn", "scn": "p_scn", "szl": "p_szl", "ss": "p_ss", "tet": "p_tet", "ts": "p_ts"
    };

    /* país (ISO-2) → paleta */
    const COUNTRY_PALETTE = {};

    function map(id, codes) {
        codes.split(" ").forEach((code) => { COUNTRY_PALETTE[code] = id; });
    }

    map("mx", "MX");
    map("es", "ES");
    map("rio", "AR UY PY");
    map("cafe", "CO");
    map("andes", "PE BO EC CL");
    map("caribe", "GT HN SV NI CR PA CU DO PR VE HT JM");
    map("br", "BR AO MZ");
    map("pt", "PT");
    map("fr", "FR BE LU");
    map("de", "DE AT CH");
    map("it", "IT");
    map("gb", "GB");
    map("ie", "IE");
    map("us", "US");
    map("maple", "CA");
    map("nordic", "NO DK FI IS");
    map("sv", "SE");
    map("nl", "NL");
    map("amber", "PL SK HU BG HR RS SI LT LV EE");
    map("uk", "UA");
    map("ro", "RO");
    map("cs", "CZ");
    map("he", "IL");
    map("fa", "IR");
    map("th", "TH");
    map("bn", "BD");
    map("ur", "PK");
    map("ms", "MY");
    map("ru", "RU");
    map("aegean", "GR");
    map("tr", "TR UZ KZ AZ TM");
    map("ar", "SA AE QA IQ JO EG DZ TN");
    map("ma", "MA");
    map("in", "IN NP LK");
    map("cn", "CN MN");
    map("jade", "TW SG");
    map("jp", "JP");
    map("ko", "KR");
    map("vn", "VN");
    map("id", "ID");
    map("sea", "PH KH");
    map("sw", "KE TZ UG");
    map("wax", "NG GH SN CI CM ET ZA ZW MG");
    map("outback", "AU");
    map("aotearoa", "NZ");
    map("pacifico", "PG");
    map("p_sq", "AL XK"); map("p_hy", "AM"); map("p_az", "AZ"); map("p_be", "BY"); map("p_bs", "BA");
    map("p_bg", "BG"); map("p_hr", "HR"); map("p_da", "DK"); map("p_et", "EE"); map("p_fi", "FI");
    map("p_ka", "GE"); map("p_is", "IS"); map("p_kk", "KZ"); map("p_lv", "LV"); map("p_lt", "LT");
    map("p_mk", "MK"); map("p_mt", "MT"); map("p_mn", "MN"); map("p_ne", "NP"); map("p_no", "NO");
    map("p_sr", "RS ME"); map("p_si", "LK"); map("p_sk", "SK"); map("p_sl", "SI"); map("p_uz", "UZ");
    map("p_km", "KH"); map("p_lo", "LA"); map("p_my", "MM"); map("p_ps", "AF"); map("p_am", "ET");
    map("p_so", "SO"); map("p_af", "NA"); map("p_zu", "SZ LS"); map("p_ha", "NE TD"); map("p_yo", "BJ TG");
    map("p_kl", "GL"); map("p_sm", "WS"); map("p_to", "TO");
    map("p_fj", "FJ");
    map("p_ak", "GH"); map("p_bo", "BT_"); map("p_dz", "BT"); map("p_dv", "MV"); map("p_fo", "FO");
    map("p_ht", "HT"); map("p_ky", "KG"); map("p_la", "VA"); map("p_lg", "UG"); map("p_ln", "CD CG");
    map("p_mg", "MG"); map("p_ny", "MW"); map("p_rw", "RW BI"); map("p_sn", "ZW"); map("p_st", "LS_");
    map("p_tg", "TJ"); map("p_ti", "ER"); map("p_tk", "TM"); map("p_tn", "BW"); map("p_wo", "SN GM");
    map("p_gil", "KI"); map("p_mh", "MH"); map("p_kab", "DZ_"); map("p_bm", "ML BF");
 map("p_lb", "LU");


    const KEY = "coro_culture";
    const ROOT = document.documentElement;

    const state = { id: "core", source: "lang", enabled: true, variant: 0 };

    /* Tres variantes de cada paleta, hechas con sus propios colores */
    const VARIANTS = ["Original", "Invertida", "Tonal"];

    function variantOf(palette, variant) {
        if (!variant) { return palette; }
        const [hm, sm] = hexToHsl(palette[1]);
        const [ha] = hexToHsl(palette[2]);
        if (variant === 1) {
            // intercambia principal y acento; el fondo oscuro toma el tono del acento
            return [palette[0], palette[2], palette[1], hsl(ha, 0.5, 0.14), palette[4]];
        }
        // tonal: mismo tono principal, acento análogo, fondo oscuro del mismo tono
        return [palette[0], palette[1], hsl(hm + 38, clamp(sm, 0.5, 0.8), 0.52), hsl(hm, 0.5, 0.14), palette[4]];
    }


    /* ---------- COLOR ---------- */

    function hexToHsl(hex) {
        const n = parseInt(hex.slice(1), 16);
        const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            if (max === r) { h = (g - b) / d + (g < b ? 6 : 0); }
            else if (max === g) { h = (b - r) / d + 2; }
            else { h = (r - g) / d + 4; }
            h *= 60;
        }
        return [h, s, l];
    }

    function hslToRgb(h, s, l) {
        h = ((h % 360) + 360) % 360;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; }
        else if (h < 120) { r = x; g = c; }
        else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; }
        else if (h < 300) { r = x; b = c; }
        else { r = c; b = x; }
        return [r + m, g + m, b + m].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255));
    }

    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const toHex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
    const hsl = (h, s, l) => toHex(hslToRgb(h, clamp(s, 0, 1), clamp(l, 0, 1)));
    const rgbStr = (h, s, l) => hslToRgb(h, clamp(s, 0, 1), clamp(l, 0, 1)).join(",");

    function luminance(rgb) {
        const c = rgb.map((v) => {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    }

    function vars(id, variant) {

        const palette = variantOf(PALETTES[id] || PALETTES.core, variant || 0);
        const [h, s0, l0] = hexToHsl(palette[1]);
        const s = clamp(s0, 0.5, 0.9);
        let l = clamp(l0, 0.36, 0.46);
        // texto blanco legible encima: contraste mínimo 4.3
        while (l > 0.2 && 1.05 / (luminance(hslToRgb(h, s, l)) + 0.05) < 4.3) { l -= 0.01; }
        const [ha, sa, la] = hexToHsl(palette[2]);
        const [hi, si] = hexToHsl(palette[3]);
        const inkS = clamp(si, 0.45, 0.7);

        return {
            "--c-main": hsl(h, s, l),
            "--c-strong": hsl(h, s, l - 0.05),
            "--c-deep": hsl(h, s, l - 0.13),
            "--c-bright": hsl(h, s + 0.05, l + 0.08),
            "--c-light": hsl(h, s + 0.08, l + 0.17),
            "--c-tint": hsl(h, 0.9, 0.96),
            "--c-ink": hsl(hi, inkS, 0.115),
            "--c-ink2": hsl(hi, inkS, 0.18),
            "--c-text": hsl(hi, 0.35, 0.16),
            "--c-bg": hsl(h, 0.32, 0.965),
            "--c-bg2": hsl(h, 0.55, 0.975),
            "--c-accent": hsl(ha, clamp(sa, 0.5, 0.85), clamp(la, 0.42, 0.55)),
            "--c-h": String(Math.round(h)),
            "--c-ih": String(Math.round(hi)),
            "--c-main-rgb": rgbStr(h, s, l),
            "--c-bright-rgb": rgbStr(h, s + 0.05, l + 0.08),
            "--c-ink-rgb": rgbStr(hi, inkS, 0.115)
        };
    }

    function paint(id) {

        const entries = vars(id, state.enabled ? state.variant : 0);

        Object.keys(entries).forEach((name) => {
            ROOT.style.setProperty(name, entries[name]);
        });

        ROOT.dataset.culture = id;

        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) { meta.setAttribute("content", entries["--c-ink"]); }
    }


    /* ---------- ESTADO ---------- */

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify({
                id: state.id, source: state.source, enabled: state.enabled, variant: state.variant
            }));
        } catch (error) { /* ok */ }
    }

    function read() {
        try {
            const data = JSON.parse(localStorage.getItem(KEY) || "null");
            if (data && PALETTES[data.id]) {
                state.id = data.id;
                state.source = data.source || "lang";
                state.enabled = data.enabled !== false;
                state.variant = [0, 1, 2].includes(data.variant) ? data.variant : 0;
                return true;
            }
        } catch (error) { /* ok */ }
        return false;
    }

    function set(id, source, origin) {

        if (!PALETTES[id]) { return; }

        state.id = id;
        state.source = source || "manual";
        state.enabled = true;
        save();
        apply(origin);
    }

    function setVariant(value) {
        state.variant = [0, 1, 2].includes(value) ? value : 0;
        save();
        apply();
    }

    function setEnabled(value) {
        state.enabled = !!value;
        save();
        apply();
    }

    function apply(origin) {

        const id = state.enabled ? state.id : "core";

        const run = () => {
            paint(id);
            document.dispatchEvent(new CustomEvent("coro:culturechange", {
                detail: { id, name: PALETTES[id][0], source: state.source, variant: state.variant }
            }));
        };

        const reduce = global.matchMedia &&
            global.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (reduce || !document.body) { run(); return; }

        ROOT.classList.add("culture-fade");
        run();
        clearTimeout(apply.timer);
        apply.timer = setTimeout(() => ROOT.classList.remove("culture-fade"), 700);
    }

    function flagToCode(text) {
        const chars = Array.from(String(text || "").trim());
        const pts = chars.slice(0, 2).map((c) => c.codePointAt(0));
        if (pts.length === 2 && pts.every((p) => p >= 0x1F1E6 && p <= 0x1F1FF)) {
            return String.fromCharCode(pts[0] - 0x1F1E6 + 65, pts[1] - 0x1F1E6 + 65);
        }
        return null;
    }

    function fromCountry(value) {
        const code = flagToCode(value);
        const id = code && COUNTRY_PALETTE[code];
        if (id) { set(id, "country"); }
    }

    function fromLang(code) {
        const id = LANG_PALETTE[code];
        if (id) { set(id, "lang"); }
    }


    /* ---------- SECCIÓN DEL SELECTOR DE IDIOMA ---------- */

    function buildSection() {

        const box = document.createElement("div");
        box.className = "culture-box";

        const head = document.createElement("div");
        head.className = "culture-head";

        const title = document.createElement("h3");
        title.textContent = "Colores de cada cultura";

        const label = document.createElement("label");
        label.className = "culture-switch";

        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = state.enabled;

        const track = document.createElement("span");
        track.className = "culture-track";

        const sr = document.createElement("span");
        sr.className = "culture-sr";
        sr.textContent = "Activar colores culturales";

        label.append(input, track, sr);
        head.append(title, label);

        const info = document.createElement("p");
        info.className = "culture-info";

        const variants = document.createElement("div");
        variants.className = "culture-variants";
        const vlabel = document.createElement("span");
        vlabel.className = "culture-vlabel";
        vlabel.textContent = "Variante";
        variants.appendChild(vlabel);
        VARIANTS.forEach((name, index) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "culture-variant";
            b.dataset.v = index;
            const dots = document.createElement("span");
            dots.className = "cv-dots";
            dots.setAttribute("aria-hidden", "true");
            const t = document.createElement("span");
            t.textContent = name;
            b.append(dots, t);
            b.addEventListener("click", () => { state.enabled = true; setVariant(index); });
            variants.appendChild(b);
        });

        const swatches = document.createElement("div");
        swatches.className = "culture-swatches";

        Object.keys(PALETTES).forEach((id, index) => {

            const palette = PALETTES[id];
            const button = document.createElement("button");
            button.type = "button";
            button.className = "culture-swatch";
            button.dataset.id = id;
            button.title = palette[0];
            button.setAttribute("aria-label", palette[0]);
            button.style.setProperty("--i", index);
            button.style.setProperty("--a", palette[1]);
            button.style.setProperty("--b", palette[2]);

            button.addEventListener("click", () => set(id, "manual"));
            swatches.appendChild(button);
        });

        function refresh() {
            const id = state.enabled ? state.id : "core";
            input.checked = state.enabled;
            box.classList.toggle("off", !state.enabled);
            info.textContent = "";
            const strong = document.createElement("strong");
            strong.setAttribute("data-no-i18n", "");
            strong.textContent = PALETTES[id][0];
            const text = document.createElement("span");
            text.textContent = " — " + PALETTES[id][4];
            info.append(strong, text);
            swatches.querySelectorAll(".culture-swatch").forEach((node) => {
                node.classList.toggle("current", node.dataset.id === id);
            });
            variants.querySelectorAll(".culture-variant").forEach((node) => {
                const v = Number(node.dataset.v);
                const q = variantOf(PALETTES[id], v);
                node.style.setProperty("--a", q[1]);
                node.style.setProperty("--b", q[2]);
                node.style.setProperty("--c", q[3]);
                node.classList.toggle("current", v === state.variant);
            });
        }

        input.addEventListener("change", () => setEnabled(input.checked));
        document.addEventListener("coro:culturechange", refresh);
        refresh();

        box.append(head, info, variants, swatches);
        return box;
    }


    /* ---------- INICIO ---------- */

    // Detecta cuándo se guarda el país del perfil (registro, perfil, ajustes).
    try {
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
            original.call(this, key, value);
            if (key === "coro_profile_country" && this === global.localStorage) {
                fromCountry(value);
            }
        };
    } catch (error) { /* ok */ }

    if (!read()) {
        let lang = "es";
        try { lang = localStorage.getItem("coro_lang") || (navigator.language || "es").slice(0, 2); }
        catch (error) { /* ok */ }
        state.id = LANG_PALETTE[lang] || "core";
        state.source = "lang";
    }

    paint(state.enabled ? state.id : "core");

    global.CORO = Object.assign(global.CORO || {}, {
        culture: {
            palettes: PALETTES,
            set, setEnabled, setVariant, buildSection,
            get variant() { return state.variant; },
            VARIANTS,
            get id() { return state.id; },
            get enabled() { return state.enabled; },
            fromCountry, fromLang
        }
    });

})(window);
