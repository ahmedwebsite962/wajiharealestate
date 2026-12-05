import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    /* الـ CSS صغير (~2KB) فبيتحط جوه الـ HTML بدل ما يبقى request بيوقف الرسم */
    inlineCss: true,
    optimizePackageImports: ["react-icons", "framer-motion", "@react-three/drei"],
  },
  /* لينكات قديمة كانت بتطلع 404 */
  async redirects() {
    return [
      { source: "/offers", destination: "/projects?offers=1", permanent: true },
      { source: "/search", destination: "/projects", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;
