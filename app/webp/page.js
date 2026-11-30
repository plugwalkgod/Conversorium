import WebpTool from './WebpTool';
import { localizedMetadata } from '../../lib/lang-server';

export const generateMetadata = localizedMetadata(
  { title: 'WebP ⇄ PNG, JPG', description: 'Convert WebP to PNG, JPG or video, and images to WebP, without uploading anything.' },
  { title: 'WebP ⇄ PNG, JPG', description: 'Convierte WebP a PNG, JPG o vídeo, e imágenes a WebP, sin subir nada.' },
);

export default function Page() {
  return <WebpTool />;
}
