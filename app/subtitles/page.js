import SubtitleTool from './SubtitleTool';
import { localizedMetadata } from '../../lib/lang-server';

export const generateMetadata = localizedMetadata(
  { title: 'Subtitles', description: 'Transcribe audio and video with AI and add captions with ready-made templates, for free and without uploading your files.' },
  { title: 'Subtítulos', description: 'Transcribe audio y vídeo con IA y pon subtítulos con plantillas ya hechas, gratis y sin subir tus archivos.' },
);

export default function Page() {
  return <SubtitleTool />;
}
