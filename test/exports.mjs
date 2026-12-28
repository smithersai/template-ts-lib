import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { deepMerge } from "template-ts-lib";

const require = createRequire(import.meta.url);
for (const merge of [deepMerge, require("template-ts-lib").deepMerge]) {
  assert.deepEqual(merge({ width: 10 }, { width: 20 }), { width: 20 });
}
