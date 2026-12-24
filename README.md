# @fshowalter/astro-pagefind

An [Astro](https://astro.build) integration for [Pagefind](https://pagefind.app):

- **`astro build`:** indexes the build output and writes the index to
  `dist/pagefind/`.
- **`astro dev`:** serves the last build's `/pagefind/` and `/_astro/` from
  `dist/`, so search (and the images its results show) works locally after a
  build.

Failures while indexing are logged, not thrown, so a broken index never fails
the build.

## Install

`astro` is a peer dependency; `pagefind` comes with this package.

```
npm install -D @fshowalter/astro-pagefind
```

`astro.config.ts`:

```ts
import pagefind from "@fshowalter/astro-pagefind";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [pagefind()],
});
```

The search UI is up to the site: it loads `/pagefind/pagefind.js` from the
build output, not from this package.

## Development

`npm test` runs the tests, including one that builds a real index from fixture
pages. `types/` is generated from the JSDoc with `npm run build:types` and
committed; CI fails if it's stale.

Merging to `main` publishes a new patch version when anything shipped changed
(`index.js`, `src/`, `types/`, or the shipped `package.json` fields). A commit
with a `BREAKING CHANGE:` line makes it a major; the workflow's `bump` input
picks minor or major by hand.
