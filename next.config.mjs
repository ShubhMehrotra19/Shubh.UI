/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stop `next dev` from writing AGENTS.md. Crescent ships its own guidance for AI tools.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.pexels.com" }],
  },
};

export default nextConfig;
