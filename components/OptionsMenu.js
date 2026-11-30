'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLang } from './LangProvider';

// Flag "emojis" drawn in the site's style: squircle tile, soft brand glow and a glossy highlight.
function FlagTile({ lang, className = 'h-10 w-10' }) {
  const id = 'flag-' + lang;
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <clipPath id={id + '-c'}><rect x="2" y="2" width="44" height="44" rx="13" /></clipPath>
        <linearGradient id={id + '-gloss'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".45" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + '-tint'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b7bff" stopOpacity=".28" /><stop offset="1" stopColor="#ff6b9a" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <g clipPath={'url(#' + id + '-c)'}>
        {lang === 'es' ? (
          <>
            <rect x="0" y="0" width="48" height="48" fill="#e11d48" />
            <rect x="0" y="14" width="48" height="20" fill="#fbbf24" />
            <g transform="translate(15 24)">
              <rect x="-4" y="-5.5" width="8" height="10" rx="2.5" fill="#be123c" />
              <rect x="-4" y="-5.5" width="8" height="10" rx="2.5" fill="none" stroke="#fde68a" strokeWidth="1.2" />
              <path d="M-5.5 -7.5h11" stroke="#be123c" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </>
        ) : (
          <>
            <rect x="0" y="0" width="48" height="48" fill="#1e3a8a" />
            <path d="M0 0L48 48M48 0L0 48" stroke="#fff" strokeWidth="9" />
            <path d="M0 0L48 48M48 0L0 48" stroke="#e11d48" strokeWidth="3.4" />
            <path d="M24 0v48M0 24h48" stroke="#fff" strokeWidth="13" />
            <path d="M24 0v48M0 24h48" stroke="#e11d48" strokeWidth="7" />
          </>
        )}
        <rect x="0" y="0" width="48" height="48" fill={'url(#' + id + '-tint)'} />
        <path d="M2 2h44v18c-10 4-30 4-44 0z" fill={'url(#' + id + '-gloss)'} />
      </g>
      <rect x="2.6" y="2.6" width="42.8" height="42.8" rx="12.4" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.2" />
    </svg>
  );
}

const LANGS = [
  { id: 'en', name: 'English' },
  { id: 'es', name: 'Español' },
];

export default function OptionsMenu() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div ref={box} className="relative ml-1">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-haspopup="menu"
        className={'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition hover:border-white/25 hover:bg-white/5 hover:text-white ' + (open ? 'border-white/25 bg-white/5 text-white' : 'border-white/10')}>
        <FlagTile lang={lang} className="h-5 w-5" />
        <span className="hidden sm:inline">{t('Options', 'Opciones')}</span>
        <svg viewBox="0 0 24 24" className={'h-4 w-4 transition-transform ' + (open ? 'rotate-90' : '')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" />
        </svg>
      </button>

      {open && (
        <div role="menu" className="pop absolute right-0 top-full z-40 mt-2 w-72 rounded-2xl border border-white/10 bg-[#110f1a]/95 p-3 shadow-2xl backdrop-blur-xl">
          <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-violet-300">{t('Language', 'Idioma')}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {LANGS.map(l => {
              const on = l.id === lang;
              return (
                <button key={l.id} type="button" role="menuitemradio" aria-checked={on} onClick={() => { if (!on) setLang(l.id); }}
                  className={'group relative flex flex-col items-center gap-2 rounded-xl p-3 text-sm transition ' +
                    (on ? 'bg-gradient-to-br from-[#8b7bff]/25 to-[#ff6b9a]/25 text-white ring-1 ring-[#c77dff]/70' : 'bg-white/[.04] text-white/70 ring-1 ring-white/10 hover:bg-white/[.08] hover:text-white')}>
                  <FlagTile lang={l.id} className="h-11 w-11 drop-shadow-[0_6px_12px_rgba(0,0,0,.4)] transition duration-300 group-hover:-rotate-6 group-hover:scale-110" />
                  <span className="font-semibold">{l.name}</span>
                  {on && <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-gradient-to-br from-[#8b7bff] to-[#ff6b9a] text-[10px] text-white">✓</span>}
                </button>
              );
            })}
          </div>

          <div className="my-3 h-px bg-white/10" />

          <Link href="/admin" role="menuitem" onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#8b7bff] to-[#ff6b9a] text-white shadow-md">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>
            </span>
            <span className="flex-1">
              <span className="block font-semibold">{t('Admin panel', 'Panel de administración')}</span>
              <span className="block text-xs text-white/45">{t('Sign in to edit the site', 'Entra para editar la web')}</span>
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
