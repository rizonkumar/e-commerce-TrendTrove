export type SortDirection = "asc" | "desc";

export interface Sort<K extends string> {
  key: K;
  direction: SortDirection;
}

/** Clicking the active column flips it; a new column starts in its natural direction. */
export const toggleSort = <K extends string>(
  current: Sort<K>,
  key: K,
  initial: SortDirection,
): Sort<K> =>
  current.key === key
    ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
    : { key, direction: initial };

export const compareText = (a: string, b: string) =>
  a.localeCompare(b, "en-IN", { sensitivity: "base" });

/** Apply a direction to an ascending comparison. */
export const directed = (result: number, direction: SortDirection) =>
  direction === "asc" ? result : -result;

/** Lower-case, trimmed text for forgiving searches. */
export const normalizeQuery = (value: string) => value.trim().toLowerCase().replace(/^#/, "");
