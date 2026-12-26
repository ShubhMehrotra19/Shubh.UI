/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stop `next dev` from writing AGENTS.md. Crescent ships its own guidance for AI tools.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Addresses from before the library became Crescent.
  redirects: async () => [
    { source: "/componentsPage/:path*", destination: "/components", permanent: true },
    { source: "/documentation", destination: "/docs", permanent: true },
  ],
};

export default nextConfig;
