# CORO con servidor real (Supabase)

1. En tu panel de Supabase abre **SQL Editor → New query**.
2. Pega todo el contenido de `supabase/schema.sql` y pulsa **Run**. Debe decir "Success".
3. Abre `pages/registro.html` (desde un servidor, p. ej. Netlify o `python -m http.server`), crea una cuenta y entra.
4. Crea una segunda cuenta en otro navegador (o ventana privada) para probar amigos y mensajes.

La URL y la clave pública están en `js/config.js`. Si dejas esos dos valores vacíos, CORO funciona en modo local (sin servidor).
Nunca pongas la clave `service_role` ni la contraseña de la base de datos en el código.

## Parte 2: publicaciones, comentarios, likes, Pensamientos y comunidades compartidos

1. En **SQL Editor → New query** pega todo `supabase/schema-social.sql` y pulsa **Run** (se puede repetir sin problema).
2. Recarga la página: el Feed, Pensamientos y Comunidades ahora guardan todo en el servidor y lo ven todas las personas.
3. Las imágenes de las publicaciones se guardan en Storage (bucket público `post-images`).
4. Si el SQL aún no se ha ejecutado, esas secciones siguen funcionando en modo local (solo en ese navegador) y avisan con un mensaje.
5. Las publicaciones de ejemplo del Feed y los pensamientos marcados «Ejemplo» siguen siendo demostrativos y no se guardan en el servidor.


## Parte 3 · Aprendemos (temas, videos y opiniones)

El apartado **Aprendemos** (antes Globalización) usa dos tablas nuevas, `lessons` y `lesson_comments`. Ya vienen dentro de `schema-social.sql`:
si ya corriste ese archivo antes, **vuelve a correrlo completo** (se puede repetir sin problema).

Para ser **administrador** (poder publicar temas):
1. Supabase → **Table Editor** → tabla `profiles`.
2. Busca tu fila (tu nombre) y marca la columna `is_admin` como `true`. Guarda.
3. Cierra sesión y vuelve a entrar en CORO. Verás el botón "Nuevo tema".

Solo las cuentas con `is_admin = true` pueden publicar o borrar temas; cualquier persona con sesión puede opinar.


## Parte 4 · Moderación, avisos y videos propios

Todo viene dentro de `schema-social.sql`: **vuelve a correrlo completo** en Supabase → SQL Editor (se puede repetir sin problema).

- **Reportar:** cualquier persona puede reportar publicaciones, comentarios, Pensamientos y opiniones de Aprendemos. Los reportes los ve solo el admin.
- **Moderación (solo admin):** aparece en el menú con el número de reportes pendientes. Para cada reporte puedes "Ver contenido actual", "Eliminar contenido" o "Descartar reporte".
- **Avisos:** te llega una notificación cuando alguien da me gusta o comenta algo tuyo. Solo se reciben mientras tienes CORO abierto.
- **Videos propios:** en Aprendemos → Nuevo tema → Video, puedes subir un .mp4 o .webm de hasta 50 MB. Si Supabase rechaza el archivo por tamaño, revisa en Supabase → Storage → Settings que el límite global sea de 50 MB o más.



## Parte 5 — Traducción con IA de publicaciones nuevas (náhuatl y maya yucateco)

1. Ejecuta de nuevo `schema-social.sql` en el SQL Editor (crea la caché y el límite diario).
2. Supabase → Edge Functions → Deploy a new function → Via Editor → nombre `translate` → pega el contenido de `translate-index.ts` → Deploy.
3. Supabase → Edge Functions → Secrets → agrega `ANTHROPIC_API_KEY` con tu clave de console.anthropic.com. La clave solo vive ahí.
4. Sube `Coro-sitio.zip` a Netlify.

Qué hace: cuando alguien con cuenta ve una publicación nueva en náhuatl o maya, la página pide la traducción a la función; se guarda para que cada texto se traduzca una sola vez. Límite: 150 traducciones nuevas por persona al día. Está marcada como experimental. Las demás lenguas indígenas siguen mostrando el texto original.


---

## PARTE 6 · CORO como APP + chat de apoyo, ideas y equipos

### 6.1 Instalar CORO como app (no hay que hacer nada en el código)
Cuando la página esté publicada con **https** (Netlify ya lo da):
- **Android (Chrome):** abre la página → botón **"Instalar app"** del menú, o ⋮ → *Instalar aplicación*.
- **iPhone (Safari):** botón *Compartir* → *Añadir a pantalla de inicio*.
Queda un ícono de CORO en el celular que se abre sin barra del navegador.
> Para una app de tienda (Google Play) se puede empaquetar esta misma página en pwabuilder.com. No es necesario para usarla.

### 6.2 Tablas nuevas en Supabase
1. Supabase → **SQL Editor** → *New query*.
2. Pega **todo** `supabase/schema-social.sql` (o solo la parte final "APP: lluvia de ideas…") → **Run**.
   Crea: `ideas`, `idea_votes`, `equipment_requests` (datos privados), `chat_usage` y la función **borrar mi cuenta**.

### 6.3 Chat de apoyo "Cora" (usa la MISMA función de traducción)
1. Supabase → **Edge Functions** → abre la función que ya tienes (la de traducción).
2. Borra el código y pega el nuevo `supabase/functions/translate/index.ts` → **Deploy**.
3. Verifica que **Verify JWT** siga apagado (igual que antes).
No hace falta otra clave: usa el mismo secreto `ANTHROPIC_API_KEY`. Límite: 80 mensajes de chat por persona al día.
Sin servidor, Cora responde en "modo básico" y **siempre** muestra los teléfonos de ayuda si detecta una crisis.

### 6.4 Especialistas reales
Abre `js/help-data.js` y agrega, en `specialists`, a las personas profesionales que **hayan aceptado** aparecer (hay un ejemplo comentado).
Los teléfonos ya incluidos son servicios públicos: Línea de la Vida 800 911 2000, SAPTEL 55 5259 8121, Atención psicológica UNAM 55 5025 0855 y 911.

### 6.5 Seguridad
El archivo `_headers` activa en Netlify: HTTPS obligatorio, bloqueo de sitios no autorizados (CSP), protección anti-clickjacking y permisos mínimos.
Si algún día agregas un servicio externo nuevo, agrégalo también en la línea `Content-Security-Policy` de `_headers`.

### 6.6 Ver las solicitudes de equipos (admin)
Supabase → **Table Editor** → `equipment_requests`. Cambia la columna `status` (nuevo → en revision → aprobado → entregado).

## Parte 7 — Pizarrón de ideas
Para que el pizarrón (notas y dibujos de pixeles) se guarde para toda la comunidad:
1. Supabase → **SQL Editor** → **New query**.
2. Pega todo el contenido de `supabase/pizarron.sql` y toca **Run** (debe decir Success).
Sin este paso el pizarrón funciona, pero solo guarda en el dispositivo de cada persona.
