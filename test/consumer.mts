import { deepMerge } from "template-ts-lib";

type State = { kind: "idle" } | { kind: "ready"; value: string };
declare const state: State;

const copy: State = deepMerge(state);
const ready: State = deepMerge<State>(
  { kind: "ready", value: "first" },
  { value: "second" },
  { kind: "ready" },
);
// @ts-expect-error The ready variant requires a value.
deepMerge<State>({ kind: "idle" }, { kind: "ready" });
// @ts-expect-error A union target must be narrowed before applying variant-specific patches.
deepMerge(state, { kind: "ready" });
