import path from 'node:path'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Pin the root so a lockfile higher up the filesystem isn't mistaken for a workspace.
    root: path.resolve(__dirname),
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 90] },
  redirects() {
    return [
      // Project addresses of the old site.
      { source: '/p/:slug', destination: '/projects/:slug', permanent: true },
      // The list of projects is part of the home page.
      { source: '/projects', destination: '/#projects', permanent: true },
    ]
  },
}

const withNextIntl = createNextIntlPlugin({
  experimental: {
    messages: {
      path: './messages',
      format: 'json',
      locales: 'infer',
      precompile: true,
    },
  },
})

export default withNextIntl(nextConfig)
