import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": path.resolve(process.cwd(), "src"),
      "@content": path.resolve(process.cwd(), "prisma"),
    };
    return config;
  },
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  experimental: {
    // Page-data collection was hanging on this host (2 GB RAM, no swap) because
    // workers spawned per route contend for memory. One worker keeps it stable.
    workerThreads: false,
    cpus: 1,
    // Native/heavy modules must never be bundled by webpack — they are required at runtime.
    serverComponentsExternalPackages: [
      "pino",
      "pino-pretty",
      "ffmpeg-static",
      "@aws-sdk/client-s3",
      "bullmq",
      "ioredis",
      // ONNX runtime must stay external: webpack cannot bundle .node binaries.
      "@xenova/transformers",
      "onnxruntime-node",
      "sharp",
    ],
  },
};
export default nextConfig;
