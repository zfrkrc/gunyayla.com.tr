/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: "/sitemap.xml", destination: "/api/sitemap/index" },
      { source: "/sitemap-posts.xml", destination: "/api/sitemap/posts/1" },
      { source: "/sitemap-posts-:page.xml", destination: "/api/sitemap/posts/:page" },
      { source: "/sitemap-pages.xml", destination: "/api/sitemap/pages" },
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'http',  hostname: '**' },
      { protocol: 'https', hostname: '**' },
    ],
  },
}

module.exports = nextConfig
