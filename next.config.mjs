/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Render certificate PDFs with Node (not bundled by webpack).
    serverComponentsExternalPackages: ['@react-pdf/renderer'],
    // Make sure the logo files are shipped with the PDF function on Vercel/serverless.
    outputFileTracingIncludes: {
      '/api/certificates/pdf': ['./public/logos/**', './public/certificates/**', './lib/pdf/fonts/**'],
    },
  },
};

export default nextConfig;
