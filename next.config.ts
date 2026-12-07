import type { NextConfig } from "next"

// Static Export: The Whole Hub Is Plain Files, So It Deploys Anywhere (Cloudflare Pages, Vercel, Netlify, GitHub Pages)
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
}

export default nextConfig
