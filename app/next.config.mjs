const nextConfig = {
  agentRules: false,
  experimental: {
    agentFeedback: false,
    agentUpgrade: false,
  },
  reactStrictMode: true,
  transpilePackages: ['@repo/ui'],
};

export default nextConfig;
