/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The site does not use next/image. Keeping the optimizer off means the
    // /_next/image endpoint is not served, which removes that attack surface.
    unoptimized: true,
  },
}

export default nextConfig
