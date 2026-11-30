/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    '192.168.1.55',
    '192.168.1.33',
    '192.168.1.*',
    '192.168.*.*',
    'localhost:3000',
    '127.0.0.1:3000'
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '**',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  experimental: {
  },
}

module.exports = nextConfig
