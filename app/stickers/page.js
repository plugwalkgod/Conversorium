import StickerTool from './StickerTool';
import { localizedMetadata } from '../../lib/lang-server';

export const generateMetadata = localizedMetadata(
  { title: 'WhatsApp stickers', description: 'Create WhatsApp stickers and remove the background of your images, for free.' },
  { title: 'Stickers de WhatsApp', description: 'Crea stickers de WhatsApp y quita el fondo de tus imágenes, gratis.' },
);

export default function Page() {
  return <StickerTool />;
}
