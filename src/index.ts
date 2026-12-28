// A copy needs no narrowing. When patching, keep the target and every
// source in the same member of a discriminated union.
type MergeArgs<T> =
  | [target: T]
  | (T extends unknown ? [target: T, ...sources: Partial<T>[]] : never);

export function deepMerge<T extends Record<string, unknown>>(...args: MergeArgs<T>): T;
export function deepMerge(
  target: Record<string, unknown>,
  ...sources: Record<string, unknown>[]
): Record<string, unknown> {
  const result = { ...target };

  for (const source of sources) {
    for (const key of Object.keys(source)) {
      const sourceVal = source[key];
      if (sourceVal === undefined) continue;
      const targetVal = result[key];
      result[key] = isPlainObject(targetVal) && isPlainObject(sourceVal)
        ? deepMerge(targetVal, sourceVal)
        : sourceVal;
    }
  }

  return result;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  if (prototype === null || prototype === Object.prototype) return true;

  // Each realm has its own Object.prototype. Check the native constructor
  // without reading a user-defined getter on the object or its prototype.
  if (Object.getPrototypeOf(prototype) !== null) return false;
  const constructor = Object.getOwnPropertyDescriptor(prototype, "constructor")?.value;
  return (
    typeof constructor === "function" &&
    Object.getOwnPropertyDescriptor(constructor, "prototype")?.value === prototype &&
    Function.prototype.toString.call(constructor) === Function.prototype.toString.call(Object)
  );
}
