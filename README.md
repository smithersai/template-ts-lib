# template-ts-lib

Publish-ready TypeScript library skeleton. Uses tsup to produce ESM, CommonJS, and declaration files with a correct package.json exports map.

```sh
pnpm install
pnpm build
pnpm test
```

## Publishing

1. Update `version` in `package.json`.
2. Run `pnpm build` to generate `dist/`.
3. Run `npm publish` (or `pnpm publish`).
