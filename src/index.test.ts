import { describe, expect, it } from "vitest";
import { deepMerge } from "./index";

describe("deepMerge", () => {
  it("merges flat objects", () => {
    expect(deepMerge<Record<string, number>>({ a: 1 }, { b: 2 })).toEqual({ a: 1, b: 2 });
  });

  it("overrides primitive values", () => {
    expect(deepMerge({ a: 1 }, { a: 2 })).toEqual({ a: 2 });
  });

  it("recursively merges nested objects", () => {
    const result = deepMerge<{ nested: Record<string, number> }>(
      { nested: { a: 1, b: 2 } },
      { nested: { b: 3, c: 4 } },
    );
    expect(result).toEqual({ nested: { a: 1, b: 3, c: 4 } });
  });

  it("does not mutate the target", () => {
    const target = { a: 1 };
    const result = deepMerge(target, { a: 2 });
    expect(target.a).toBe(1);
    expect(result.a).toBe(2);
  });

  it("handles multiple sources", () => {
    expect(deepMerge<Record<string, number>>({ a: 1 }, { b: 2 }, { c: 3 })).toEqual({
      a: 1,
      b: 2,
      c: 3,
    });
  });

  it("combines nested sources in order without mutating earlier records", () => {
    const target = { nested: { a: 1, shared: 0 } };
    const first = { nested: { b: 2, shared: 1 } };
    const last = { nested: { c: 3, shared: 2 } };

    for (const [left, right] of [[first, last], [last, first]]) {
      const result = deepMerge<{ nested: Record<string, number> }>(target, left, right);
      expect(result.nested).toEqual({ a: 1, b: 2, c: 3, shared: right.nested.shared });
    }
    expect(target.nested).toEqual({ a: 1, shared: 0 });
    expect(first.nested).toEqual({ b: 2, shared: 1 });
    expect(last.nested).toEqual({ c: 3, shared: 2 });
  });

  it("replaces arrays instead of merging them", () => {
    const result = deepMerge(
      { items: [1, 2] as unknown } as Record<string, unknown>,
      { items: [3] as unknown } as Record<string, unknown>,
    );
    expect(result.items).toEqual([3]);
  });
});
