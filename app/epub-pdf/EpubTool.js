'use client';
import ToolShell from '../../components/ToolShell';
import { ACCENTS } from '../../components/accents';

const SIZES = { en: 'Page size', es: 'Tamaño de página' };
const FONT = { en: 'Font size', es: 'Tamaño de letra' };

const MODES = [
  {
    key: 'epub2pdf', from: 'EPUB', to: 'PDF', title: { en: 'EPUB to PDF', es: 'EPUB a PDF' },
    subtitle: { en: 'Cover, chapters, lists, quotes and images, ready to read or print.', es: 'Portada, capítulos, listas, citas e imágenes, listos para leer o imprimir.' },
    drop: { en: 'Drop your .epub books', es: 'Suelta tus libros .epub' }, accept: '.epub', test: f => /\.epub$/i.test(f.name),
    defaults: { pageSize: 'a4', fontSize: 11 },
    fields: [
      { key: 'pageSize', label: SIZES, type: 'select', options: [['a4', 'A4'], ['a5', { en: 'A5 (compact)', es: 'A5 (compacto)' }], ['carta', { en: 'Letter', es: 'Carta' }]] },
      { key: 'fontSize', label: FONT, type: 'select', num: true, options: [[10, { en: 'Small', es: 'Pequeña' }], [11, { en: 'Normal', es: 'Normal' }], [12.5, { en: 'Large', es: 'Grande' }], [14, { en: 'Extra large', es: 'Muy grande' }]] },
    ],
    run: async (file, o, p) => {
      const { convertEpubToPdf } = await import('../../lib/epub');
      const r = await convertEpubToPdf(file, o, p);
      return { blob: r.blob, name: (r.title || file.name.replace(/\.epub$/i, '')).replace(/[\\/:*?"<>|]+/g, '').trim() + '.pdf' };
    },
  },
  {
    key: 'pdf2epub', from: 'PDF', to: 'EPUB', title: { en: 'PDF to EPUB', es: 'PDF a EPUB' },
    subtitle: { en: 'Extracts the text from the PDF and turns it into an e-book with chapters and a table of contents.', es: 'Saca el texto del PDF y lo convierte en un libro electrónico con capítulos e índice.' },
    drop: { en: 'Drop your .pdf files', es: 'Suelta tus archivos .pdf' }, accept: '.pdf,application/pdf', test: f => /\.pdf$/i.test(f.name) || f.type === 'application/pdf',
    defaults: {}, fields: [],
    note: { en: 'Works with text PDFs. Scanned PDFs (photos of pages) have no text to extract.', es: 'Funciona con PDF de texto. Los PDF escaneados (fotos de páginas) no tienen texto que extraer.' },
    run: async (file, o, p) => (await import('../../lib/pdf2epub')).convertPdfToEpub(file, o, p),
  },
];

export default function EpubTool() {
  return <ToolShell id="epub" accent={ACCENTS.epub} modes={MODES} />;
}
