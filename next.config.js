/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    exposeTestingApiInProductionBuild: process.env.EXPOSE_TESTING_API === '1'
  },
  logging: {
    fetches: {
      fullUrl: true
    }
  }
};

export default nextConfig;
