let sequence = 0;

/**
 * Returns a deterministic, process-scoped identifier of the form `prefix-N`.
 *
 * A single monotonic counter keeps generated ids stable between a server render
 * and its client hydration: both walk the component tree in the same order, so
 * they allocate the same numbers. The prefix is preserved verbatim; only the
 * numeric suffix is generated.
 */
export function uid(prefix: string): string {
  return `${prefix}-${++sequence}`;
}
