import { describe, expect, it } from "vitest";
import { deepMerge } from "./index";

const inputs = {
  omit: {},
  skip: { panel: undefined },
  off: { panel: false },
  tabs: { panel: ["home", "docs"] },
  empty: { panel: {} },
  defaults: { panel: { theme: "light", font: { size: 12, bold: true } } },
  dark: { panel: { theme: "dark" } },
  system: { panel: { font: null } },
  small: { panel: { font: { size: 0 } } },
  regular: { panel: { font: { bold: false } } },
} as const;
type Step = keyof typeof inputs;

function freezeTree(value: unknown) {
  if (value !== null && typeof value === "object") {
    Object.freeze(value);
    Object.values(value).forEach(freezeTree);
  }
}

function afterLastReset(newestFirst: Step[], ...resets: Step[]) {
  const stop = newestFirst.findIndex(step => resets.includes(step));
  return stop === -1 ? newestFirst : newestFirst.slice(0, stop);
}

// Search backwards for each leaf's latest write, stopping at a replacement
// of any ancestor. Only the original target can introduce an undefined panel.
function expected(history: Step[]) {
  const newest = [...history].reverse();
  const write = newest.find(step => step !== "omit" && step !== "skip");
  if (!write) return inputs[history[0]];
  if (write === "off" || write === "tabs") return inputs[write];

  const panel: Record<string, unknown> = {};
  const panelWrites = afterLastReset(newest, "off", "tabs");
  const theme = panelWrites.find(step => step === "defaults" || step === "dark");
  if (theme) panel.theme = inputs[theme].panel.theme;

  const fontWrites = afterLastReset(panelWrites, "system");
  const size = fontWrites.find(step => step === "defaults" || step === "small");
  const bold = fontWrites.find(step => step === "defaults" || step === "regular");
  if (size || bold) {
    const font: Record<string, unknown> = {};
    if (size) font.size = inputs[size].panel.font.size;
    if (bold) font.bold = inputs[bold].panel.font.bold;
    panel.font = font;
  } else if (panelWrites.includes("system")) {
    panel.font = null;
  }
  return { panel };
}

describe("deepMerge", () => {
  it("retains exactly the fields written since each ancestor was replaced", () => {
    freezeTree(inputs);
    const steps = Object.keys(inputs) as Step[];
    const pairs = steps.flatMap(a => steps.map(b => [a, b] as const));

    // All 10^4 ordered choices of target and three sources, including repeats.
    for (const [target, first] of pairs) {
      for (const [second, third] of pairs) {
        const history = [target, first, second, third];
        const result = deepMerge<Record<string, unknown>>(
          inputs[target],
          inputs[first],
          inputs[second],
          inputs[third],
        );
        expect(result, history.join(" -> ")).toStrictEqual(expected(history));
      }
    }
  });

  it("skips undefined during recursion but preserves it inside a replacement", () => {
    const shared = Object.freeze({ theme: undefined, size: 14 });
    const result = deepMerge<Record<string, unknown>>(
      { left: { theme: "light" }, right: null },
      { left: shared, right: shared },
      { right: { size: 0 } },
    );

    expect(result).toStrictEqual({
      left: { theme: "light", size: 14 },
      right: { theme: undefined, size: 0 },
    });
  });

  it("copies target symbols but applies only own enumerable string keys from a source", () => {
    const tag = Symbol("tag");
    const source = Object.assign(Object.create({ inherited: 1 }), {
      visible: 2,
      [tag]: "source",
    });
    Object.defineProperty(source, "hidden", { value: 3 });

    const result = deepMerge<Record<string, unknown>>({ [tag]: "target" }, source);
    expect(result).toStrictEqual({ visible: 2, [tag]: "target" });
  });
});
