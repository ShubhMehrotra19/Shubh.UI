if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL && !process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  console.warn("NEXT_PUBLIC_SITE_URL isn't set, so the sitemap and link previews will point at localhost. Set it before building the real site.");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stop `next dev` from writing AGENTS.md. Crescent ships its own guidance for AI tools.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Only this site, for its samples, and Shubh's portfolio may frame these pages.
  headers: async () => [{ source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self' https://10xshubh.dev" }] }],
  // Addresses from before the library became Crescent.
  redirects: async () => [
    { source: "/componentsPage/:path*", destination: "/components", permanent: true },
    { source: "/documentation", destination: "/docs", permanent: true },
  ],
};

export default nextConfig;
