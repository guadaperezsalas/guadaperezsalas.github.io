# Portfolio — Guadalupe Pérez Salas

Sitio publicado en https://guadaperezsalas.github.io/

## Cómo editar
- **Textos y proyectos:** `index.html`. Buscá los comentarios `EDITAR`.
- **Curriculum:** `cv.html` (tiene botón "Descargar PDF" que arma una versión lista para imprimir).
- **Colores y tipografía:** las variables al inicio de `assets/style.css`.
- **Animaciones, menú y mazos de piezas:** `assets/main.js` (no hace falta tocarlo).
- **Foto:** subí `assets/foto.jpg` y seguí la indicación en "Sobre mí".
- **Piezas de redes:** guardá los archivos en `assets/redes/<marca>/` con estos nombres: `post-01.jpg`, `post-02.jpg`… (publicaciones), `historia-1.jpg`… (historias; si una historia es video, `historia-N.mp4` con su portada `historia-N.jpg`) y `reel-<nombre>.mp4` con su portada `reel-<nombre>.jpg` (videos). Después corré `ruby herramientas/armar-redes.rb` desde la carpeta del proyecto y la sección se arma sola. El nombre y rubro de cada marca, su Instagram, si lleva publicaciones (`posts: true`) y los títulos de los videos están al principio de ese archivo. Las marcas sin piezas no se muestran en el sitio publicado. La carpeta `herramientas/` no hace falta subirla a GitHub.
- **Reels:** subilos a `assets/videos/` (mp4, idealmente menos de 10 MB) y reemplazá cada recuadro por `<video class="reel" src="assets/videos/archivo.mp4" muted loop playsinline controls></video>`.
- **Testimonios:** la sección está lista pero oculta; se activa cuando tengas comentarios reales.
- **Fuentes de marca:** copiá Kiona y Garet en `assets/fonts/` (ver comentario en `style.css`).

Cada cambio que se guarda en la rama `main` se publica solo en 1–2 minutos.
