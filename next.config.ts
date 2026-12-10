import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    turbopackPluginRuntimeStrategy: "forceWorkerThreads",
    // Default Server Action hanya 1 MB, padahal ketentuan unggah dokumen
    // menjanjikan maks 5 MB — file 1-5 MB gagal HTTP 500 generik
    // (keluhan client 10 Des 2026, "dokumen pendukung lainnya").
    // Catatan: Vercel tetap membatasi payload function ~4,5 MB, jadi modal
    // unggah mengirim metadata dummy saja (isi file memang tidak disimpan
    // di serverless); limit ini pengaman untuk jalur file asli.
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
