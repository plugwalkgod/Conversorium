'use client';
import { useEffect } from 'react';
import ToolShell from '../../components/ToolShell';
import { ACCENTS } from '../../components/accents';
import { useLang } from '../../components/LangProvider';

const MEDIA = '.webm,.mp4,.mov,.mkv,.ogv,.ogg,.m4a,.mp3,.wav,.flac,.aac,video/*,audio/*';
const isMedia = f => /^(video|audio)\//.test(f.type) || /\.(webm|mp4|mov|mkv|ogv|ogg|m4a|mp3|wav|flac|aac)$/i.test(f.name);

function EditButton({ it }) {
  const { t } = useLang();
  return (
    <button type="button" onClick={async () => (await import('../../lib/engine')).openEditor(it)}
      className="mt-2.5 rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-300/20">
      ✂ {t('Edit and trim', 'Editar y recortar')}
    </button>
  );
}

const MODES = [
  {
    key: 'extract', from: { en: 'Video · Audio', es: 'Vídeo · Audio' }, to: 'MP3 · WAV · MP4', title: { en: 'Audio & video', es: 'Audio y vídeo' },
    subtitle: { en: 'Extract the audio as MP3 or WAV, trim it with the editor or convert the video to MP4.', es: 'Saca el audio en MP3 o WAV, recórtalo con el editor o convierte el vídeo a MP4.' },
    drop: { en: 'Drop your videos or audio files', es: 'Suelta tus vídeos o audios' }, accept: MEDIA, test: isMedia,
    defaults: { target: 'mp3', kbps: 192, engine: 'wasm', fadeIn: false, fadeOut: false, merge: false },
    fields: [
      { key: 'target', label: { en: 'Convert to', es: 'Convertir a' }, type: 'select', options: [['mp3', { en: 'MP3 audio', es: 'Audio MP3' }], ['wav', { en: 'WAV audio', es: 'Audio WAV' }], ['video', { en: 'MP4 video', es: 'Vídeo MP4' }]] },
      { key: 'kbps', label: { en: 'MP3 quality', es: 'Calidad MP3' }, type: 'select', num: true, when: o => o.target === 'mp3', options: [[128, '128 kbps'], [192, '192 kbps'], [320, '320 kbps']] },
      { key: 'engine', label: { en: 'Method', es: 'Método' }, type: 'select', when: o => o.target === 'video', options: [['wasm', { en: 'Fast, with ffmpeg', es: 'Rápido con ffmpeg' }], ['record', { en: 'Record in real time', es: 'Grabar en tiempo real' }]] },
      { key: 'fadeIn', label: { en: 'Fade in', es: 'Fundido de entrada' }, type: 'check', when: o => o.target !== 'video' },
      { key: 'fadeOut', label: { en: 'Fade out', es: 'Fundido de salida' }, type: 'check', when: o => o.target !== 'video' },
      { key: 'merge', label: { en: 'Merge everything into one audio file', es: 'Unir todo en un solo audio' }, type: 'check', when: o => o.target !== 'video' },
    ],
    run: async (file, o, p, it) => (await import('../../lib/engine')).convertMedia(file, o, p, it),
    useBatch: o => o.merge && o.target !== 'video',
    batch: async (items, o, p) => (await import('../../lib/engine')).mergeMedia(items, o, p),
    itemExtra: (it, o) => (o.target === 'video' ? null : <EditButton it={it} />),
  },
];

export default function MediaTool() {
  useEffect(() => {
    document.body.style.setProperty('--a', ACCENTS.webm.css);
    return () => document.body.style.removeProperty('--a');
  }, []);
  return <ToolShell id="webm" accent={ACCENTS.webm} modes={MODES} />;
}
