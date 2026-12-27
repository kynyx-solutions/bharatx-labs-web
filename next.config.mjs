/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      { source: '/admin/:path*', headers: [{ key: 'X-Frame-Options', value: 'DENY' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Referrer-Policy', value: 'same-origin' }] },
      // A changed font gets a new file name.
      { source: '/fonts/:file', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
  experimental: {
    // Room for a 2 MB photo in the admin's forms.
    serverActions: { bodySizeLimit: '3mb' },
    // Render certificate PDFs with Node (not bundled by webpack).
    serverComponentsExternalPackages: ['@react-pdf/renderer'],
    // Make sure the logo files are shipped with the PDF function on Vercel/serverless.
    outputFileTracingIncludes: {
      '/api/certificates/pdf': ['./public/logos/**', './public/certificates/**', './lib/pdf/fonts/**'],
    },
  },
};

export default nextConfig;
