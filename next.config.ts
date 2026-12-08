import type { NextConfig } from "next";

// Static-first on purpose (see .kiro/steering/amplify-free-tier.md):
// do NOT enable `cacheComponents` or `partialPrefetching`. The default
// create-next-app template turns them on, and Partial Prerendering renders
// pages on the server per request, which spends the free compute allowance.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
