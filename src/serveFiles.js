import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";

/** @type {Record<string, string>} */
const contentTypes = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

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
export function serveFiles(root, prefixes) {
  const folders = prefixes.map((prefix) => path.join(root, prefix, path.sep));

  return (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();

    const file = resolve(root, req.url);
    if (!file || folders.every((folder) => !file.startsWith(folder))) {
      return next();
    }

    stat(file).then(
      (info) => {
        if (!info.isFile()) return next();
        res.setHeader(
          "Content-Type",
          contentTypes[path.extname(file).toLowerCase()] ??
            "application/octet-stream",
        );
        res.setHeader("Content-Length", info.size);
        res.setHeader("Cache-Control", "no-store");
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        createReadStream(file)
          .on("error", (error) => res.destroy(error))
          .pipe(res);
      },
      () => next(),
    );
  };
}

/**
 * The file a request URL names under `root`, or undefined if it can't be read.
 * @param {string} root
 * @param {string | undefined} url
 * @returns {string | undefined}
 */
function resolve(root, url = "/") {
  try {
    const { pathname } = new URL(url, "http://localhost");
    return path.join(root, decodeURIComponent(pathname));
  } catch {
    return undefined;
  }
}
