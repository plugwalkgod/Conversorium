import EpubTool from './EpubTool';
import { localizedMetadata } from '../../lib/lang-server';

export const generateMetadata = localizedMetadata(
  { title: 'EPUB ⇄ PDF', description: 'Convert EPUB to PDF and PDF to EPUB for free, without uploading your files.' },
  { title: 'EPUB ⇄ PDF', description: 'Convierte EPUB a PDF y PDF a EPUB gratis, sin subir tus archivos.' },
);

export default function Page() {
  return <EpubTool />;
}
