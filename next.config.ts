import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "d2ajfnmm1yb72y.cloudfront.net"
      },
      {
        protocol: "https",
        hostname: "cdn.discordapp.com"
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com"
      }
    ],
  },
  async redirects() {
    return [
      {
        source: "/dashboard",
        destination: "/thumbnail",
        permanent: false,
      },
      {
        source: "/dashboard/keyword-generator",
        destination: "/keywords",
        permanent: false,
      },
      {
        source: "/dashboard/keywords",
        destination: "/keywords",
        permanent: false,
      },
      {
        source: "/dashboard/styles",
        destination: "/styles",
        permanent: false,
      },
      {
        source: "/dashboard/title",
        destination: "/title",
        permanent: false,
      },
      {
        source: "/dashboard/library",
        destination: "/library",
        permanent: false,
      },
      {
        source: "/dashboard/uploads",
        destination: "/uploads",
        permanent: false,
      },
      {
        source: "/dashboard/:path*",
        destination: "/thumbnail",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
