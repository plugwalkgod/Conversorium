import WordTool from './WordTool';
import { localizedMetadata } from '../../lib/lang-server';

export const generateMetadata = localizedMetadata(
  { title: 'PDF ⇄ Word', description: 'Convert PDF to Word and Word to PDF for free, without uploading your files.' },
  { title: 'PDF ⇄ Word', description: 'Convierte PDF a Word y Word a PDF gratis, sin subir tus archivos.' },
);

export default function Page() {
  return <WordTool />;
}
