import { fileURLToPath } from "node:url";

/**
 * @param {string} phase
 * @returns {import('next').NextConfig}
 */
const nextConfig = (phase) => ({
  // Isolate `next dev` into .next-dev so running it alongside (or after)
  // `npm run build` / `npm run start` can never overwrite production chunks
  // in .next (which previously caused 400s on static JS/CSS bundles).
  distDir: phase === "phase-development-server" ? ".next-dev" : ".next",

  // A stray package-lock.json in the user home dir makes Next infer the wrong
  // workspace root (and watch the whole drive). Pin it to this project.
  outputFileTracingRoot: fileURLToPath(new URL(".", import.meta.url)),

  webpack: (config, { dev }) => {
    // Windows dev only: module resolution walks up to the drive root looking for
    // C:\node_modules, which makes webpack create a recursive watcher on C:\.
    // Its initial scan plus constant pagefile.sys churn floods the log with
    // "Watchpack Error (stats): EINVAL lstat 'C:\pagefile.sys'" and stalls
    // compiles for tens of seconds. Ignore drive-root paths (project lives
    // deeper, so it is never matched). Production builds are unaffected.
    if (dev && process.platform === "win32") {
      const base = config.watchOptions?.ignored;
      if (base instanceof RegExp) {
        // Schema allows only ONE RegExp (or an array of strings), so merge
        // Next's node_modules/.git/.next pattern with the drive-root pattern.
        const driveRoot = /^C:\\[^\\]*$/; // C:\ and its direct children only
        config.watchOptions = {
          ...config.watchOptions,
          ignored: new RegExp(`(?:${base.source})|(?:${driveRoot.source})`),
        };
      }
    }
    return config;
  },
});

export default nextConfig;
