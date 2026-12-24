import { fileURLToPath } from "node:url";

import { buildIndex } from "./src/buildIndex.js";
import { serveFiles } from "./src/serveFiles.js";

/**
 * Builds a Pagefind search index after `astro build`, and under `astro dev`
 * serves the last build's index (`/pagefind/`) and assets (`/_astro/`, which
 * search results link to), so search works locally after a build.
 * @returns {import("astro").AstroIntegration}
 */
export default function pagefind() {
  /** @type {string | undefined} */
  let outDir;
  /** @type {string | undefined} */
  let assets;

  return {
    hooks: {
      "astro:build:done": async ({ logger }) => {
        if (!outDir) {
          logger.warn(
            "Couldn't determine the output directory. Search index will not be built.",
          );
          return;
        }
        await buildIndex(outDir, logger);
      },
      "astro:config:setup": ({ config }) => {
        outDir = fileURLToPath(config.outDir);
        assets = config.build.assetsPrefix ? undefined : config.build.assets;
      },
      "astro:server:setup": ({ logger, server }) => {
        if (!outDir) {
          logger.warn(
            "Couldn't determine the output directory. Search assets will not be served.",
          );
          return;
        }
        server.middlewares.use(
          serveFiles(outDir, [
            "/pagefind/",
            ...(assets ? [`/${assets}/`] : []),
          ]),
        );
      },
    },
    name: "@fshowalter/astro-pagefind",
  };
}
