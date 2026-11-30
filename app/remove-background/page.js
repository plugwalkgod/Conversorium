import BgTool from './BgTool';
import { localizedMetadata } from '../../lib/lang-server';

export const generateMetadata = localizedMetadata(
  { title: 'Remove background', description: 'Remove the background of your photos with AI, for free and without uploading them.' },
  { title: 'Quitar fondo', description: 'Quita el fondo de tus fotos con IA, gratis y sin subirlas a ningún servidor.' },
);

export default function Page() {
  return <BgTool />;
}
