import lib = require("template-ts-lib");

const settings = lib.deepMerge({ width: 10 }, { width: 20 });
const width: number = settings.width;
// @ts-expect-error The CommonJS declaration enforces the same source types.
lib.deepMerge({ width: 10 }, { width: "wide" });
