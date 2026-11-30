import MediaTool from './MediaTool';
import { localizedMetadata } from '../../lib/lang-server';

export const generateMetadata = localizedMetadata(
  { title: 'Audio & video', description: 'Extract and edit audio and convert video to MP4 in your browser.' },
  { title: 'Audio y vídeo', description: 'Extrae y edita audio y convierte vídeo a MP4 en tu navegador.' },
);

export default function Page() {
  return <MediaTool />;
}
