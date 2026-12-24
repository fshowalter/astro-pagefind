import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";

import { serveFiles } from "./serveFiles.js";

/** @type {string} */
let root;
/** @type {import("node:http").Server} */
let server;
/** @type {string} */
let origin;

before(async () => {
  root = await mkdtemp(path.join(tmpdir(), "serve-files-"));
  await mkdir(path.join(root, "pagefind", "fragment"), { recursive: true });
  await mkdir(path.join(root, "_astro"));
  await writeFile(path.join(root, "pagefind", "pagefind.js"), "export {};");
  await writeFile(
    path.join(root, "pagefind", "fragment", "en_1.pf_fragment"),
    "x",
  );
  await writeFile(path.join(root, "_astro", "poster.avif"), "img");
  await writeFile(path.join(root, "secret.txt"), "secret");

  const serve = serveFiles(root, ["/pagefind/", "/_astro/"]);
  server = createServer((req, res) => {
    serve(req, res, () => {
      res.statusCode = 404;
      res.end("next");
    });
  });
  await new Promise((resolve) => {
    server.listen(0, () => resolve(undefined));
  });
  const address = /** @type {import("node:net").AddressInfo} */ (
    server.address()
  );
  origin = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await rm(root, { force: true, recursive: true });
});

/**
 * @param {string} urlPath
 * @param {RequestInit} [init]
 */
async function get(urlPath, init) {
  const response = await globalThis.fetch(`${origin}${urlPath}`, init);
  return { body: await response.text(), response };
}

describe("serveFiles", () => {
  it("serves a file under a prefix with its content type", async () => {
    const { body, response } = await get("/pagefind/pagefind.js");

    assert.equal(response.status, 200);
    assert.equal(
      response.headers.get("content-type"),
      "text/javascript; charset=utf-8",
    );
    assert.equal(body, "export {};");
  });

  it("serves files under every prefix", async () => {
    const { response } = await get("/_astro/poster.avif");

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "image/avif");
  });

  it("serves an unknown extension as octet-stream", async () => {
    const { response } = await get("/pagefind/fragment/en_1.pf_fragment");

    assert.equal(
      response.headers.get("content-type"),
      "application/octet-stream",
    );
  });

  it("ignores the query string", async () => {
    const { response } = await get("/pagefind/pagefind.js?v=1");

    assert.equal(response.status, 200);
  });

  it("answers HEAD without a body", async () => {
    const { body, response } = await get("/pagefind/pagefind.js", {
      method: "HEAD",
    });

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-length"), "10");
    assert.equal(body, "");
  });

  it("passes other paths to next", async () => {
    const { body } = await get("/secret.txt");

    assert.equal(body, "next");
  });

  it("passes a missing file to next", async () => {
    const { body } = await get("/pagefind/missing.js");

    assert.equal(body, "next");
  });

  it("passes a folder to next", async () => {
    const { body } = await get("/pagefind/fragment");

    assert.equal(body, "next");
  });

  it("passes an encoded path out of the prefix to next", async () => {
    const { body } = await get("/pagefind/..%2fsecret.txt");

    assert.equal(body, "next");
  });

  it("passes a malformed path to next", async () => {
    const { body } = await get("/pagefind/%E0%A4%A");

    assert.equal(body, "next");
  });

  it("passes other methods to next", async () => {
    const { body } = await get("/pagefind/pagefind.js", { method: "POST" });

    assert.equal(body, "next");
  });
});
