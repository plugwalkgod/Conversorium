/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Isolates the subtitles page so Whisper can use several processor cores
  async headers() {
    return [{
      source: '/subtitles',
      headers: [
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
      ],
    }];
  },
  async redirects() {
    return [
      { source: '/epub-a-pdf', destination: '/epub-pdf', permanent: true },
      { source: '/subtitulos', destination: '/subtitles', permanent: true },
      { source: '/quitar-fondo', destination: '/remove-background', permanent: true },
      { source: '/descargar-url', destination: '/download-url', permanent: true },
    ];
  },
};
export default nextConfig;
