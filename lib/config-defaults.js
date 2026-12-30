// Default texts for the home page and tools, in English and Spanish.
// The admin panel can override any of them; saved values are merged on top of these.
const SITE_TEXT = {
  en: {
    badge: 'Nothing is uploaded · 100% in your browser',
    heroTitle: 'Convert your files',
    heroHighlight: 'without them leaving your device',
    heroText: 'Books, documents, images, audio, video and stickers. Pick a tool, drop your files and you are done.',
    footer: '© 2026 Conversorium · Free and private · Your files never leave your device',
  },
  es: {
    badge: 'Sin subir nada · 100 % en tu navegador',
    heroTitle: 'Convierte tus archivos',
    heroHighlight: 'sin que salgan de tu equipo',
    heroText: 'Libros, documentos, imágenes, audio, vídeo y stickers. Elige una herramienta, suelta tus archivos y listo.',
    footer: '© 2026 Conversorium · Gratis y privado · Tus archivos no salen de tu dispositivo',
  },
};

const TOOL_TEXT = {
  epub: {
    en: { title: 'EPUB ⇄ PDF', desc: 'Turn your e-books into PDF with cover, chapters and images.', descRev: 'Turn a PDF into an EPUB e-book with chapters and a table of contents.' },
    es: { title: 'EPUB ⇄ PDF', desc: 'Convierte tus libros electrónicos en PDF con portada, capítulos e imágenes.', descRev: 'Convierte un PDF en un libro electrónico EPUB con capítulos e índice.' },
  },
  word: {
    en: { title: 'PDF ⇄ Word', desc: 'Turn your PDFs into editable Word documents, with headings and paragraphs.', descRev: 'Turn your Word documents (.docx) into PDF, with headings, lists and images.' },
    es: { title: 'PDF ⇄ Word', desc: 'Convierte tus PDF en documentos de Word editables, con títulos y párrafos.', descRev: 'Pasa tus documentos de Word (.docx) a PDF, con títulos, listas e imágenes.' },
  },
  webp: {
    en: { title: 'WebP ⇄ PNG, JPG', desc: 'Turn your WebP files into PNG or JPG, and animated WebP into video.', descRev: 'Turn your PNG and JPG files into WebP: lighter, same quality.' },
    es: { title: 'WebP ⇄ PNG, JPG', desc: 'Pasa tus WebP a PNG o JPG, y los WebP animados a vídeo.', descRev: 'Convierte tus PNG y JPG en WebP, más ligero y con la misma calidad.' },
  },
  webm: {
    en: { title: 'Audio & video', desc: 'Extract the audio as MP3 or WAV, trim it with the editor or convert video to MP4.' },
    es: { title: 'Audio y vídeo', desc: 'Extrae el audio en MP3 o WAV, recórtalo con el editor o convierte el vídeo a MP4.' },
  },
  subs: {
    en: { title: 'Subtitles', desc: 'Transcribe audio or video with AI, pick a caption template and export the video, SRT or text.' },
    es: { title: 'Subtítulos', desc: 'Transcribe audio o vídeo con IA, elige una plantilla y exporta el vídeo, el SRT o el texto.' },
  },
  bg: {
    en: { title: 'Remove background', desc: 'Remove the background of your photos with AI and fine-tune the result as you watch.' },
    es: { title: 'Quitar fondo', desc: 'Elimina el fondo de tus fotos con IA y ajusta el resultado viéndolo al momento.' },
  },
  url: {
    en: { title: 'Download from URL', desc: 'Download video or audio from YouTube and other sites using the server on your computer.' },
    es: { title: 'Descargar desde URL', desc: 'Descarga vídeo o audio de YouTube y otras webs usando el servidor de tu ordenador.' },
  },
  sticker: {
    en: { title: 'WhatsApp stickers', desc: 'Create 512×512 stickers, remove the background with AI and download packs ready to import.' },
    es: { title: 'Stickers de WhatsApp', desc: 'Crea stickers de 512×512, quita el fondo con IA y descarga packs listos para importar.' },
  },
};

export const TOOL_IDS = ['epub', 'word', 'webp', 'webm', 'subs', 'bg', 'sticker', 'url'];

export const DEFAULT_CONFIG = {
  site: { heroImage: '', showPrivacy: true, en: SITE_TEXT.en, es: SITE_TEXT.es },
  tools: Object.fromEntries(TOOL_IDS.map(id => [id, { visible: id !== 'url', image: '', en: TOOL_TEXT[id].en, es: TOOL_TEXT[id].es }])),
};

const SITE_KEYS = Object.keys(SITE_TEXT.en);
const copyStrings = (target, src, keys) => { for (const k of keys) if (src && typeof src[k] === 'string') target[k] = src[k]; };

// Merges a saved configuration on top of the defaults.
// Older configurations stored the texts flat and only in Spanish: those become the Spanish texts.
export function mergeConfig(saved) {
  const c = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  if (!saved || typeof saved !== 'object') return c;
  const s = saved.site;
  if (s && typeof s === 'object') {
    if (typeof s.heroImage === 'string') c.site.heroImage = s.heroImage;
    if (typeof s.showPrivacy === 'boolean') c.site.showPrivacy = s.showPrivacy;
    copyStrings(c.site.es, s, SITE_KEYS); // legacy flat (Spanish) fields
    copyStrings(c.site.en, s.en, SITE_KEYS);
    copyStrings(c.site.es, s.es, SITE_KEYS);
  }
  if (saved.tools && typeof saved.tools === 'object') {
    for (const id of TOOL_IDS) {
      const t = saved.tools[id]; if (!t || typeof t !== 'object') continue;
      if (typeof t.visible === 'boolean') c.tools[id].visible = t.visible;
      if (typeof t.image === 'string') c.tools[id].image = t.image;
      const keys = Object.keys(TOOL_TEXT[id].en);
      copyStrings(c.tools[id].es, t, keys); // legacy flat (Spanish) fields
      copyStrings(c.tools[id].en, t.en, keys);
      copyStrings(c.tools[id].es, t.es, keys);
    }
  }
  return c;
}
