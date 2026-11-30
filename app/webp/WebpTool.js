'use client';
import ToolShell from '../../components/ToolShell';
import { ACCENTS } from '../../components/accents';

const MODES = [
  {
    key: 'fromwebp', from: 'WebP', to: 'PNG, JPG', title: { en: 'WebP to image or video', es: 'WebP a imagen o vídeo' },
    subtitle: { en: 'Turn your WebP files into PNG or JPG, and animated WebP into video.', es: 'Pasa tus WebP a PNG o JPG, y los WebP animados a vídeo.' },
    drop: { en: 'Drop your .webp files', es: 'Suelta tus archivos .webp' }, accept: '.webp,image/webp', test: f => /\.webp$/i.test(f.name) || f.type === 'image/webp', thumb: true,
    defaults: { target: 'png', loops: 1 },
    fields: [
      { key: 'target', label: { en: 'Convert to', es: 'Convertir a' }, type: 'select', options: [['png', { en: 'PNG (image)', es: 'PNG (imagen)' }], ['jpg', { en: 'JPG (image)', es: 'JPG (imagen)' }], ['video', { en: 'Video (animated WebP)', es: 'Vídeo (WebP animado)' }]] },
      { key: 'loops', label: { en: 'Repeats', es: 'Repeticiones' }, type: 'select', num: true, when: o => o.target === 'video', options: [[1, { en: 'Once', es: '1 vez' }], [2, { en: '2 times', es: '2 veces' }], [3, { en: '3 times', es: '3 veces' }], [5, { en: '5 times', es: '5 veces' }]] },
    ],
    run: async (file, o, p) => (await import('../../lib/engine')).convertWebp(file, o, p),
  },
  {
    key: 'towebp', from: 'PNG, JPG', to: 'WebP', title: { en: 'Image to WebP', es: 'Imagen a WebP' },
    subtitle: { en: 'Convert PNG, JPG and other images to WebP: lighter, same quality.', es: 'Convierte PNG, JPG y otras imágenes a WebP, más ligero y con la misma calidad.' },
    drop: { en: 'Drop your images', es: 'Suelta tus imágenes' }, accept: 'image/png,image/jpeg,image/gif,image/bmp,image/avif,.png,.jpg,.jpeg,.gif,.bmp,.avif',
    test: f => /^image\//.test(f.type) && !/webp/.test(f.type), thumb: true,
    defaults: { quality: 85 },
    fields: [{ key: 'quality', label: { en: 'Quality', es: 'Calidad' }, type: 'select', num: true, options: [[95, { en: 'Maximum (95%)', es: 'Máxima (95 %)' }], [85, { en: 'High (85%)', es: 'Alta (85 %)' }], [75, { en: 'Medium (75%)', es: 'Media (75 %)' }], [60, { en: 'Light (60%)', es: 'Ligera (60 %)' }]] }],
    run: async (file, o, p) => (await import('../../lib/engine')).imageToWebp(file, o, p),
  },
];

export default function WebpTool() {
  return <ToolShell id="webp" accent={ACCENTS.webp} modes={MODES} />;
}
