/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    if (process.env.VERCEL === '1') return []

    const backendUrl = (process.env.BACKEND_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '')
    return [
      { source: '/health', destination: `${backendUrl}/health` },
      { source: '/api/answers', destination: `${backendUrl}/api/answers` },
      { source: '/api/health', destination: `${backendUrl}/health` },
      { source: '/api/support', destination: `${backendUrl}/api/support` },
      { source: '/api/auth/:path*', destination: `${backendUrl}/api/auth/:path*` },
      { source: '/api/contractor/:path*', destination: `${backendUrl}/api/contractor/:path*` },
      { source: '/api/professionals', destination: `${backendUrl}/api/professionals` },
      { source: '/api/inquiries/:path*', destination: `${backendUrl}/api/inquiries/:path*` },
      { source: '/api/inquiries', destination: `${backendUrl}/api/inquiries` },
      { source: '/api/community/:path*', destination: `${backendUrl}/api/community/:path*` },
      { source: '/api/stories/:path*', destination: `${backendUrl}/api/stories/:path*` },
      { source: '/api/stories', destination: `${backendUrl}/api/stories` },
      { source: '/api/admin/:path*', destination: `${backendUrl}/api/admin/:path*` },
      { source: '/api/content', destination: `${backendUrl}/api/content` },
    ]
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
