/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: '/epub-a-pdf', destination: '/epub-pdf', permanent: true },
      { source: '/quitar-fondo', destination: '/remove-background', permanent: true },
      { source: '/descargar-url', destination: '/download-url', permanent: true },
    ];
  },
};
export default nextConfig;
