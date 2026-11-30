'use client';
import ToolShell from '../../components/ToolShell';
import { ACCENTS } from '../../components/accents';

const SIZES = { en: 'Page size', es: 'Tamaño de página' };
const LETTER = { en: 'Letter', es: 'Carta' };

const MODES = [
  {
    key: 'pdf2docx', from: 'PDF', to: 'Word', title: { en: 'PDF to Word', es: 'PDF a Word' },
    subtitle: { en: 'Extracts the text from the PDF into an editable Word document, with headings and paragraphs.', es: 'Saca el texto del PDF y lo convierte en un documento de Word editable, con títulos y párrafos.' },
    drop: { en: 'Drop your .pdf files', es: 'Suelta tus archivos .pdf' }, accept: '.pdf,application/pdf', test: f => /\.pdf$/i.test(f.name) || f.type === 'application/pdf',
    defaults: { keepPages: true, pageSize: 'a4' },
    fields: [
      { key: 'pageSize', label: SIZES, type: 'select', options: [['a4', 'A4'], ['carta', LETTER]] },
      { key: 'keepPages', label: { en: 'Keep the page breaks of the PDF', es: 'Respetar los saltos de página del PDF' }, type: 'check' },
    ],
    note: { en: 'Text, headings and paragraphs are kept. Images and tables in the PDF are not, and scanned PDFs have no text to extract.', es: 'Se conserva el texto, los títulos y los párrafos. Las imágenes y tablas del PDF no se pasan, y los PDF escaneados no tienen texto que extraer.' },
    run: async (file, o, p) => (await import('../../lib/word')).pdfToDocx(file, o, p),
  },
  {
    key: 'docx2pdf', from: 'Word', to: 'PDF', title: { en: 'Word to PDF', es: 'Word a PDF' },
    subtitle: { en: 'Turns your .docx documents into PDF with headings, lists, quotes and images.', es: 'Convierte tus documentos .docx en PDF con títulos, listas, citas e imágenes.' },
    drop: { en: 'Drop your .docx files', es: 'Suelta tus archivos .docx' }, accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    test: f => /\.docx$/i.test(f.name),
    defaults: { pageSize: 'a4', fontSize: 11 },
    fields: [
      { key: 'pageSize', label: SIZES, type: 'select', options: [['a4', 'A4'], ['a5', 'A5'], ['carta', LETTER]] },
      { key: 'fontSize', label: { en: 'Font size', es: 'Tamaño de letra' }, type: 'select', num: true, options: [[10, { en: 'Small', es: 'Pequeña' }], [11, { en: 'Normal', es: 'Normal' }], [12.5, { en: 'Large', es: 'Grande' }]] },
    ],
    note: { en: '.docx only (Word 2007 or later). Content and structure are kept; the exact layout (columns, margins, fonts) may change.', es: 'Solo .docx (Word 2007 o posterior). Se conservan el contenido y la estructura; el diseño exacto (columnas, márgenes, fuentes) puede variar.' },
    run: async (file, o, p) => (await import('../../lib/word')).docxToPdf(file, o, p),
  },
];

export default function WordTool() {
  return <ToolShell id="word" accent={ACCENTS.word} modes={MODES} />;
}
