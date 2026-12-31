import type { NextConfig } from "next";

/** Product and website photos uploaded in /admin (S3 behind CloudFront). */
const productImages = process.env.NEXT_PUBLIC_PRODUCT_IMAGE_URL ? new URL(process.env.NEXT_PUBLIC_PRODUCT_IMAGE_URL) : null;
const uploads = productImages ? productImages.pathname.replace(/\/$/, "") : "";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2400],
    imageSizes: [96, 160, 256, 384, 512],
    localPatterns: [{ pathname: "/images/**", search: "" }],
    remotePatterns: productImages
      ? [
          { protocol: "https", hostname: productImages.hostname, pathname: `${uploads}/products/**` },
          { protocol: "https", hostname: productImages.hostname, pathname: `${uploads}/site-photos/**` },
          { protocol: "https", hostname: productImages.hostname, pathname: `${uploads}/stores/**` },
        ]
      : [],
  },
  experimental: {
    // Photos go through a Server Action; the API takes up to 5 MB.
    serverActions: { bodySizeLimit: "6mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
