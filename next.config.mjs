import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {import('next').NextConfig} */
const nextConfig = (phase) => ({
  reactStrictMode: true,
  // Keep production builds from replacing assets served by next dev.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  images: {
    // Cloudinary resizes its own photos (see src/lib/image-loader.js); this server does no image work.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.js",
    // Product, category and banner photos uploaded through the admin studio live on Cloudinary.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
});

export default nextConfig;
