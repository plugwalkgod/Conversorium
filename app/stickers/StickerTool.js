'use client';
import ToolShell from '../../components/ToolShell';
import { ACCENTS } from '../../components/accents';
import { getLang } from '../../lib/i18n';

const MODES = [
  {
    key: 'sticker', from: { en: 'Image', es: 'Imagen' }, to: 'Sticker', title: { en: 'WhatsApp stickers', es: 'Stickers de WhatsApp' },
    subtitle: { en: 'Turn your images into 512×512 px stickers under 100 KB, with or without background.', es: 'Convierte tus imágenes en stickers de 512×512 px y menos de 100 KB, con o sin fondo.' },
    drop: { en: 'Drop your images', es: 'Suelta tus imágenes' }, accept: '.webp,.jpg,.jpeg,.png,image/*', test: f => /^image\//.test(f.type) || /\.(webp|jpe?g|png)$/i.test(f.name), thumb: true,
    defaults: { removeBg: false, fit: 'contain', shape: 'none', outline: false, packName: '', author: '' },
    fields: [
      { key: 'fit', label: { en: 'Fit', es: 'Ajuste' }, type: 'select', options: [['contain', { en: 'Whole image', es: 'Entera' }], ['cover', { en: 'Fill', es: 'Rellenar' }]] },
      { key: 'shape', label: { en: 'Shape', es: 'Forma' }, type: 'select', options: [['none', { en: 'Original', es: 'Original' }], ['round', { en: 'Rounded', es: 'Redondeada' }], ['circle', { en: 'Circle', es: 'Círculo' }]] },
      { key: 'packName', label: { en: 'Pack name', es: 'Nombre del pack' }, type: 'text', ph: { en: 'My pack', es: 'Mi pack' } },
      { key: 'author', label: { en: 'Author', es: 'Autor' }, type: 'text', ph: { en: 'Your name', es: 'Tu nombre' } },
      { key: 'removeBg', label: { en: 'Remove background', es: 'Quitar el fondo' }, type: 'check', hint: { en: 'With AI, in your browser. The first time it downloads ~45 MB.', es: 'Con IA, en tu navegador. La primera vez descarga ~45 MB.' } },
      { key: 'outline', label: { en: 'White outline', es: 'Contorno blanco' }, type: 'check' },
    ],
    run: async (file, o, p) => (await import('../../lib/engine')).stickerFrom(file, o, p),
  },
];

async function pack(results, o) {
  const e = await import('../../lib/engine');
  const name = o.packName || (getLang() === 'es' ? 'Mi pack' : 'My pack');
  e.downloadBlob(await e.makeStickerPack(results, name, o.author), (e.safeName(name) || 'sticker-pack') + '.zip');
}

export default function StickerTool() {
  return <ToolShell id="sticker" accent={ACCENTS.sticker} modes={MODES} packAction={pack} />;
}
