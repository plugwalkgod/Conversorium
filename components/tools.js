export const TOOLS = [
  { id: 'epub', href: '/epub-pdf', color: 'from-amber-300 to-orange-500', pair: ['EPUB', 'PDF'], modes: ['epub2pdf', 'pdf2epub'] },
  { id: 'word', href: '/pdf-word', color: 'from-blue-300 to-blue-600', pair: ['PDF', 'Word'], modes: ['pdf2docx', 'docx2pdf'] },
  { id: 'webp', href: '/webp', color: 'from-fuchsia-300 to-violet-600', pair: ['WebP', 'PNG, JPG'], modes: ['fromwebp', 'towebp'] },
  { id: 'webm', href: '/audio-video', color: 'from-cyan-300 to-blue-600' },
  { id: 'subs', href: '/subtitles', color: 'from-teal-200 to-teal-600', fullLoad: true },
  { id: 'bg', href: '/remove-background', color: 'from-sky-300 to-indigo-500' },
  { id: 'url', href: '/download-url', color: 'from-rose-300 to-rose-600' },
  { id: 'sticker', href: '/stickers', color: 'from-green-300 to-green-600' },
];
