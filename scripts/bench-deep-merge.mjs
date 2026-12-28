import assert from "node:assert/strict";
import { deepMerge } from "template-ts-lib";

for (const [editors, iterations] of [[1, 5_000], [64, 100]]) {
  const settings = make => Object.fromEntries(
    Array.from({ length: editors }, (_, i) => [`editor-${i}`, make(i)]),
  );
  const defaults = settings(i => ({ theme: "light", fontSize: 12 + i, tabs: ["home"] }));
  const workspace = settings(() => ({ theme: "dark", tabs: ["docs"] }));
  const user = settings(i => ({ fontSize: i % 2 ? 16 : undefined }));
  const expected = settings(i => ({ theme: "dark", fontSize: i % 2 ? 16 : 12 + i, tabs: ["docs"] }));
  const original = structuredClone([defaults, workspace, user]);
  const merge = () => deepMerge(defaults, workspace, user);
  assert.deepEqual(merge(), expected);

  function sample() {
    let result;
    const start = performance.now();
    for (let i = 0; i < iterations; i++) result = merge();
    const elapsed = performance.now() - start;
    assert.deepEqual(result, expected);
    return elapsed * 1000 / iterations;
  }

  sample();
  const samplesUs = Array.from({ length: 9 }, sample);
  assert.deepEqual([defaults, workspace, user], original);
  const medianUs = [...samplesUs].sort((a, b) => a - b)[4];
  console.log(JSON.stringify({ node: process.version, editors, iterations, medianUs, samplesUs }));
}
