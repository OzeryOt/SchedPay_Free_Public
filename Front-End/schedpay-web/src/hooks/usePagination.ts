import { useMemo } from "react";

export function usePagination<T>(items: readonly T[], page: number, pageSize: number) {
  return useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);

    const startIndex = (safePage - 1) * pageSize;
    const endIndexExclusive = Math.min(startIndex + pageSize, items.length);

    const paged = items.slice(startIndex, endIndexExclusive);

    return { totalPages, safePage, startIndex, endIndexExclusive, paged };
  }, [items, page, pageSize]);
}
