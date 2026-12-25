import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {import('next').NextConfig} */
const nextConfig = (phase) => ({
  reactStrictMode: true,
  // Keep production builds from replacing assets served by next dev.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  images: {
    // WebP: much smaller than JPEG/PNG and quick to produce (AVIF takes seconds per photo the first time).
    formats: ["image/webp"],
    // Product, category and banner photos uploaded through the admin studio live on Cloudinary.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
});

export default nextConfig;
