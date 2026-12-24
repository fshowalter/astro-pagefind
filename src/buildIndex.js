import path from "node:path";
import { createIndex } from "pagefind";

/**
 * The logging an Astro integration gets; Astro's AstroIntegrationLogger fits.
 * @typedef {object} Logger
 * @property {(message: string) => void} error
 * @property {(message: string) => void} info
 */

/**
 * Indexes the built site in `outDir` and writes the index to `outDir/pagefind`.
 * Failures are logged, not thrown, so a broken index never fails the build.
 * @param {string} outDir The build output folder.
 * @param {Logger} logger
 * @returns {Promise<void>}
 */
export async function buildIndex(outDir, logger) {
  const { errors: createErrors, index } = await createIndex();
  if (!index) {
    logger.error("Pagefind failed to create index");
    for (const error of createErrors) logger.error(error);
    return;
  }

  try {
    const { errors: addErrors, page_count } = await index.addDirectory({
      path: outDir,
    });
    if (addErrors.length > 0) {
      logger.error("Pagefind failed to index files");
      for (const error of addErrors) logger.error(error);
      return;
    }
    logger.info(`Pagefind indexed ${page_count} pages`);

    const { errors: writeErrors, outputPath } = await index.writeFiles({
      outputPath: path.join(outDir, "pagefind"),
    });
    if (writeErrors.length > 0) {
      logger.error("Pagefind failed to write index");
      for (const error of writeErrors) logger.error(error);
      return;
    }
    logger.info(`Pagefind wrote index to ${outputPath}`);
  } finally {
    await index.deleteIndex();
  }
}
