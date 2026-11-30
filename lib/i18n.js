// Languages: English is the source language in the code; Spanish is applied at display time.
export const LANGS = ['en', 'es'];
export const DEFAULT_LANG = 'en';

export function getLang() {
  if (typeof document !== 'undefined') return document.documentElement.lang === 'es' ? 'es' : 'en';
  return DEFAULT_LANG;
}

// Picks the text for the current language: tr('Hello', 'Hola').
export const tr = (en, es, lang = getLang()) => (lang === 'es' ? es : en);

// Resolves a value that can be a plain string or an { en, es } object.
export const L = (v, lang = getLang()) => (v && typeof v === 'object' && 'en' in v ? (v[lang] ?? v.en) : v);

const ES = {
 "ADMIN_PASSWORD is not set in Vercel.": "Falta configurar ADMIN_PASSWORD en Vercel.",
 "Wrong password.": "Contraseña incorrecta.",
 "Unauthorized": "No autorizado",
 "Storage (Vercel Blob) is not connected.": "Falta conectar el almacenamiento (Vercel Blob).",
 "Could not save: ": "No se pudo guardar: ",
 "No image was received.": "No llegó ninguna imagen.",
 "Unsupported format. Use PNG, JPG, WebP, SVG or GIF.": "Formato no admitido. Usa PNG, JPG, WebP, SVG o GIF.",
 "The image is larger than 4 MB.": "La imagen pesa más de 4 MB.",
 "Sending…": "Enviando…",
 "Server error": "Error del servidor",
 "Could not analyze the link": "No se pudo analizar el enlace",
 "Could not process the image.": "No se pudo procesar la imagen.",
 "Downloading…": "Descargando…",
 "Processing with ffmpeg…": "Procesando con ffmpeg…",
 "yt-dlp did not produce any file.": "yt-dlp no generó ningún archivo.",
 "ffmpeg failed: ": "ffmpeg falló: ",
 "Request too large": "Petición demasiado grande",
 "Origin not allowed": "Origen no permitido",
 "File not available": "Archivo no disponible",
 "yt-dlp is not installed. Run: pip install -U yt-dlp": "yt-dlp no está instalado. Ejecuta: pip install -U yt-dlp",
 "Invalid URL": "URL no válida",
 "ffmpeg is not installed (it is needed to merge and convert).": "ffmpeg no está instalado (hace falta para unir y convertir).",
 "Invalid mode": "Modo no válido",
 "Invalid quality": "Calidad no válida",
 "Invalid format": "Formato no válido",
 "ffmpeg is not installed on the server.": "ffmpeg no está instalado en el servidor.",
 "Invalid target format": "Formato de destino no válido",
 "Empty or too large file": "Archivo vacío o demasiado grande",
 "Converting to ": "Convirtiendo a ",
 "Could not load ": "No se pudo cargar ",
 "Could not load the MP3 encoder.": "No se pudo cargar el codificador MP3.",
 "Decoding…": "Decodificando…",
 "Could not create the image.": "No se pudo generar la imagen.",
 "Your browser cannot record video (MediaRecorder). Try Chrome, Edge or Firefox.": "Tu navegador no puede grabar vídeo (MediaRecorder). Prueba con Chrome, Edge o Firefox.",
 "Reading frames…": "Leyendo fotogramas…",
 "Recording video…": "Grabando vídeo…",
 "Could not extract the audio: the file has no audio track or your browser does not support it.": "No se pudo extraer el audio: el archivo no tiene pista de audio o tu navegador no la soporta.",
 "Your browser cannot record video. Use Chrome or Edge.": "Tu navegador no puede grabar vídeo. Usa Chrome o Edge.",
 "Loading video…": "Cargando vídeo…",
 "Could not read this file as a video.": "No se pudo leer este archivo como vídeo.",
 "Your browser does not allow video capture. Use Chrome, Edge or Firefox.": "Tu navegador no permite capturar vídeo. Usa Chrome, Edge o Firefox.",
 "The file has no video track.": "El archivo no tiene pista de vídeo.",
 "Recording…": "Grabando…",
 "No audio left: you have cut everything.": "No queda audio: has cortado todo.",
 "Encoding WAV…": "Codificando WAV…",
 "Encoding MP3…": "Codificando MP3…",
 "Loading audio…": "Cargando audio…",
 "Section restored: adjust it and remove it again, or leave it as is.": "Zona recuperada: ajústala y vuelve a quitarla, o déjala así.",
 "Loading image…": "Cargando imagen…",
 "Composing sticker…": "Componiendo sticker…",
 "Adjusting size (max. 100 KB)…": "Ajustando peso (máx. 100 KB)…",
 "Your browser cannot create WebP images. Use Chrome or Edge.": "Tu navegador no puede crear imágenes WebP. Usa Chrome o Edge.",
 "Could not download ": "No se pudo descargar ",
 "Downloading ffmpeg (first time only)… ": "Descargando ffmpeg (solo la primera vez)… ",
 "Loading ffmpeg…": "Cargando ffmpeg…",
 "Starting ffmpeg…": "Iniciando ffmpeg…",
 "Preparing file…": "Preparando archivo…",
 "Converting with ffmpeg… ": "Convirtiendo con ffmpeg… ",
 "Encoding WebP…": "Codificando WebP…",
 "Your browser cannot create WebP. Use a recent Chrome, Edge or Firefox.": "Tu navegador no puede crear WebP. Usa Chrome, Edge o Firefox reciente.",
 "Creating video… ": "Creando vídeo… ",
 "Loading the background remover (first time only, ~45 MB)…": "Cargando el quitafondos (solo la primera vez, ~45 MB)…",
 "Downloading model… ": "Descargando modelo… ",
 "Removing the background…": "Quitando el fondo…",
 "Detecting the subject…": "Detectando el primer plano…",
 "My pack": "Mi pack",
 "A pack holds up to 30 stickers: the first 30 were included.": "Un pack admite máximo 30 stickers: he incluido los 30 primeros.",
 "Extracting audio…": "Extrayendo audio…",
 "Decoding ": "Decodificando ",
 "Done": "Listo",
 "ffmpeg could not create the video.": "ffmpeg no pudo crear el vídeo.",
 "ffmpeg could not handle this file: it will be recorded in real time.": "ffmpeg no pudo con este archivo: se grabará en tiempo real.",
 "File too large for ffmpeg in the browser: it will be recorded in real time.": "Archivo muy grande para ffmpeg en el navegador: se grabará en tiempo real.",
 "ffmpeg exited with code ": "ffmpeg terminó con código ",
 "Preparing…": "Preparando…",
 "Not a valid EPUB (META-INF/container.xml is missing)": "No es un EPUB válido (falta META-INF/container.xml)",
 "The OPF file was not found inside the EPUB": "No se encontró el archivo OPF dentro del EPUB",
 "The referenced OPF file does not exist inside the EPUB": "El archivo OPF referenciado no existe dentro del EPUB",
 "The EPUB has no chapters in its spine": "El EPUB no tiene capítulos en su spine",
 "Reading file…": "Leyendo archivo…",
 "Analyzing EPUB structure…": "Analizando estructura EPUB…",
 "Loading cover…": "Cargando portada…",
 "Converting chapter ": "Convirtiendo capítulo ",
 "Adding page numbers…": "Añadiendo numeración…",
 "Loading PDF reader…": "Cargando lector de PDF…",
 "Reading page ": "Leyendo página ",
 "This PDF has no selectable text (it looks scanned), so it cannot be converted.": "Este PDF no tiene texto seleccionable (parece escaneado), así que no se puede convertir.",
 "Creating the EPUB…": "Creando el EPUB…",
 "Compressing…": "Comprimiendo…",
 "Creating the Word document…": "Creando el documento de Word…",
 "Could not load the Word reader.": "No se pudo cargar el lector de Word.",
 "Could not load the Word reader (check your connection).": "No se pudo cargar el lector de Word (revisa tu conexión).",
 "Loading Word reader…": "Cargando lector de Word…",
 "Reading the document…": "Leyendo el documento…",
 "Converting chapter 1 of 1…": "Convirtiendo capítulo 1 de 1…",
 "Laying out the PDF…": "Maquetando el PDF…",
 "Could not read the configuration": "No se pudo leer la configuración",
 "Waiting…": "Esperando…",
 "Processing…": "Procesando…",
 "Error converting": "Error al convertir",
 "Error": "Error"
};
const RULES = [["^Converting chapter (\\d+) of (\\d+)…$", "Convirtiendo capítulo $1 de $2…"], ["^Reading page (\\d+) of (\\d+)…$", "Leyendo página $1 de $2…"], ["^Decoding (\\d+)/(\\d+)…$", "Decodificando $1/$2…"]].map(([re, out]) => [new RegExp(re), out]);
const PREFIXES = Object.keys(ES).filter(k => k.endsWith(' ')).sort((a, b) => b.length - a.length);

// Resolves every { en, es } value inside an object or array (functions are left as they are).
export function deepL(v, lang = getLang()) {
  if (Array.isArray(v)) return v.map(x => deepL(x, lang));
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    const keys = Object.keys(v);
    if (keys.length === 2 && 'en' in v && 'es' in v) return v[lang];
    return Object.fromEntries(keys.map(k => [k, deepL(v[k], lang)]));
  }
  return v;
}

// Translates a runtime message (progress, error or notice) produced by the converters.
export function msg(text, lang = getLang()) {
  if (lang !== 'es' || !text) return text;
  if (ES[text]) return ES[text];
  for (const [re, out] of RULES) if (re.test(text)) return text.replace(re, out);
  for (const p of PREFIXES) if (text.startsWith(p)) return ES[p] + text.slice(p.length);
  return text;
}
