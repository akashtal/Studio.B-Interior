import type { NextConfig } from "next";

// Uploaded images live on Cloudinary (src/lib/cloudinary.ts). Only this site's own account is allowed.
const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // The Firestore client (live site storage, src/lib/storage.ts) is loaded from node_modules as is.
  serverExternalPackages: ["@google-cloud/firestore"],
  // Ship the starting content with the server, so the live site can copy it into an empty
  // Firestore on its first start (seedFirestore in src/lib/storage.ts).
  outputFileTracingIncludes: {
    "/**": ["./storage/projects.json", "./storage/reels.json", "./storage/publications.json", "./storage/blog/*.md"],
  },
  experimental: {
    // Admin forms only send text: images go from the browser straight to Cloudinary.
    serverActions: { bodySizeLimit: "1mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Built-in images come from public/; uploads from this site's Cloudinary account only.
    remotePatterns: cloudName ? [new URL(`https://res.cloudinary.com/${cloudName}/image/upload/**`)] : [],
  },
  async rewrites() {
    // Pages point browsers at /icon.png, but some browsers, bookmark tools and search engines
    // still ask for /favicon.ico directly. Serve the same icon there instead of a 404.
    return [{ source: "/favicon.ico", destination: "/icon.png" }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // Nobody may put this site inside a frame (clickjacking). The page itself can still
          // embed Instagram's player; these rules only cover who frames *us*.
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          // Browsers only honour this over HTTPS. Not adding "preload": that is a hard-to-undo
          // commitment for the whole domain and should be a deliberate choice once the site is live.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      {
        // Admin pages: never cache in shared caches or the browser's back/forward cache.
        source: "/admin/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ];
  },
};

export default nextConfig;
