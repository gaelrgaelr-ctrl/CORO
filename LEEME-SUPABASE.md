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
