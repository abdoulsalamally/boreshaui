import createMDX from '@next/mdx';
import { createVanillaExtractPlugin } from '@vanilla-extract/next-plugin';

const withVanillaExtract = createVanillaExtractPlugin();
const withMDX = createMDX({
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  compress: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self'; default-src 'self' 'unsafe-inline' 'unsafe-eval';"
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          }
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/preview/:path*',
        destination: '/api/preview/:path*',
        has: [
          {
            type: 'header',
            key: 'x-preview',
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        hostname: '**.roastui.design',
        protocol: 'https',
        pathname: '/**',
      },
      {
        hostname: 'placehold.co',
      },
      {
        hostname: 'picsum.photos',
      },
      // Allow images from Cloudflare R2 storage
      {
        hostname: 'd8dae35578e4a605e407c7e95c44127c.r2.cloudflarestorage.com',
        protocol: 'https',
        pathname: '/**',
      },
        {
        hostname: 'pub-e12c44fc917f40c4a833ceb5b58c1f01.r2.dev',
        protocol: 'https',
        pathname: '/**',
      },
    ],
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default withVanillaExtract(withMDX(nextConfig));
