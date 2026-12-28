# template-ts-lib

Publish-ready TypeScript library skeleton. Uses tsup to produce ESM, CommonJS, and declaration files with a correct package.json exports map.

```sh
pnpm install
pnpm typecheck
pnpm test
```

`pnpm test` rebuilds both formats, type-checks ESM and CommonJS consumers under
Node16 resolution, loads both entry points in Node and runs the unit tests.

## Using `deepMerge`

After building, run this from the package root with Node.js.

```sh
node --input-type=module <<'JS'
import { deepMerge } from "template-ts-lib";

const defaults = { editor: { theme: "light" }, fontSize: 14, tabs: ["home"] };
const settings = deepMerge(defaults, { editor: { theme: "dark" }, tabs: ["docs"] });
console.log(JSON.stringify(settings));
// {"editor":{"theme":"dark"},"fontSize":14,"tabs":["docs"]}
JS
```

`deepMerge(target, ...sources)` starts with a shallow copy of the target and
applies each source's own enumerable string keys from left to right. It skips
`undefined`. Two nested values merge recursively only when each has
its own realm’s `Object.prototype` or `null` as its prototype. Otherwise the later value
replaces the earlier one, including `null`, arrays, dates and class instances.
Inputs stay unchanged. Unchanged and replacement objects can share references
with the inputs.

When `T` is a discriminated union, narrow the target before patching it.
Every source must match the same variant. For example, if a ready state
requires a value, replace an idle state with a complete ready state instead of
merging only the new discriminant. Copying a union without any patches still works.

The TypeScript signature accepts `Partial<T>` sources. Only top-level properties
are optional. For open-ended nested settings, use a dictionary type.

```ts
import { deepMerge } from "template-ts-lib";

const defaults: { editor: Record<string, string> } = {
  editor: { theme: "light", language: "en" },
};
const settings = deepMerge(defaults, { editor: { theme: "dark" } });
// settings.editor retains language and uses the new theme.
```

## Benchmarking `deepMerge`

Run `pnpm build` and then `pnpm bench` with Node.js 22 or later. Rebuild
after each change because the benchmark imports the package's ESM output.
It merges defaults, workspace settings and user overrides for one and 64
editors, checking the results and input immutability. Each JSON line reports
nine warm batch times and the median in microseconds per merge. Compare
samples on the same machine and Node version.

## Publishing

1. Choose a package name you can publish under. The template name is already
   taken on npm. Set `name` and `version` in `package.json`.
2. Replace `template-ts-lib` with the same name in `README.md`,
   `test/consumer.mts`, `test/consumer.cts`, `test/exports.mjs` and
   `scripts/bench-deep-merge.mjs`. These files import the package by name.
   If TypeScript reports `TS2307` after a rename, check for stale imports.
3. Run `pnpm typecheck` and `pnpm test` to rebuild and check both entry points.
   Run `npm pack --dry-run` to verify the package name, version and `dist/` files.
4. Run `npm publish` (or `pnpm publish`) when ready to release.
