/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The site does not use next/image. Keeping the optimizer off means the
    // /_next/image endpoint is not served, which removes that attack surface.
    unoptimized: true,
  },
  async headers() {
    return [
      {
        // Admin pages may never be shown inside another site's frame.
        source: '/admin/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      {
        source: '/admin',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ]
  },
}

export default nextConfig
