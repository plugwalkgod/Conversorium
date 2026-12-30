'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ToolIcon } from '../../components/Icon';
import { useLang } from '../../components/LangProvider';
import { msg } from '../../lib/i18n';

const TOOL_IDS = ['epub', 'word', 'webp', 'webm', 'subs', 'bg', 'sticker', 'url'];
const EDIT_LANGS = [['en', 'English'], ['es', 'Español']];
const input = 'mt-1.5 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none transition focus:border-violet-400';
const label = 'block text-xs font-semibold uppercase tracking-wider text-violet-300';

function Field({ name, value, onChange, area }) {
  return (
    <label className={label}>{name}
      {area
        ? <textarea rows={3} value={value} onChange={e => onChange(e.target.value)} className={input + ' normal-case tracking-normal'} />
        : <input value={value} onChange={e => onChange(e.target.value)} className={input + ' normal-case tracking-normal'} />}
    </label>
  );
}

function Toggle({ on, onChange, text }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex items-center gap-2.5 text-sm text-white/80">
      <span className={'relative h-6 w-11 rounded-full transition ' + (on ? 'bg-emerald-500' : 'bg-white/15')}>
        <span className={'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ' + (on ? 'left-[22px]' : 'left-0.5')} />
      </span>
      {text}
    </button>
  );
}

function ImagePicker({ url, onChange, fallback }) {
  const { lang, t } = useLang();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function upload(file) {
    if (!file) return;
    setBusy(true); setErr('');
    const fd = new FormData(); fd.append('file', file);
    const r = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) setErr(msg(j.error, lang) || t('Upload failed', 'Error al subir')); else onChange(j.url);
  }
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-black/30">
        {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : fallback}
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:bg-white/5">
          {busy ? t('Uploading…', 'Subiendo…') : t('Change image', 'Cambiar imagen')}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" hidden onChange={e => { upload(e.target.files[0]); e.target.value = ''; }} />
        </label>
        {url && <button type="button" onClick={() => onChange('')} className="rounded-lg px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/10">{t('Remove', 'Quitar')}</button>}
      </div>
      {err && <p className="text-xs text-rose-300">{err}</p>}
    </div>
  );
}

export default function AdminPanel() {
  const { lang, t } = useLang();
  const [editLang, setEditLang] = useState(lang);
  const [state, setState] = useState('loading');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [cfg, setCfg] = useState(null);
  const [storage, setStorage] = useState(true);
  const [saved, setSaved] = useState('');
  const [dirty, setDirty] = useState(false);

  async function load() {
    const r = await fetch('/api/admin/config', { cache: 'no-store' });
    if (r.status === 401) return setState('login');
    const j = await r.json();
    setCfg(j.config); setStorage(j.storage); setState('ready'); setDirty(false);
  }
  useEffect(() => { load(); }, []);

  async function login(e) {
    e.preventDefault(); setErr('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setErr(msg(j.error, lang) || t('Could not sign in', 'No se pudo entrar'));
    setPw(''); load();
  }
  async function logout() {
    await fetch('/api/admin/login', { method: 'DELETE' });
    setCfg(null); setState('login');
  }
  async function save() {
    setSaved(t('Saving…', 'Guardando…'));
    const r = await fetch('/api/admin/config', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ config: cfg }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setSaved(msg(j.error, lang) || t('Error while saving', 'Error al guardar'));
    setCfg(j.config); setDirty(false); setSaved(t('Saved. The changes are already live.', 'Guardado. Los cambios ya se ven en la web.'));
    setTimeout(() => setSaved(''), 4000);
  }
  const setSite = (k, v) => { setCfg(c => ({ ...c, site: { ...c.site, [k]: v } })); setDirty(true); };
  const setSiteText = (k, v) => { setCfg(c => ({ ...c, site: { ...c.site, [editLang]: { ...c.site[editLang], [k]: v } } })); setDirty(true); };
  const setTool = (id, k, v) => { setCfg(c => ({ ...c, tools: { ...c.tools, [id]: { ...c.tools[id], [k]: v } } })); setDirty(true); };
  const setToolText = (id, k, v) => { setCfg(c => ({ ...c, tools: { ...c.tools, [id]: { ...c.tools[id], [editLang]: { ...c.tools[id][editLang], [k]: v } } } })); setDirty(true); };

  if (state === 'loading') return <main className="grid min-h-[70vh] place-items-center text-white/50">{t('Loading…', 'Cargando…')}</main>;

  if (state === 'login') return (
    <main className="grid min-h-[75vh] place-items-center px-5">
      <form onSubmit={login} className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/[.03] p-7">
        <h1 className="font-display text-2xl font-bold">{t('Administration', 'Administración')}</h1>
        <p className="mt-1 text-sm text-white/55">{t('Enter the password to edit the site.', 'Introduce la contraseña para editar la web.')}</p>
        <input type="password" autoFocus value={pw} onChange={e => setPw(e.target.value)} placeholder={t('Password', 'Contraseña')} className={input + ' mt-5'} />
        {err && <p className="mt-2 text-sm text-rose-300">{err}</p>}
        <button className="mt-5 w-full rounded-xl bg-white py-2.5 text-sm font-semibold text-black hover:bg-white/90">{t('Sign in', 'Entrar')}</button>
      </form>
    </main>
  );

  return (
    <main className="mx-auto max-w-4xl px-5 pb-32 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">{t('Administration', 'Administración')}</h1>
          <p className="mt-1 text-sm text-white/55">{t('Change what the site shows. Press Save to publish it.', 'Cambia lo que se ve en la web. Pulsa Guardar para publicarlo.')}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/" target="_blank" className="rounded-xl border border-white/15 px-4 py-2 text-sm text-white/80 hover:bg-white/5">{t('View site', 'Ver la web')} ↗</Link>
          <button onClick={logout} className="rounded-xl px-4 py-2 text-sm text-white/60 hover:bg-white/5">{t('Sign out', 'Salir')}</button>
        </div>
      </div>

      {!storage && <p className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">{t('Storage (Vercel Blob) is not connected: you can view the panel but not save changes.', 'El almacenamiento (Vercel Blob) no está conectado: puedes ver el panel, pero no guardar cambios.')}</p>}

      <div className="sticky top-14 z-20 mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#0b0a12]/90 p-3 backdrop-blur-xl">
        <span className="text-sm text-white/60">{t('Editing texts in:', 'Editando los textos en:')}</span>
        <div className="flex gap-1.5 rounded-xl bg-black/30 p-1">
          {EDIT_LANGS.map(([l, name]) => (
            <button key={l} type="button" onClick={() => setEditLang(l)}
              className={'rounded-lg px-3 py-1.5 text-sm font-semibold transition ' + (editLang === l ? 'bg-gradient-to-r from-[#8b7bff] to-[#ff6b9a] text-white' : 'text-white/60 hover:text-white')}>{name}</button>
          ))}
        </div>
        <span className="text-xs text-white/40">{t('Images and visibility are shared by both languages.', 'Las imágenes y la visibilidad son comunes a los dos idiomas.')}</span>
      </div>

      <section className="mt-6 rounded-3xl border border-white/10 bg-white/[.03] p-6">
        <h2 className="font-display text-lg font-bold">{t('Home page', 'Portada')}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field name={t('Top label', 'Etiqueta superior')} value={cfg.site[editLang].badge} onChange={v => setSiteText('badge', v)} />
          <Field name={t('Title', 'Título')} value={cfg.site[editLang].heroTitle} onChange={v => setSiteText('heroTitle', v)} />
          <Field name={t('Highlighted title (in color)', 'Título destacado (en color)')} value={cfg.site[editLang].heroHighlight} onChange={v => setSiteText('heroHighlight', v)} />
          <Field name={t('Footer', 'Pie de página')} value={cfg.site[editLang].footer} onChange={v => setSiteText('footer', v)} />
          <div className="sm:col-span-2"><Field area name={t('Text below the title', 'Texto bajo el título')} value={cfg.site[editLang].heroText} onChange={v => setSiteText('heroText', v)} /></div>
          <div className="sm:col-span-2">
            <div className={label}>{t('Hero image (optional)', 'Imagen de portada (opcional)')}</div>
            <div className="mt-2"><ImagePicker url={cfg.site.heroImage} onChange={v => setSite('heroImage', v)} fallback={<span className="text-xs text-white/30">—</span>} /></div>
          </div>
          <Toggle on={cfg.site.showPrivacy} onChange={v => setSite('showPrivacy', v)} text={t('Show the privacy section', 'Mostrar la sección de privacidad')} />
        </div>
      </section>

      <section className="mt-6 rounded-3xl border border-white/10 bg-white/[.03] p-6">
        <h2 className="font-display text-lg font-bold">{t('Tools', 'Herramientas')}</h2>
        <div className="mt-5 space-y-4">
          {TOOL_IDS.map(id => {
            const tool = cfg.tools[id], tt = tool[editLang];
            return (
              <div key={id} className={'rounded-2xl border border-white/10 p-5 transition ' + (tool.visible ? 'bg-black/20' : 'bg-black/40 opacity-60')}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <ImagePicker url={tool.image} onChange={v => setTool(id, 'image', v)} fallback={<ToolIcon id={id} className="h-10 w-10" />} />
                  <Toggle on={tool.visible} onChange={v => setTool(id, 'visible', v)} text={tool.visible ? t('Visible', 'Visible') : t('Hidden', 'Oculta')} />
                </div>
                {id === 'url' && <p className="mt-3 text-xs text-white/45">{t('Needs', 'Necesita que')} <code>server.py</code> {t('running on the computer of whoever uses it (yt-dlp and ffmpeg). Disabled by default.', 'esté encendido en el ordenador de quien la use (yt-dlp y ffmpeg). Desactivada por defecto.')}</p>}
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field name={t('Name', 'Nombre')} value={tt.title} onChange={v => setToolText(id, 'title', v)} />
                  <Field name={t('Description', 'Descripción')} value={tt.desc} onChange={v => setToolText(id, 'desc', v)} />
                  {'descRev' in tt && <div className="sm:col-span-2"><Field name={t('Description when the wheel is turned', 'Descripción al girar la rueda')} value={tt.descRev} onChange={v => setToolText(id, 'descRev', v)} /></div>}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b0a12]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-3">
          <span className="text-sm text-white/60">{saved || (dirty ? t('You have unsaved changes', 'Tienes cambios sin guardar') : t('All saved', 'Todo guardado'))}</span>
          <div className="flex gap-2">
            <button disabled={!dirty} onClick={load} className="rounded-xl px-4 py-2 text-sm text-white/70 hover:bg-white/5 disabled:opacity-40">{t('Discard', 'Descartar')}</button>
            <button disabled={!dirty || !storage} onClick={save} className="rounded-xl bg-gradient-to-r from-[#8b7bff] to-[#ff6b9a] px-5 py-2 text-sm font-semibold text-white disabled:opacity-40">{t('Save', 'Guardar')}</button>
          </div>
        </div>
      </div>
    </main>
  );
}
