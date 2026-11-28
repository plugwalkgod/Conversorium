<p align="center">
  <img src="docs/banners/conversorium.svg" alt="Conversorium" width="100%">
</p>

<p align="center">
  <a href="https://conversorium.vercel.app"><b>Abrir Conversorium →</b></a>
</p>

Conversorium es una web para convertir y editar archivos: libros, documentos, imágenes, audio, vídeo y stickers.

Todo el trabajo lo hace tu navegador. Los archivos no se suben a ningún servidor, así que puedes usarla con documentos privados. No hace falta registrarse, no hay marcas de agua y no hay límite de archivos.

Lo mejor es probarla con un archivo tuyo.

---

<img src="docs/banners/epub-pdf.svg" alt="EPUB ⇄ PDF" width="100%">

### EPUB ⇄ PDF

- **EPUB → PDF.** Mantiene la portada, el título, el autor, los capítulos, las listas, las citas y las imágenes (JPG, PNG y WebP). Puedes elegir el tamaño de página (A4, A5 o Carta) y el de la letra. Admite varios libros a la vez.
- **PDF → EPUB.** Extrae el texto, detecta los títulos y crea un libro con capítulos e índice, listo para un lector electrónico.

Los PDF escaneados (fotos de páginas) no tienen texto que extraer.

---

<img src="docs/banners/pdf-word.svg" alt="PDF ⇄ Word" width="100%">

### PDF ⇄ Word

- **PDF → Word (.docx).** Convierte el texto en un documento editable, con estilos de título y párrafos, y respeta los saltos de página si lo pides.
- **Word → PDF.** Convierte archivos .docx con títulos, listas, citas e imágenes, y numera las páginas.

Se conserva el contenido y la estructura; el diseño exacto (columnas o fuentes concretas) puede variar.

---

<img src="docs/banners/webp.svg" alt="WebP ⇄ PNG, JPG" width="100%">

### WebP ⇄ PNG, JPG

- **WebP → PNG o JPG**, y los **WebP animados → vídeo**.
- **PNG o JPG → WebP**, con cuatro niveles de calidad para ganar espacio sin perder nitidez.

---

<img src="docs/banners/audio-video.svg" alt="Audio y vídeo" width="100%">

### Audio y vídeo

- Extrae el audio de un vídeo en **MP3** (128, 192 o 320 kbps) o **WAV**.
- **Editor de audio** con la onda a la vista. Seleccionas un trozo arrastrando, ajustas los bordes con tiradores y lo quitas; el resto se une solo. Las zonas eliminadas quedan marcadas y puedes recuperarlas.
- Fundido de entrada y de salida, y opción de **unir varios audios** en uno.
- Convierte vídeo a **MP4** (H.264 y AAC) con ffmpeg, sin esperar a que el vídeo se reproduzca entero.

---

<img src="docs/banners/quitar-fondo.svg" alt="Quitar fondo" width="100%">

### Quitar fondo

- Quita el fondo de una foto con IA, ejecutada en tu propio navegador.
- **Comparador**: arrastras una línea sobre la imagen para ver el antes y el después.
- **Ajustes al momento**: umbral, dureza del borde, expandir o contraer, y suavizado.
- **Por color**: eliges el color del fondo con un cuentagotas (por ejemplo, el negro de una foto nocturna) y ajustas la tolerancia. Se puede combinar con la IA.
- Descarga en PNG transparente, o con fondo blanco, negro o del color que elijas, a la resolución original.

La primera vez se descarga el modelo (unos 45 MB). Después funciona sin esperas.

---

<img src="docs/banners/stickers.svg" alt="Stickers de WhatsApp" width="100%">

### Stickers de WhatsApp

- Convierte imágenes en stickers de **512 × 512** y menos de **100 KB**, el formato que pide WhatsApp.
- Opciones: quitar el fondo, ajuste (entera o rellenar), forma (original, redondeada o círculo) y contorno blanco.
- Descarga los stickers sueltos o en un **pack .zip** de hasta 30, con icono, nombre y autor.

---

<img src="docs/banners/descargar-url.svg" alt="Descargar desde URL" width="100%">

### Descargar desde URL (opcional)

Descarga vídeo o audio de YouTube y otras webs con [yt-dlp](https://github.com/yt-dlp/yt-dlp). No puede funcionar dentro de un navegador, así que usa un pequeño servidor que se ejecuta en tu ordenador (`servidor.py`). En la web pública está desactivada por defecto.

```bash
# Requisitos: Python 3, ffmpeg y yt-dlp
pip install -U yt-dlp
python servidor.py
```

Descarga solo contenido tuyo, de licencia libre o con permiso, y respeta las condiciones de cada sitio.

---

## Cómo está hecho

- [Next.js](https://nextjs.org) y [Tailwind CSS](https://tailwindcss.com), publicado en [Vercel](https://vercel.com).
- Conversiones en el navegador con [JSZip](https://stuk.github.io/jszip/), [jsPDF](https://github.com/parallax/jsPDF), [pdf.js](https://mozilla.github.io/pdf.js/), [mammoth.js](https://github.com/mwilliamson/mammoth.js), [lamejs](https://github.com/zhuker/lamejs) y [ffmpeg.wasm](https://ffmpegwasm.netlify.app).
- Quitafondos con [Transformers.js](https://huggingface.co/docs/transformers.js) y el modelo [RMBG-1.4](https://huggingface.co/briaai/RMBG-1.4).
- Panel de administración protegido con contraseña, con los ajustes guardados en Vercel Blob. Desde él se pueden mostrar u ocultar herramientas y cambiar textos e imágenes de la portada.

### Ejecutarlo en tu ordenador

```bash
git clone https://github.com/plugwalkgod/Conversorium.git
cd Conversorium
npm install
npm run dev
```

Para usar el panel de administración, define las variables `ADMIN_PASSWORD` y `BLOB_READ_WRITE_TOKEN`. Las herramientas de conversión funcionan sin ellas.

## Licencia

El código de Conversorium está publicado con la [licencia MIT](LICENSE): puedes usarlo, modificarlo y distribuirlo libremente, también en proyectos comerciales, siempre que mantengas el aviso de copyright.

Las librerías y modelos que se cargan desde fuera tienen sus propias licencias. En concreto, el modelo **RMBG-1.4** solo permite el uso gratuito sin fines comerciales. Si quieres usar el quitafondos con fines comerciales, cámbialo por un modelo con licencia abierta o consigue una licencia de [BRIA AI](https://bria.ai).
