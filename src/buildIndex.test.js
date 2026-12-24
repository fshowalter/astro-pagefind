import assert from "node:assert/strict";
import { access, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { close } from "pagefind";

import { buildIndex } from "./buildIndex.js";

/** @type {string} */
let outDir;

before(async () => {
  outDir = await mkdtemp(path.join(tmpdir(), "build-index-"));
  for (const [name, title] of [
    ["index.html", "Home"],
    ["about.html", "About"],
  ]) {
    await writeFile(
      path.join(outDir, name),
      `<html lang="en"><body><main data-pagefind-body><h1>${title}</h1><p>Some words about ${title}.</p></main></body></html>`,
    );
  }
});

after(async () => {
  await close();
  await rm(outDir, { force: true, recursive: true });
});

function recordingLogger() {
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const infos = [];
  return {
    errors,
    infos,
    logger: {
      /** @param {string} message */
      error: (message) => errors.push(message),
      /** @param {string} message */
      info: (message) => infos.push(message),
    },
  };
}

describe("buildIndex", () => {
  it("indexes the built pages and writes the index into outDir/pagefind", async () => {
    const { errors, infos, logger } = recordingLogger();

    await buildIndex(outDir, logger);

    assert.deepEqual(errors, []);
    assert.equal(infos[0], "Pagefind indexed 2 pages");
    assert.equal(
      infos[1],
      `Pagefind wrote index to ${path.join(outDir, "pagefind")}`,
    );
    await access(path.join(outDir, "pagefind", "pagefind.js"));
  });
});
