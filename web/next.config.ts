// Lab 9, Task 6 (Step 4): do not bundle PGlite, because it loads its own files at runtime.
// Lab 11, Task 5: Trusted Types in report-only mode - the browser reports unsafe innerHTML, nothing breaks.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy-Report-Only",
            value: "require-trusted-types-for 'script'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
