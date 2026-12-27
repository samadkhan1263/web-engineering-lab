// Lab 9, Task 6 (Step 4): do not bundle PGlite, because it loads its own files at runtime.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
