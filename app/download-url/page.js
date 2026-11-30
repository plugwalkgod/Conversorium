import Link from 'next/link';
import UrlTool from './UrlTool';
import { getConfig } from '../../lib/config';
import { getServerLang, localizedMetadata } from '../../lib/lang-server';

export const dynamic = 'force-dynamic';
export const generateMetadata = localizedMetadata({ title: 'Download from URL', robots: { index: false } }, { title: 'Descargar desde URL', robots: { index: false } });

export default async function Page() {
  const [cfg, lang] = await Promise.all([getConfig(), getServerLang()]);
  const es = lang === 'es';
  if (!cfg.tools.url.visible) {
    return (
      <main className="mx-auto grid min-h-[60vh] max-w-xl place-items-center px-5 text-center">
        <div>
          <h1 className="font-display text-2xl font-bold">{es ? 'Herramienta desactivada' : 'Tool disabled'}</h1>
          <p className="mt-2 text-sm text-white/55">{es ? 'Esta herramienta no está disponible ahora mismo.' : 'This tool is not available right now.'}</p>
          <Link href="/" className="mt-6 inline-block rounded-xl bg-white px-5 py-2 text-sm font-semibold text-black">{es ? 'Volver al inicio' : 'Back to home'}</Link>
        </div>
      </main>
    );
  }
  return <UrlTool />;
}
