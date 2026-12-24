/**
 * Connect-style middleware, as Vite's dev server takes.
 * @callback Middleware
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {(error?: unknown) => void} next
 * @returns {void}
 */
/**
 * Serves files from `root` whose URL path starts with one of `prefixes` (each
 * like "/pagefind/"). Anything else, a missing file, or a path that resolves
 * outside those folders goes to `next`. Meant for a dev server: no caching,
 * etags or ranges.
 * @param {string} root
 * @param {string[]} prefixes
 * @returns {Middleware}
 */
export function serveFiles(root: string, prefixes: string[]): Middleware;
/**
 * Connect-style middleware, as Vite's dev server takes.
 */
export type Middleware = (req: import("node:http").IncomingMessage, res: import("node:http").ServerResponse, next: (error?: unknown) => void) => void;
//# sourceMappingURL=serveFiles.d.ts.map