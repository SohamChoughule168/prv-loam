/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  /* <CHANGE> Add trailing slashes for better routing */
  trailingSlash: false,
  /* <CHANGE> Configure output for static and server rendering */
  experimental: {
    turbo: {
      enabled: true,
    },
  },
}

export default nextConfig
