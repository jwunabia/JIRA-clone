/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Required for the Docker multi-stage build.
  // Produces a self-contained server in .next/standalone/
  output: "standalone",
};

export default nextConfig;
