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
export function buildIndex(outDir: string, logger: Logger): Promise<void>;
/**
 * The logging an Astro integration gets; Astro's AstroIntegrationLogger fits.
 */
export type Logger = {
    error: (message: string) => void;
    info: (message: string) => void;
};
//# sourceMappingURL=buildIndex.d.ts.map