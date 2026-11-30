import { Inter, Space_Grotesk } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import { LangProvider } from '../components/LangProvider';
import { getServerLang } from '../lib/lang-server';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', weight: ['500', '700'] });

export async function generateMetadata() {
  const es = (await getServerLang()) === 'es';
  return {
    title: { default: es ? 'Conversorium · Conversor de archivos' : 'Conversorium · File converter', template: '%s · Conversorium' },
    description: es
      ? 'Convierte EPUB, PDF, Word, WebP, audio, vídeo y stickers de WhatsApp gratis y sin subir tus archivos.'
      : 'Convert EPUB, PDF, Word, WebP, audio, video and WhatsApp stickers for free, without uploading your files.',
  };
}

export default async function RootLayout({ children }) {
  const lang = await getServerLang();
  return (
    <html lang={lang} className={inter.variable + ' ' + grotesk.variable}>
      <body className="min-h-screen font-sans antialiased">
        <LangProvider initial={lang}>
          <SiteHeader />
          {children}
          <SiteFooter />
        </LangProvider>
        <Analytics />
      </body>
    </html>
  );
}
