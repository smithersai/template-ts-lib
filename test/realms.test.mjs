import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { deepMerge } from "../src/index";

it("merges plain objects from other realms but replaces their class instances", () => {
  const source = runInNewContext("({ options: { b: 2 }, date: new Date(42) })");
  const result = deepMerge({ options: { a: 1 }, date: new Date(0) }, source);

  expect(result.options).toStrictEqual({ a: 1, b: 2 });
  expect(result.date).toBe(source.date);
});

it("distinguishes foreign records from instances when a later source patches them", () => {
  const first = runInNewContext(`({
    editor: { theme: "light" },
    label: new (class Label { text = "old"; })(),
  })`);
  const second = runInNewContext(`({ editor: { size: 14 }, label: { color: "red" } })`);

  const result = deepMerge({ editor: null, label: null }, first, second);

  expect(result.editor).toStrictEqual({ theme: "light", size: 14 });
  expect(result.label).toEqual({ color: "red" });
});
