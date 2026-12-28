import { describe, expect, it } from "vitest";
import { deepMerge } from "./index";

describe("deepMerge", () => {
  it("returns a fresh object even without sources", () => {
    const target = { a: 1 };
    const result = deepMerge(target);

    expect(result).toStrictEqual(target);
    expect(result).not.toBe(target);
  });

  it("adds and overrides keys across sources without changing the target", () => {
    const target = { a: 1 };
    const result = deepMerge<Record<string, number>>(target, { b: 2 }, { a: 4, c: 3 });

    expect(result).toStrictEqual({ a: 4, b: 2, c: 3 });
    expect(target).toStrictEqual({ a: 1 });
  });

  it.each([
    { order: "b then c", reverse: false, expected: 2 },
    { order: "c then b", reverse: true, expected: 1 },
  ])("merges nested keys in order ($order) without mutating inputs", ({ reverse, expected }) => {
    const target = { nested: { a: 1, shared: 0 } };
    const b = { nested: { b: 2, shared: 1 } };
    const c = { nested: { c: 3, shared: 2 } };
    const sources = reverse ? [c, b] : [b, c];

    const result = deepMerge<{ nested: Record<string, number> }>(target, ...sources);

    expect(result).toStrictEqual({ nested: { a: 1, b: 2, c: 3, shared: expected } });
    expect(target.nested).toStrictEqual({ a: 1, shared: 0 });
    expect(b.nested).toStrictEqual({ b: 2, shared: 1 });
    expect(c.nested).toStrictEqual({ c: 3, shared: 2 });
  });

  it("ignores undefined without adding absent keys or erasing earlier values", () => {
    const result = deepMerge<Record<string, unknown>>(
      { nested: { keep: 1 } },
      { added: 2 },
      { added: undefined, absent: undefined, nested: { keep: undefined } },
    );

    expect(result).toStrictEqual({ nested: { keep: 1 }, added: 2 });
  });

  it("accepts explicit falsy overrides, including null in place of an object", () => {
    const result = deepMerge<Record<string, unknown>>(
      { count: 1, enabled: true, label: "old", options: { saved: true } },
      { count: 0, enabled: false, label: "", options: null },
    );

    expect(result).toStrictEqual({ count: 0, enabled: false, label: "", options: null });
  });

  it("skips undefined overrides without inspecting the previous value", () => {
    const value = new Proxy({}, {
      getPrototypeOf() {
        throw new Error("unexpected prototype inspection");
      },
    });
    const result = deepMerge({ value }, { value: undefined });
    expect(result.value === value).toBe(true);
  });

  it("replaces objects whose custom prototype borrows Object as its constructor", () => {
    const prototype = Object.assign(Object.create(null), { constructor: Object });
    const options = Object.assign(Object.create(prototype), { b: 2 });
    const result = deepMerge({ options: { a: 1 } }, { options });
    expect(result.options).toBe(options);
  });

  it("keeps replacement dates and class instances intact", () => {
    class Label {
      text = "new";
    }
    const date = new Date(1000);
    const label = new Label();
    const result = deepMerge<Record<string, unknown>>(
      { date: new Date(0), label: { old: true }, options: new Label() },
      { date, label, options: { enabled: true } },
    );

    expect(result.date).toBe(date);
    expect(result.label).toBe(label);
    expect(result.options).toStrictEqual({ enabled: true });
  });

  it("merges null-prototype dictionaries without mutating them", () => {
    const first = Object.assign(Object.create(null), { a: 1 });
    const second = Object.assign(Object.create(null), { b: 2 });
    const result = deepMerge({ options: first }, { options: second });

    expect(result.options).toStrictEqual({ a: 1, b: 2 });
    expect(Object.keys(first)).toEqual(["a"]);
    expect(Object.keys(second)).toEqual(["b"]);
  });

  it("replaces arrays instead of merging them by index", () => {
    const result = deepMerge({ items: [1, 2] }, { items: [3] });
    expect(result.items).toStrictEqual([3]);
  });
});
