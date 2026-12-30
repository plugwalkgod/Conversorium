'use client';
import { useEffect, useRef } from 'react';
import { ToolIcon } from '../../components/Icon';
import { ACCENTS } from '../../components/accents';
import { useLang } from '../../components/LangProvider';

const A = ACCENTS.subs;

export default function SubtitleTool() {
  const { lang, t } = useLang();
  const box = useRef(null);
  const api = useRef(null);

  useEffect(() => {
    let alive = true;
    import('../../lib/subtitles').then(m => { if (alive && box.current) api.current = m.mountSubtitles(box.current); });
    return () => { alive = false; if (api.current) { api.current.destroy(); api.current = null; } };
  }, []);

  useEffect(() => { if (api.current) api.current.refresh(); }, [lang]);

  return (
    <main className="relative mx-auto max-w-3xl px-5 pb-20 pt-10">
      <div className={'pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b opacity-25 blur-3xl ' + A.grad} />
      {/* Plain link: leaving with a full page load drops this page's isolation headers */}
      <a href="/" className="text-sm text-white/50 transition hover:text-white">← {t('All tools', 'Todas las herramientas')}</a>
      <div className="mt-6 flex items-center gap-4">
        <ToolIcon id="subs" className="h-14 w-14" />
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{t('Subtitles', 'Subtítulos')}</h1>
          <p className="mt-1 text-sm text-white/55">{t('Transcribe audio or video in your browser, pick a template and download the text or the captioned video.', 'Transcribe audio o vídeo en tu navegador, elige una plantilla y descarga el texto o el vídeo con los subtítulos puestos.')}</p>
        </div>
      </div>
      <div className="subs mt-6 rounded-3xl border border-white/10 bg-white/[.03] p-5 sm:p-6" style={{ '--a': A.css }}>
        <div ref={box} className="min-h-[20rem]" />
      </div>
    </main>
  );
}
