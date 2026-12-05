/**
 * Safety headers for every page. Scripts aren't restricted yet: analytics and
 * the AI tools load scripts and workers, so a script policy needs more testing.
 */
const CONTENT_SECURITY_POLICY = [
  // No other site may show these pages in a frame.
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CONTENT_SECURITY_POLICY },
  // For browsers that don't support frame-ancestors.
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // The Screen Recorder needs the microphone and screen capture. Nothing needs
  // the camera, location or payments.
  {
    key: 'Permissions-Policy',
    value: 'camera=(), geolocation=(), payment=(), usb=(), microphone=(self), display-capture=(self)',
  },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The site does not use next/image. Keeping the optimizer off means the
    // /_next/image endpoint is not served, which removes that attack surface.
    unoptimized: true,
  },
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      // Admin pages are never kept in caches.
      { source: '/admin', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
      { source: '/admin/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ]
  },
}

export default nextConfig
