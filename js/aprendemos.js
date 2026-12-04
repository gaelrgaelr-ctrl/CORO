/* ==================================================
   CORO — APRENDEMOS (temas para aprender)
   - Los temas base viven en SEED_ARTICLES.
   - Los que publica el administrador (texto, video, imagen o
     reflexión) se guardan en Supabase (tabla lessons) y los ve
     toda la comunidad. Sin conexión, se guardan en el navegador.
   - Las opiniones de la comunidad van en lesson_comments.
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!CORO.initShell()) {
        return;
    }

    const STORAGE_KEY = "coro_reportajes";

    const CATEGORIES = [
        "Economía", "Cultura", "Idiomas",
        "Tecnología", "Medio ambiente", "Sociedad",
        "Historia", "Ciencia", "Salud", "Educación", "Arte", "Derechos",
        "Cursos breves"
    ];

    const CATEGORY_ICON = {
        "Economía": "💱",
        "Cultura": "🎭",
        "Idiomas": "🗣️",
        "Tecnología": "💻",
        "Medio ambiente": "🌱",
        "Sociedad": "🤝",
        "Historia": "🏛️",
        "Ciencia": "🔬",
        "Salud": "🩺",
        "Educación": "🎓",
        "Arte": "🎨",
        "Derechos": "⚖️",
        "Cursos breves": "🧑‍💻"
    };

    const KINDS = {
        reportaje: { icon: "📰", label: "Reportaje" },
        video: { icon: "🎬", label: "Video" },
        imagen: { icon: "🖼️", label: "Imagen" },
        reflexion: { icon: "💭", label: "Reflexión" }
    };

    /*
     * Formato del cuerpo:
     *   ## Subtítulo      → encabezado
     *   - elemento        → lista
     *   (línea en blanco) → nuevo párrafo
     */
    const SEED_ARTICLES = [
        {
            id: "curso-prog-1",
            title: "Programación desde cero · 1. Qué es programar",
            category: "Cursos breves",
            summary: "Curso breve (3 lecciones). Un programa es una lista de instrucciones; aprende a pensar como una computadora.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Programar es escribir instrucciones para que una computadora haga algo. La computadora no piensa por sí sola: hace exactamente lo que le dices, paso por paso y en orden.

## Algoritmo

Un algoritmo es una receta: una lista ordenada de pasos para lograr algo. Por ejemplo, para preparar un chocolate caliente:

- Calentar la leche.
- Agregar el chocolate.
- Mezclar.
- Servir.

Si cambias el orden o te saltas un paso, el resultado cambia. Con los programas pasa lo mismo.

## Practica

Escribe en tu cuaderno el algoritmo para lavarte las manos, con todos los pasos. Pídele a alguien que lo siga al pie de la letra, sin adivinar nada. Verás por qué en programación hay que ser muy claro.

## Lo que sigue

En la lección 2 verás cómo guardar datos y cómo tomar decisiones.`
        },
        {
            id: "curso-prog-2",
            title: "Programación desde cero · 2. Variables y decisiones",
            category: "Cursos breves",
            summary: "Curso breve (lección 2 de 3). Guarda datos en variables y haz que el programa decida con if.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Una variable es una caja con nombre donde guardas un dato. Los ejemplos de esta lección están en JavaScript, un lenguaje que funciona en cualquier navegador.

## Variables

let nombre = "Ana";
let edad = 17;

La primera caja se llama nombre y guarda un texto. La segunda se llama edad y guarda un número.

## Decisiones

Con if le dices al programa qué hacer según se cumpla o no una condición:

if (edad >= 18) {
  mensaje = "Eres mayor de edad";
} else {
  mensaje = "Eres menor de edad";
}

## Practica

Escribe una condición que diga «Hace calor» si la temperatura es mayor que 30 y «Está agradable» en caso contrario. Puedes probar tu código abriendo la consola del navegador (tecla F12).`
        },
        {
            id: "curso-prog-3",
            title: "Programación desde cero · 3. Repetir con ciclos",
            category: "Cursos breves",
            summary: "Curso breve (lección 3 de 3). Haz que una tarea se repita sin escribirla muchas veces.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`A veces hay que hacer lo mismo muchas veces. En lugar de copiar el código, usas un ciclo.

## El ciclo for

for (let i = 1; i <= 5; i++) {
  console.log(i);
}

Se lee así: empieza con i en 1, mientras i sea menor o igual a 5 haz lo de adentro y después suma 1 a i. El resultado es 1, 2, 3, 4, 5.

## Para qué sirve

- Mostrar una lista de publicaciones.
- Sumar los precios de un carrito.
- Revisar uno por uno los datos de un formulario.

## Practica

Haz un ciclo que muestre la tabla del 2: 2, 4, 6, hasta 20. Cuando lo logres, ya conoces las tres ideas base de casi todos los programas: variables, decisiones y ciclos.`
        },
        {
            id: "curso-web-1",
            title: "Tu primera página web · 1. HTML, la estructura",
            category: "Cursos breves",
            summary: "Curso breve (3 lecciones). Crea una página con títulos, texto, imágenes y enlaces.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`HTML es el lenguaje que le dice al navegador qué hay en una página: títulos, párrafos, imágenes y enlaces. Se escribe con etiquetas entre signos < >.

## Lo que necesitas

Un editor de texto (el Bloc de notas sirve) y un navegador. Guarda tu archivo con el nombre pagina.html.

## Las etiquetas básicas

- h1: el título principal.
- p: un párrafo de texto.
- img: una imagen.
- a: un enlace a otra página.

Una página mínima se escribe así:

<h1>Mi primera página</h1>
<p>Hola, esta es mi página.</p>
<a href="https://coro-github.netlify.app">Visita CORO</a>

## Practica

Haz una página sobre ti con un título, dos párrafos y un enlace. Ábrela haciendo doble clic en el archivo.`
        },
        {
            id: "curso-web-2",
            title: "Tu primera página web · 2. CSS, el estilo",
            category: "Cursos breves",
            summary: "Curso breve (lección 2 de 3). Cambia colores, tamaños y espacios con CSS.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`CSS le dice al navegador cómo se debe ver cada cosa: colores, tamaño de letra, espacios y más.

## Una regla de CSS

h1 {
  color: navy;
  font-size: 40px;
}

Primero va el selector (a qué elemento se aplica) y entre llaves las propiedades, cada una con su valor.

## Propiedades útiles

- color: el color del texto.
- background: el color o fondo de un elemento.
- font-size: el tamaño de la letra.
- margin y padding: espacios por fuera y por dentro.

## Accesibilidad

Usa letras suficientemente grandes y colores con buen contraste entre el texto y el fondo. Así tu página la podrá leer más gente, incluidas las personas con baja visión.

## Practica

Ponle fondo claro a tu página, cambia el color de tu título y agranda el texto de los párrafos.`
        },
        {
            id: "curso-web-3",
            title: "Tu primera página web · 3. Publícala en internet",
            category: "Cursos breves",
            summary: "Curso breve (lección 3 de 3). Pasa tu página de tu computadora a un enlace que cualquiera pueda abrir.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Una página que solo existe en tu computadora no la puede ver nadie más. Publicarla es subir tus archivos a un servicio que los muestre en internet.

## Opciones

- GitHub Pages: publica los archivos de un repositorio de GitHub.
- Netlify: puedes publicar tu carpeta y te da un enlace.

Los dos tienen planes gratuitos, pero con límites de uso. Revisa sus condiciones antes de depender de ellos.

## Pasos generales

- Ten tu carpeta con index.html (ese nombre es el de la página principal).
- Crea una cuenta en el servicio que elijas.
- Sube la carpeta siguiendo sus instrucciones.
- Abre el enlace que te dan y compruébalo desde tu celular.

## Cuidado

No subas contraseñas, datos personales de otras personas ni nada que no quieras que sea público: lo que publicas, cualquiera lo puede ver.`
        },
        {
            id: "curso-app-1",
            title: "De página a app · 1. Qué es una PWA",
            category: "Cursos breves",
            summary: "Curso breve (3 lecciones). Una página web que se instala y funciona como app.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Una PWA (aplicación web progresiva) es una página web que se puede instalar en el celular y abrir como si fuera una app, con su icono en la pantalla de inicio.

## Qué necesita

- Una dirección segura (HTTPS).
- Un archivo llamado manifest, que describe la app: nombre, iconos y colores.
- Un service worker, un pequeño programa que guarda archivos para que la app abra rápido y funcione aun con mala señal.

## Ventajas

- Se hace una sola vez y funciona en Android, iPhone y computadora.
- Se actualiza sola cuando actualizas la página.
- Pesa mucho menos que una app tradicional, algo importante para quien tiene pocos datos.

## Ejemplo

CORO y CORO Lite son PWA. Por eso las puedes instalar desde el navegador.`
        },
        {
            id: "curso-app-2",
            title: "De página a app · 2. El manifiesto y los iconos",
            category: "Cursos breves",
            summary: "Curso breve (lección 2 de 3). Describe tu app con un archivo y prepara sus iconos.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`El manifiesto es un archivo de texto que le explica al celular cómo se llama tu app y cómo debe verse.

## Un manifiesto sencillo

{
  "name": "Mi App",
  "short_name": "MiApp",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#1f4fa8",
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}

## Qué significa

- display standalone: se abre sin la barra del navegador.
- theme_color: el color de la barra superior del celular.
- icons: los iconos. Se piden al menos de 192 y 512 píxeles.

## Consejo de diseño

Haz un icono simple, que se entienda aunque se vea muy pequeño, y deja margen alrededor para que Android pueda recortarlo en círculo sin cortar el dibujo.`
        },
        {
            id: "curso-app-3",
            title: "De página a app · 3. Del navegador al celular",
            category: "Cursos breves",
            summary: "Curso breve (lección 3 de 3). Instala tu PWA y conoce cómo se empaqueta como app de Android.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Cuando tu página ya cumple los requisitos, el navegador ofrece instalarla.

## Instalar desde el navegador

- En Android: abre la página y busca la opción «Instalar app» o «Agregar a pantalla de inicio» en el menú.
- En computadora: aparece un icono de instalación en la barra de direcciones.

## Convertirla en un archivo APK

También puedes empaquetar tu PWA como una app de Android con herramientas como PWABuilder. El resultado es un archivo .apk que se instala igual que cualquier app.

Para que se vea a pantalla completa, sin la barra del navegador, tu sitio debe publicar un archivo llamado assetlinks.json que demuestre que la página y la app son del mismo dueño.

## Cuidado con las llaves

La app se firma con una llave. Guárdala bien y nunca la compartas: sin ella no podrás actualizar tu app.

## Practica

Instala una PWA que uses, como CORO, y compara cómo se ve con y sin la barra del navegador.`
        },
        {
            id: "empresa-cultura-corporativa",
            title: "¿Qué es la cultura corporativa y por qué estudiarla?",
            category: "Sociedad",
            summary: "Cómo trabaja una organización: cómo decide, cómo se relacionan las personas y cómo resuelve problemas.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`La cultura corporativa es el conjunto de creencias, valores y costumbres que explican cómo se trabaja en una organización. No está solo en un manual: se nota en lo que la gente hace cuando nadie la vigila.

## Por qué estudiarla

- Cómo se toman las decisiones: ¿manda una sola persona, se vota o se platica en equipo?
- Cómo se relacionan las personas: con confianza y apoyo, o con distancia y miedo a equivocarse.
- Cómo se resuelven los problemas: se busca culpables o se busca soluciones.
- Ética y responsabilidad social: qué hace la organización por su gente y por la sociedad.

## Motivación

- Extrínseca: viene de fuera, como salario, bonos o premios.
- Intrínseca: viene de dentro, como sentir que tu trabajo importa o disfrutar lo que haces.

Una cultura sana combina las dos, pero la motivación intrínseca es la que dura más.

## Y en CORO

CORO también es una organización con cultura propia. Puedes ver sus principios en la sección «Ética y filosofía».`
        },
        {
            id: "empresa-tipos-cultura",
            title: "Los 4 tipos de cultura corporativa",
            category: "Sociedad",
            summary: "Clan, adhocracia, mercado y jerarquía: cuatro formas de organizarse y qué las distingue.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Los investigadores Kim Cameron y Robert Quinn describieron cuatro tipos de cultura. Casi ninguna organización es solo uno: suele predominar uno o dos.

## Clan: apoyo mutuo

Parece una familia. Importan la lealtad, el trabajo en equipo y el cuidado de las personas.

## Adhocracia: enfoque en innovación

Se valora el riesgo, la creatividad y probar cosas nuevas. Es común en empresas tecnológicas y startups.

## Mercado: resultados y competitividad

Lo importante es cumplir metas, ganar clientes y superar a la competencia.

## Jerarquía: reglas y niveles de autoridad

Hay procesos claros, cada quien sabe quién manda y todo está controlado. Da estabilidad, pero cambia con lentitud.

## Para pensar

- ¿Qué tipo de cultura tiene tu escuela, tu trabajo o tu equipo?
- ¿Cuál te hace sentir mejor?

En la sección «Ética y filosofía» hay un pequeño test para averiguarlo.`
        },
        {
            id: "empresa-filosofia-smart",
            title: "Misión, visión, valores y objetivos SMART",
            category: "Educación",
            summary: "La filosofía de una organización y cómo convertirla en metas que se puedan cumplir.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`La filosofía de una organización tiene tres partes:

- Misión: la razón de ser. ¿Para qué existimos?
- Visión: hacia dónde vamos. ¿Cómo queremos ser en el futuro?
- Valores: cómo nos comportamos mientras tanto.

## De las ideas a las metas: objetivos SMART

Una meta vaga como «crecer» no sirve. Un objetivo SMART es:

- Específico: dice exactamente qué se quiere lograr.
- Medible: se puede contar.
- Alcanzable: es posible con lo que hay.
- Relevante: ayuda a cumplir la misión.
- Temporal: tiene fecha límite.

## Ejemplo

«Que 100 personas usen CORO durante el primer mes y que al menos 5 comunidades publiquen cada semana.»

## Inténtalo

Escribe la misión de tu grupo de amigos, de tu equipo o de tu futuro negocio, y una meta SMART para este mes.`
        },
        {
            id: "empresa-modelos-cambio",
            title: "Cómo cambian las organizaciones: Lewin, Kotter y ADKAR",
            category: "Sociedad",
            summary: "Tres modelos para entender el cambio: el de las empresas y el de las personas.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Cambiar es difícil porque casi todos preferimos lo conocido. Estos tres modelos ayudan a entenderlo.

## Kurt Lewin: 3 etapas

- Descongelamiento: se acepta que lo de antes ya no funciona.
- Cambio o movimiento: se prueba la nueva forma de hacer las cosas.
- Recongelamiento: el cambio se vuelve costumbre.

## John Kotter: 8 pasos para transformar una organización

- Crear sentido de urgencia.
- Formar una coalición que guíe el cambio.
- Crear una visión.
- Comunicar la visión.
- Eliminar obstáculos y dar poder a la gente para actuar.
- Generar triunfos a corto plazo.
- Mantener el impulso.
- Anclar el cambio en la cultura.

## ADKAR: el cambio desde las personas

- Awareness (conciencia): entender por qué hay que cambiar.
- Desire (deseo): querer participar.
- Knowledge (conocimiento): saber cómo cambiar.
- Ability (habilidad): poder hacerlo en la práctica.
- Reinforcement (refuerzo): que el cambio se mantenga.

## Ejemplo con CORO

Para que una comunidad pase de WhatsApp a CORO: se explica el motivo (conciencia), se muestran sus beneficios (deseo), se ofrecen tutoriales (conocimiento), se practica con ayuda (habilidad) y se acompaña con recordatorios y logros (refuerzo).`
        },
        {
            id: "empresa-etica-digital",
            title: "Ética digital: 6 problemas de las empresas hoy",
            category: "Derechos",
            summary: "Privacidad, inteligencia artificial, vigilancia, inclusión, descanso y propiedad intelectual.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Las empresas que trabajan con tecnología enfrentan problemas éticos nuevos. Estos son seis importantes.

## 1. Privacidad y protección de datos personales

Las personas deben saber qué datos se guardan, para qué y quién los ve.

## 2. Uso responsable de la inteligencia artificial

La IA puede equivocarse o tener sesgos. Debe avisar que es IA y no sustituir a una persona profesional.

## 3. Vigilancia y control de las personas trabajadoras

Vigilar cada minuto del trabajo, con cámaras o programas espía, daña la confianza.

## 4. Discriminación y falta de inclusión

Nadie debe quedar fuera por su idioma, su género, su origen o una discapacidad.

## 5. Explotación laboral y derecho al descanso

Descansar es un derecho, no un premio. Trabajar sin límites afecta la salud.

## 6. Propiedad intelectual y plagio tecnológico

Copiar el trabajo de otra persona sin permiso, aunque sea fácil, es plagio.

## Responsabilidad social

Además de ganar dinero, una organización debe cuidar a las personas y al entorno donde trabaja.

## Y en CORO

En «Ética y filosofía» puedes ver qué hace CORO frente a cada uno de estos problemas.`
        },
        {
            id: "empresa-marca-imagen",
            title: "Imagen y marca: cómo se ve una organización",
            category: "Economía",
            summary: "Branding, cómo se registra una marca en México y la diferencia entre imagen interna y externa.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`La imagen de una organización es lo que otras personas piensan de ella. Se construye con el nombre, el logo, los colores y, sobre todo, con la forma en que actúa. A esto se le llama branding.

## Imagen externa e interna

- Externa: cómo la ven clientes, usuarios y la sociedad.
- Interna: cómo la viven quienes trabajan en ella: el trato, el salario, los bonos y las oportunidades.

Si las dos no coinciden, la imagen se rompe.

## Proteger la marca

En México, el IMPI (Instituto Mexicano de la Propiedad Industrial) es la institución donde se registran marcas y otros derechos de propiedad industrial. Registrarla evita que alguien más use el mismo nombre para confundir a la gente.

## Para pensar

Si tuvieras que describir tu escuela en tres palabras, ¿cuáles serían? Esa es su imagen.`
        },
        {
            id: "empresa-schein-denison",
            title: "Cómo medir una cultura: Schein y Denison",
            category: "Sociedad",
            summary: "Dos formas de analizar lo que una organización muestra y lo que de verdad cree.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Para entender una cultura hay que mirar más allá de lo que se ve a simple vista.

## Edgar Schein: tres niveles

- Artefactos: lo que se ve y se escucha, como el logo, la ropa, los espacios y las costumbres.
- Valores declarados: lo que la organización dice que le importa.
- Supuestos básicos: lo que se da por hecho sin discutirlo. Es el nivel más profundo y el más difícil de cambiar.

Si lo declarado y lo que realmente se hace no coinciden, el verdadero valor está en los supuestos.

## Modelo Denison: cuatro rasgos

- Involucramiento: las personas participan y se sienten parte.
- Consistencia: hay reglas claras y se cumplen.
- Adaptabilidad: la organización cambia cuando el entorno cambia.
- Misión: hay un rumbo claro y compartido.

## Ejercicio

Elige un grupo que conozcas y califica del 1 al 5 cada rasgo. ¿Cuál es el más débil?`
        },
        {
            id: "empresa-hofstede",
            title: "Las 6 dimensiones culturales de Geert Hofstede",
            category: "Cultura",
            summary: "Por qué personas de distintos países trabajan y se relacionan de forma diferente.",
            author: "Equipo CORO",
            date: "2026-12-04",
            seed: true,
            body:
`Geert Hofstede estudió a miles de personas en muchos países y encontró diferencias en cómo se organizan las culturas. Propuso seis dimensiones.

- Distancia al poder: qué tanto se acepta que el poder esté repartido de forma desigual.
- Individualismo frente al colectivismo: si importa más la persona o el grupo.
- Masculinidad frente a feminidad: si se valora más la competencia y el éxito, o el cuidado y la calidad de vida.
- Evitación de la incertidumbre: qué tanto incomodan las situaciones inciertas.
- Orientación a largo plazo: si se piensa más en el futuro o en las tradiciones y el presente.
- Indulgencia frente a la restricción: si se permite disfrutar libremente o se controla con normas.

## Una advertencia

Son promedios y tendencias, no etiquetas para juzgar a una persona. Dos personas del mismo país pueden ser muy diferentes.

## Por qué importa en la globalización

Una empresa global no puede tratar igual a todos los países. Debe adaptarse, y eso es la glocalización. Por eso CORO deja que cada persona elija su idioma y decida quién ve sus datos.`
        },
        {
            id: "ejemplo-que-es-globalizacion",
            title: "¿Qué entendemos por globalización?",
            category: "Sociedad",
            summary: "Más que comercio: un repaso a cómo la economía, la cultura y la tecnología conectan a personas que nunca se han visto.",
            author: "Equipo CORO",
            date: "2026-09-12",
            seed: true,
            body:
`La globalización es el proceso por el cual los países, las empresas y las personas están cada vez más conectados e interdependientes. Lo que ocurre en un lugar del mundo puede afectar, en poco tiempo, a otro muy distinto.

## Más que comercio

Suele asociarse con el intercambio de productos, pero también incluye el movimiento de capitales, de ideas, de tecnología y de personas. Una canción, una receta o una forma de trabajar pueden viajar tan lejos como un contenedor de mercancías.

## Quién se beneficia

- Consumidores que acceden a más productos y a mejores precios.
- Personas y negocios pequeños que pueden vender o trabajar para clientes de otros países.
- Comunidades que comparten conocimiento sin importar la distancia.

## Preguntas abiertas

Los beneficios no se reparten por igual. Sectores locales pueden perder frente a la competencia externa, y culturas con menos presencia digital corren el riesgo de quedar invisibles.

Hablar de globalización es, en el fondo, preguntarse cómo conectarnos sin dejar de ser quienes somos. Esa es la conversación que queremos abrir en CORO.`
        },
        {
            id: "ejemplo-lenguas-en-la-red",
            title: "Lenguas en la red: oportunidad y riesgo para los idiomas minoritarios",
            category: "Idiomas",
            summary: "Internet permite documentar y difundir lenguas con pocos hablantes, pero también favorece a las que ya dominan el espacio digital.",
            author: "Equipo CORO",
            date: "2026-09-18",
            seed: true,
            body:
`Para muchas comunidades, la red es la primera vez que su lengua tiene un espacio propio fuera del territorio donde se habla: videos, podcasts, diccionarios colaborativos o clases en línea.

## La oportunidad

Las generaciones jóvenes pueden practicar su lengua en entornos que sienten propios, y las familias separadas por la migración mantienen el idioma vivo a distancia.

## El riesgo

La mayor parte de las herramientas digitales —teclados, traductores, asistentes de voz— se desarrolla primero para unos pocos idiomas. Las demás quedan en desventaja y la presión por usar lenguas dominantes aumenta.

## Lo que importa

- Que las comunidades decidan cómo se usan sus datos y sus voces.
- Que las herramientas se construyan con los hablantes, no solo sobre ellos.
- Que haya espacios, como CORO, donde cada lengua tenga lugar.

La tecnología puede ayudar a preservar una lengua, pero quien la mantiene viva sigue siendo quien la habla.`
        },
        {
            id: "ejemplo-cadenas-de-suministro",
            title: "Cadenas de suministro: eficiencia frente a fragilidad",
            category: "Economía",
            summary: "Producir en varios países abarata los productos, pero también hace que una interrupción en un punto se sienta en todo el mundo.",
            author: "Equipo CORO",
            date: "2026-09-24",
            seed: true,
            body:
`Un objeto cotidiano rara vez se fabrica en un solo lugar. Sus materiales, piezas y ensamblaje pueden pasar por varios países antes de llegar a una tienda.

## Por qué funciona

Cada región se especializa en lo que hace mejor o más barato. El resultado suele ser productos más accesibles y una oferta mucho más variada.

## Dónde se vuelve frágil

Cuando una ruta se bloquea, una fábrica se detiene o un puerto se satura, el efecto se propaga: retrasos, escasez y aumentos de precio lejos del origen del problema.

## Hacia dónde se discute ir

- Diversificar proveedores para depender menos de un solo punto.
- Acercar parte de la producción a los mercados de consumo.
- Mantener reservas de materiales críticos.

No hay una respuesta única: más resiliencia suele costar más, y el equilibrio entre precio y seguridad sigue en debate.`
        },
        {
            id: "ejemplo-culturas-locales",
            title: "Culturas locales en una conversación global",
            category: "Cultura",
            summary: "La música, la gastronomía y las historias de cada región llegan más lejos que nunca, y se mezclan en el camino.",
            author: "Equipo CORO",
            date: "2026-09-29",
            seed: true,
            body:
`Hoy es posible escuchar música tradicional de otro continente, cocinar una receta de otra cultura o seguir a un artista que vive a miles de kilómetros.

## Intercambio y mezcla

De esos encuentros surgen géneros, platos y estilos nuevos. La cultura nunca ha sido estática, y el contacto entre pueblos siempre ha sido una de sus fuentes de creatividad.

## Cuando la mezcla se vuelve problema

- Se pueden perder matices si lo local se adapta solo a lo que el público global espera.
- La apropiación ocurre cuando alguien se beneficia de una tradición sin reconocer ni compensar a quienes la crearon.
- Las expresiones con menos recursos tienen menos oportunidades de ser vistas.

## Una pregunta para la comunidad

¿Qué parte de tu cultura te gustaría que el mundo conociera, y cómo te gustaría que se contara? Compártelo en el Feed.`
        }
    ];


    /* ---------- ELEMENTOS ---------- */

    const grid = document.getElementById("articleGrid");
    const emptyState = document.getElementById("articleEmpty");
    const chipRow = document.getElementById("categoryChips");
    const kindRow = document.getElementById("kindChips");
    const searchInput = document.getElementById("articleSearch");
    const newButton = document.getElementById("newArticleButton");
    const adminNote = document.getElementById("adminNote");
    const readerModal = document.getElementById("readerModal");
    const readerContent = document.getElementById("readerContent");
    const readerClose = document.getElementById("readerClose");
    const editorModal = document.getElementById("editorModal");
    const editorForm = document.getElementById("editorForm");
    const editorTitle = document.getElementById("editorHeading");
    const fTitle = document.getElementById("fTitle");
    const fKind = document.getElementById("fKind");
    const fCategory = document.getElementById("fCategory");
    const fSummary = document.getElementById("fSummary");
    const fBody = document.getElementById("fBody");
    const fVideo = document.getElementById("fVideo");
    const fVideoFile = document.getElementById("fVideoFile");
    const videoFileInfo = document.getElementById("videoFileInfo");
    const MAX_VIDEO_MB = 50;
    const fCover = document.getElementById("fCover");
    const coverPreview = document.getElementById("coverPreview");
    const removeCoverButton = document.getElementById("removeCover");
    const deleteButton = document.getElementById("deleteArticle");
    const cancelButton = document.getElementById("cancelEditor");

    const SB = (CORO.backend && CORO.backend.active && CORO.backend.active()) ? CORO.backend : null;
    let REMOTE = !!SB;
    let ME = null;
    let admin = CORO.isAdmin() || sessionStorage.getItem("coro_is_admin") === "true";

    let activeCategory = "Todos";
    let activeKind = "all";
    let editingId = null;
    let editingCover = "";
    let editingCoverIsNew = false;
    let lastFocus = null;
    let custom = [];          // temas publicados (servidor o navegador)
    let openId = null;
    let stopComments = null;


    /* ---------- DATOS ---------- */

    function rowToLesson(row) {
        return {
            id: row.id,
            title: row.title,
            category: row.category || "Sociedad",
            kind: row.kind || "reportaje",
            summary: row.summary || "",
            body: row.body || "",
            image: row.image || "",
            video: row.video || "",
            author: row.author_name || "Equipo CORO",
            date: row.created_at
        };
    }

    function localCustom() {
        const list = CORO.readJSON(STORAGE_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    function loadArticles() {
        return [...custom, ...SEED_ARTICLES].sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        );
    }

    function findArticle(id) {
        return loadArticles().find((item) => item.id === id);
    }

    function kindOf(article) {
        return KINDS[article.kind] ? article.kind : "reportaje";
    }

    function readingMinutes(body) {
        const words = String(body || "").trim().split(/\s+/).length;
        return Math.max(1, Math.ceil(words / 200));
    }

    function formatDate(iso) {
        const date = new Date(iso);
        return Number.isNaN(date.getTime())
            ? ""
            : date.toLocaleDateString("es", {
                day: "numeric", month: "long", year: "numeric"
            });
    }

    /* Devuelve { type:"iframe"|"video", src } o null a partir de un enlace de video. */
    function parseVideo(url) {
        const value = String(url || "").trim();
        if (!/^https?:\/\//i.test(value)) { return null; }

        let m = value.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
        if (m) {
            return { type: "iframe", src: "https://www.youtube-nocookie.com/embed/" + m[1] };
        }

        m = value.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
        if (m) {
            return { type: "iframe", src: "https://player.vimeo.com/video/" + m[1] };
        }

        if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(value)) {
            return { type: "video", src: value };
        }

        return null;
    }

    async function loadLessons() {
        if (REMOTE) {
            try {
                const rows = await SB.social.listLessons();
                custom = (rows || []).map(rowToLesson);
                return;
            } catch (error) {
                REMOTE = false;
                CORO.toast("Modo sin conexión", "Los temas nuevos se guardarán solo en este navegador.");
            }
        }
        custom = localCustom();
    }


    /* ---------- LISTA ---------- */

    function renderChips() {
        const items = ["Todos", ...CATEGORIES];
        chipRow.innerHTML = "";

        items.forEach((name) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "chip" + (name === activeCategory ? " active" : "");
            button.textContent = name;
            button.setAttribute("aria-pressed", String(name === activeCategory));
            button.addEventListener("click", () => {
                activeCategory = name;
                renderChips();
                renderArticles();
            });
            chipRow.appendChild(button);
        });

        kindRow.innerHTML = "";

        [["all", "✨ Todo"], ...Object.entries(KINDS).map(([k, v]) => [k, v.icon + " " + v.label])]
            .forEach(([key, label]) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "chip" + (key === activeKind ? " active" : "");
                button.textContent = label;
                button.setAttribute("aria-pressed", String(key === activeKind));
                button.addEventListener("click", () => {
                    activeKind = key;
                    renderChips();
                    renderArticles();
                });
                kindRow.appendChild(button);
            });
    }

    function makeCover(article, className) {
        const cover = document.createElement("div");
        cover.className = className;
        cover.dataset.cat = article.category;

        if (article.image) {
            const img = document.createElement("img");
            img.src = article.image;
            img.alt = "";
            img.loading = "lazy";
            cover.appendChild(img);
        } else {
            cover.textContent =
                article.kind && article.kind !== "reportaje"
                    ? KINDS[kindOf(article)].icon
                    : (CATEGORY_ICON[article.category] || "🌐");
            cover.setAttribute("aria-hidden", "true");
        }

        if (kindOf(article) === "video" && className === "article-cover") {
            const play = document.createElement("span");
            play.className = "play-badge";
            play.textContent = "▶";
            play.setAttribute("aria-hidden", "true");
            cover.appendChild(play);
        }

        return cover;
    }

    function renderArticles() {
        const term = searchInput.value.trim().toLowerCase();

        const list = loadArticles().filter((article) => {
            const matchesCategory =
                activeCategory === "Todos" || article.category === activeCategory;
            const matchesKind =
                activeKind === "all" || kindOf(article) === activeKind;
            const matchesText =
                !term ||
                `${article.title} ${article.summary} ${article.body}`
                    .toLowerCase()
                    .includes(term);
            return matchesCategory && matchesKind && matchesText;
        });

        grid.innerHTML = "";
        emptyState.hidden = list.length > 0;

        list.forEach((article) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "article-card";
            card.setAttribute("aria-label", `Abrir tema: ${article.title}`);

            const info = document.createElement("div");
            info.className = "article-info";

            const tag = document.createElement("span");
            tag.className = "tag";
            tag.textContent = article.category.toUpperCase();

            const title = document.createElement("h3");
            title.textContent = article.title;

            const summary = document.createElement("p");
            summary.textContent = article.summary;

            const meta = document.createElement("div");
            meta.className = "article-meta";
            const kind = kindOf(article);
            meta.textContent =
                `${KINDS[kind].icon} ${KINDS[kind].label} · ${article.author} · ${formatDate(article.date)}` +
                (article.body ? ` · ${readingMinutes(article.body)} min` : "");

            info.append(tag, title, summary, meta);
            card.append(makeCover(article, "article-cover"), info);
            card.addEventListener("click", () => openReader(article.id));
            grid.appendChild(card);
        });
    }


    /* ---------- LECTOR ---------- */

    /* Convierte el texto del autor en elementos (nunca en HTML crudo). */
    function renderBody(container, body) {
        let list = null;

        String(body || "").split("\n").forEach((rawLine) => {
            const line = rawLine.trim();

            if (!line) {
                list = null;
                return;
            }

            if (line.startsWith("## ")) {
                list = null;
                const h = document.createElement("h3");
                h.textContent = line.slice(3);
                container.appendChild(h);
                return;
            }

            if (line.startsWith("- ")) {
                if (!list) {
                    list = document.createElement("ul");
                    container.appendChild(list);
                }
                const li = document.createElement("li");
                li.textContent = line.slice(2);
                list.appendChild(li);
                return;
            }

            list = null;
            const p = document.createElement("p");
            p.textContent = line;
            container.appendChild(p);
        });
    }

    function buildMedia(article) {
        const parsed = parseVideo(article.video);
        if (!parsed) { return null; }

        const box = document.createElement("div");
        box.className = "reader-media";

        if (parsed.type === "iframe") {
            const frame = document.createElement("iframe");
            frame.src = parsed.src;
            frame.title = article.title;
            frame.loading = "lazy";
            frame.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen";
            frame.allowFullscreen = true;
            frame.referrerPolicy = "strict-origin-when-cross-origin";
            box.appendChild(frame);
        } else {
            const video = document.createElement("video");
            video.src = parsed.src;
            video.controls = true;
            video.preload = "metadata";
            video.playsInline = true;
            box.appendChild(video);
        }

        return box;
    }


    /* ---------- OPINIONES ---------- */

    function localComments(id) {
        const all = CORO.readJSON("coro_lesson_comments", {});
        return Array.isArray(all[id]) ? all[id] : [];
    }

    function saveLocalComments(id, list) {
        const all = CORO.readJSON("coro_lesson_comments", {});
        all[id] = list;
        CORO.writeJSON("coro_lesson_comments", all);
    }

    async function fetchComments(id) {
        if (REMOTE) {
            try {
                const rows = await SB.social.listLessonComments(id);
                return (rows || []).map((r) => ({
                    id: r.id, author: r.author, name: r.author_name || "Usuario CORO",
                    body: r.body, date: r.created_at
                }));
            } catch (error) {
                return [];
            }
        }
        return localComments(id);
    }

    function buildComment(c) {
        const mine = REMOTE ? (ME && c.author === ME) : c.mine;
        const li = document.createElement("li");
        li.className = "comment";
        li.dataset.id = c.id;

        const avatar = document.createElement("span");
        avatar.className = "comment-avatar" + (mine ? " is-me" : "");
        avatar.textContent = (c.name || "?").trim().charAt(0).toUpperCase();

        const main = document.createElement("div");
        main.className = "comment-main";

        const bubble = document.createElement("div");
        bubble.className = "comment-bubble";
        const who = document.createElement("strong");
        who.className = "comment-author";
        who.textContent = c.name;
        const text = document.createElement("span");
        text.className = "comment-text";
        text.textContent = c.body;
        bubble.append(who, text);

        const meta = document.createElement("div");
        meta.className = "comment-meta";
        const time = document.createElement("span");
        time.textContent = CORO.timeAgo(c.date);
        meta.appendChild(time);

        if (REMOTE && !mine) {
            const rep = document.createElement("button");
            rep.type = "button";
            rep.className = "comment-report";
            rep.textContent = "Reportar";
            rep.addEventListener("click", () => {
                CORO.report({ type: "lesson_comment", id: c.id, excerpt: c.body, author: c.name });
            });
            meta.appendChild(rep);
        }

        if (mine || admin) {
            const del = document.createElement("button");
            del.type = "button";
            del.className = "comment-delete";
            del.textContent = "Eliminar";
            del.addEventListener("click", async () => {
                if (!(await CORO.confirm("¿Eliminar esta opinión?"))) { return; }
                try {
                    if (REMOTE) {
                        await SB.social.deleteLessonComment(c.id);
                    } else {
                        const id = openId;
                        saveLocalComments(id, localComments(id).filter((x) => x.id !== c.id));
                    }
                    li.remove();
                    updateCount();
                } catch (error) {
                    CORO.toast("No se pudo eliminar", "Inténtalo de nuevo.");
                }
            });
            meta.appendChild(del);
        }

        main.append(bubble, meta);
        li.append(avatar, main);
        return li;
    }

    function updateCount() {
        const list = readerContent.querySelector(".comment-list");
        const title = readerContent.querySelector(".opinions-title");
        const empty = readerContent.querySelector(".comment-empty");
        if (!list || !title) { return; }
        const n = list.children.length;
        title.textContent = `💬 Opiniones de la comunidad (${n})`;
        if (empty) { empty.hidden = n > 0; }
    }

    async function buildOpinions(id) {
        const box = document.createElement("section");
        box.className = "opinions";

        const title = document.createElement("h3");
        title.className = "opinions-title";
        box.appendChild(title);

        const form = document.createElement("form");
        form.className = "opinion-form";
        const input = document.createElement("textarea");
        input.maxLength = 500;
        input.rows = 2;
        input.placeholder = "Comparte tu opinión o lo que aprendiste…";
        input.setAttribute("aria-label", "Tu opinión");
        const send = document.createElement("button");
        send.type = "submit";
        send.className = "btn btn-primary";
        send.textContent = "Publicar opinión";
        form.append(input, send);
        box.appendChild(form);

        const list = document.createElement("ul");
        list.className = "comment-list";
        const empty = document.createElement("p");
        empty.className = "comment-empty";
        empty.textContent = "Aún no hay opiniones. ¡Sé la primera persona en comentar!";
        box.append(list, empty);

        const items = await fetchComments(id);
        items.forEach((c) => list.appendChild(buildComment(c)));

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const body = input.value.trim();
            if (!body) { return; }
            send.disabled = true;

            try {
                let entry;
                if (REMOTE) {
                    const row = await SB.social.addLessonComment(id, body);
                    entry = { id: row.id, author: row.author, name: row.author_name || "Usuario CORO", body: row.body, date: row.created_at };
                } else {
                    entry = {
                        id: CORO.makeId("op"), mine: true, body,
                        name: localStorage.getItem("coro_profile_name") || "Tú",
                        date: new Date().toISOString()
                    };
                    saveLocalComments(id, [...localComments(id), entry]);
                }
                if (!list.querySelector(`[data-id="${entry.id}"]`)) {
                    const li = buildComment(entry);
                    li.classList.add("comment-new");
                    list.appendChild(li);
                }
                input.value = "";
                updateCount();
            } catch (error) {
                CORO.toast("No se pudo publicar", "Revisa tu conexión e inténtalo de nuevo.");
            }

            send.disabled = false;
        });

        title.textContent = `💬 Opiniones de la comunidad (${items.length})`;
        empty.hidden = items.length > 0;

        // tiempo real: opiniones de otras personas
        if (REMOTE) {
            stopComments = SB.subscribe("lesson_comments", (payload) => {
                if (openId !== id) { return; }
                if (payload.eventType === "INSERT" && payload.new && payload.new.lesson_id === id) {
                    if (!list.querySelector(`[data-id="${payload.new.id}"]`)) {
                        const r = payload.new;
                        list.appendChild(buildComment({
                            id: r.id, author: r.author, name: r.author_name || "Usuario CORO",
                            body: r.body, date: r.created_at
                        }));
                        updateCount();
                    }
                } else if (payload.eventType === "DELETE" && payload.old) {
                    const li = list.querySelector(`[data-id="${payload.old.id}"]`);
                    if (li) { li.remove(); updateCount(); }
                }
            });
        }

        return box;
    }

    function openReader(id) {
        const article = findArticle(id);

        if (!article) {
            return;
        }

        lastFocus = document.activeElement;
        openId = id;
        if (stopComments) { stopComments(); stopComments = null; }
        readerContent.innerHTML = "";

        const wrap = document.createElement("article");
        wrap.className = "reader";

        const body = document.createElement("div");
        body.className = "sheet-body";

        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = article.category.toUpperCase();

        const title = document.createElement("h2");
        title.id = "readerTitle";
        title.textContent = article.title;

        const kind = kindOf(article);
        const meta = document.createElement("div");
        meta.className = "reader-meta";
        meta.textContent =
            `${KINDS[kind].icon} ${KINDS[kind].label} · Por ${article.author} · ${formatDate(article.date)}` +
            (article.body ? ` · ${readingMinutes(article.body)} min de lectura` : "");

        const lead = document.createElement("p");
        lead.className = "lead";
        lead.textContent = article.summary;

        const text = document.createElement("div");
        renderBody(text, article.body);

        const actions = document.createElement("div");
        actions.className = "reader-actions";

        const shareBtn = document.createElement("button");
        shareBtn.type = "button";
        shareBtn.className = "btn btn-primary";
        shareBtn.textContent = "↗ Compartir";
        shareBtn.addEventListener("click", () => {
            CORO.share({
                title: article.title,
                text: article.summary,
                url: `${location.href.split("#")[0]}#${article.id}`
            });
        });
        actions.appendChild(shareBtn);

        if (admin && !article.seed) {
            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "btn";
            edit.textContent = "✏️ Editar";
            edit.addEventListener("click", () => {
                closeReader(false);
                openEditor(article.id);
            });
            actions.appendChild(edit);
        }

        const media = buildMedia(article);
        const hasVideo = !!media;

        body.append(tag, title, meta, lead);
        if (media) { body.appendChild(media); }
        body.append(text, actions);

        wrap.append(
            // con video, la portada es el propio video; con imagen se muestra completa
            ...(hasVideo ? [] : [makeCover(article, "reader-cover")]),
            body
        );

        readerContent.appendChild(wrap);

        buildOpinions(id).then((section) => {
            if (openId === id) { body.appendChild(section); }
        });

        readerModal.classList.add("active");
        readerModal.setAttribute("aria-labelledby", "readerTitle");
        readerClose.focus();

        history.replaceState(null, "", `#${article.id}`);
    }

    function closeReader(restoreFocus = true) {
        readerModal.classList.remove("active");
        readerContent.innerHTML = "";   // detiene videos
        openId = null;
        if (stopComments) { stopComments(); stopComments = null; }
        history.replaceState(null, "", location.pathname + location.search);

        if (restoreFocus && lastFocus && lastFocus.focus) {
            lastFocus.focus();
        }
    }

    readerClose.addEventListener("click", () => closeReader());

    readerModal.addEventListener("click", (event) => {
        if (event.target === readerModal) {
            closeReader();
        }
    });


    /* ---------- EDITOR (solo administrador) ---------- */

    function renderCoverPreview() {
        coverPreview.innerHTML = "";

        if (editingCover) {
            const img = document.createElement("img");
            img.src = editingCover;
            img.alt = "Vista previa de la imagen";
            coverPreview.appendChild(img);
        }

        coverPreview.hidden = !editingCover;
        removeCoverButton.hidden = !editingCover;
    }

    function syncKindFields() {
        const kind = fKind.value;
        document.getElementById("videoField").hidden = kind !== "video";
        document.getElementById("videoFileField").hidden = kind !== "video" || !REMOTE;
        document.getElementById("coverField").hidden = kind === "reflexion";
        document.getElementById("bodyLabel").textContent =
            kind === "reflexion" ? "Reflexión" : (kind === "reportaje" ? "Reportaje" : "Texto de apoyo (opcional)");
    }

    fKind.addEventListener("change", syncKindFields);

    let pickedVideo = null;

    fVideoFile.addEventListener("change", () => {
        const file = fVideoFile.files[0];
        pickedVideo = null;
        videoFileInfo.textContent = "";

        if (!file) { return; }

        if (!/^video\/(mp4|webm)$/.test(file.type)) {
            CORO.toast("Formato no válido", "Sube un video .mp4 o .webm.");
            fVideoFile.value = "";
            return;
        }

        if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
            CORO.toast("Video muy pesado", `El máximo es ${MAX_VIDEO_MB} MB. Comprímelo o pega un enlace de YouTube.`);
            fVideoFile.value = "";
            return;
        }

        pickedVideo = file;
        videoFileInfo.textContent = `Archivo elegido: ${file.name} (${(file.size / 1048576).toFixed(1)} MB)`;
    });

    function openEditor(id) {
        if (!admin) {
            return;
        }

        lastFocus = document.activeElement;
        editingId = id || null;

        const article = id ? custom.find((item) => item.id === id) : null;

        editorTitle.textContent = article ? "Editar tema" : "Nuevo tema";
        fTitle.value = article ? article.title : "";
        fKind.value = article ? kindOf(article) : "reportaje";
        fCategory.value = article ? article.category : CATEGORIES[0];
        fSummary.value = article ? article.summary : "";
        fBody.value = article ? article.body : "";
        fVideo.value = article ? (article.video || "") : "";
        fVideoFile.value = "";
        pickedVideo = null;
        videoFileInfo.textContent = "";
        fCover.value = "";
        editingCover = article ? (article.image || "") : "";
        editingCoverIsNew = false;
        deleteButton.hidden = !article;

        syncKindFields();
        renderCoverPreview();
        editorModal.classList.add("active");
        fTitle.focus();
    }

    function closeEditor() {
        editorModal.classList.remove("active");
        editingId = null;
        editingCover = "";

        if (lastFocus && lastFocus.focus) {
            lastFocus.focus();
        }
    }

    fCover.addEventListener("change", async () => {
        const file = fCover.files[0];

        if (!file) {
            return;
        }

        try {
            editingCover = await CORO.compressImage(file, 1280, 0.8);
            editingCoverIsNew = true;
            renderCoverPreview();
        } catch (error) {
            CORO.toast("Imagen no válida", "Elige una imagen JPG, PNG o WebP.");
        }

        fCover.value = "";
    });

    removeCoverButton.addEventListener("click", () => {
        editingCover = "";
        editingCoverIsNew = false;
        renderCoverPreview();
    });

    editorForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!admin) {
            return;
        }

        const kind = fKind.value;
        const title = fTitle.value.trim();
        const summary = fSummary.value.trim();
        const body = fBody.value.trim();
        const video = fVideo.value.trim();

        if (title.length < 5) {
            CORO.toast("Falta el título", "Escribe un título de al menos 5 caracteres.");
            fTitle.focus();
            return;
        }

        if (summary.length < 20) {
            CORO.toast("Falta el resumen", "Escribe un resumen de al menos 20 caracteres.");
            fSummary.focus();
            return;
        }

        if ((kind === "reportaje" || kind === "reflexion") && body.length < 80) {
            CORO.toast("Texto muy corto", "El texto debe tener al menos 80 caracteres.");
            fBody.focus();
            return;
        }

        if (kind === "video" && pickedVideo && !REMOTE) {
            CORO.toast("Sin conexión", "Para subir un video necesitas estar conectado a Supabase. Puedes pegar un enlace.");
            return;
        }

        if (kind === "video" && !pickedVideo && !parseVideo(video)) {
            CORO.toast("Enlace de video no válido", "Pega un enlace de YouTube, Vimeo o un archivo .mp4.");
            fVideo.focus();
            return;
        }

        if (kind === "imagen" && !editingCover) {
            CORO.toast("Falta la imagen", "Elige la imagen que quieres publicar.");
            return;
        }

        const submit = editorForm.querySelector("[type=submit]");
        const submitLabel = submit.textContent;
        submit.disabled = true;

        try {
            let image = kind === "reflexion" ? "" : editingCover;
            let videoUrl = kind === "video" ? video : "";

            if (kind === "video" && pickedVideo) {
                submit.textContent = "Subiendo video… (puede tardar)";
                videoUrl = await SB.social.uploadVideo(pickedVideo);
            }

            if (REMOTE) {
                if (image && editingCoverIsNew) {
                    image = await SB.social.uploadImage(image);
                }

                const data = {
                    title, summary, body, kind,
                    category: fCategory.value,
                    image,
                    video: videoUrl
                };

                if (editingId) {
                    await SB.social.updateLesson(editingId, data);
                } else {
                    await SB.social.addLesson(data);
                }

                await loadLessons();

            } else {
                const list = localCustom();
                const name = localStorage.getItem("coro_profile_name") || "Equipo CORO";
                const data = {
                    title, summary, body, kind,
                    category: fCategory.value,
                    image,
                    video: videoUrl
                };

                if (editingId) {
                    const index = list.findIndex((item) => item.id === editingId);
                    if (index >= 0) { list[index] = { ...list[index], ...data }; }
                } else {
                    list.unshift({
                        id: CORO.makeId("tema"), ...data,
                        author: name, date: new Date().toISOString()
                    });
                }

                if (!CORO.writeJSON(STORAGE_KEY, list)) {
                    CORO.toast(
                        "No se pudo guardar",
                        "El almacenamiento del navegador está lleno. Usa una imagen más pequeña."
                    );
                    submit.disabled = false;
                    return;
                }

                custom = list;
            }

            closeEditor();
            renderArticles();
            CORO.toast("Tema guardado", "Ya aparece en la lista.");

        } catch (error) {
            CORO.toast(
                "No se pudo guardar",
                "Revisa tu conexión o que tu cuenta sea de administrador."
            );
        }

        submit.disabled = false;
        submit.textContent = submitLabel;
    });

    deleteButton.addEventListener("click", async () => {
        if (!editingId) {
            return;
        }

        const sure = await CORO.confirm("¿Eliminar este tema? No se puede deshacer.");

        if (!sure) {
            return;
        }

        try {
            if (REMOTE) {
                const gone = custom.find((item) => item.id === editingId);
                await SB.social.deleteLesson(editingId);
                if (gone && gone.video) { SB.social.deleteVideoByUrl(gone.video); }
                await loadLessons();
            } else {
                custom = localCustom().filter((item) => item.id !== editingId);
                CORO.writeJSON(STORAGE_KEY, custom);
            }
        } catch (error) {
            CORO.toast("No se pudo eliminar", "Revisa tu conexión o tus permisos.");
            return;
        }

        closeEditor();
        renderArticles();
        CORO.toast("Tema eliminado", "Se quitó de la lista.");
    });

    cancelButton.addEventListener("click", closeEditor);

    editorModal.addEventListener("click", (event) => {
        if (event.target === editorModal) {
            closeEditor();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            if (editorModal.classList.contains("active")) { closeEditor(); }
            else if (readerModal.classList.contains("active")) { closeReader(); }
        }
    });


    /* ---------- INICIO ---------- */

    CATEGORIES.forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        fCategory.appendChild(option);
    });

    Object.entries(KINDS).forEach(([key, info]) => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = info.icon + " " + info.label;
        fKind.appendChild(option);
    });

    function applyAdminUi() {
        if (admin) {
            newButton.hidden = false;
            adminNote.textContent =
                "Modo administrador: puedes publicar temas (texto, video, imagen o reflexión), editarlos y eliminarlos.";
        } else {
            newButton.hidden = true;
            adminNote.textContent =
                "El equipo de CORO publica los temas y tú puedes dar tu opinión en cada uno.";
        }
    }

    newButton.addEventListener("click", () => openEditor(null));
    searchInput.addEventListener("input", renderArticles);

    async function init() {
        applyAdminUi();
        renderChips();
        renderArticles();

        if (REMOTE) {
            try {
                ME = await SB.userId();
                const profile = await SB.getProfile();
                if (profile && profile.is_admin) {
                    admin = true;
                    try { sessionStorage.setItem("coro_is_admin", "true"); } catch (e) { /* ok */ }
                    applyAdminUi();
                } else if (!CORO.isAdmin()) {
                    admin = false;
                    try { sessionStorage.removeItem("coro_is_admin"); } catch (e) { /* ok */ }
                    applyAdminUi();
                }
            } catch (error) { /* sigue como usuario normal */ }
        }

        await loadLessons();
        renderArticles();

        if (REMOTE) {
            SB.subscribe("lessons", async () => {
                await loadLessons();
                renderArticles();
            });
        }

        // Abrir un tema desde un enlace compartido
        const hashId = decodeURIComponent(location.hash.slice(1));

        if (hashId) {
            openReader(hashId);
        }
    }

    init();
});
