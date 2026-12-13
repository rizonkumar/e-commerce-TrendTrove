import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { EMPTY_FILTERS, parseFilters, serializeFilters, type Filters } from "./filters";

/** Filters live in the URL so results can be shared, bookmarked and navigated back to. */
export const useFilters = () => {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);

  const update = useCallback(
    (patch: Partial<Filters>) =>
      setParams(serializeFilters({ ...parseFilters(params), ...patch }), {
        replace: true,
        preventScrollReset: true,
      }),
    [params, setParams],
  );

  const reset = useCallback(
    () =>
      setParams(serializeFilters({ ...EMPTY_FILTERS, q: filters.q, sort: filters.sort }), {
        replace: true,
      }),
    [filters.q, filters.sort, setParams],
  );

  return { filters, update, reset };
};
