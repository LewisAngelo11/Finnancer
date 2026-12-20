"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export const defaultPageSize = 5;

const footerClasses =
  "flex min-h-[calc(5.5rem+1px)] flex-col gap-3 border-t border-border px-5 py-4 sm:min-h-[calc(4rem+1px)] sm:flex-row sm:items-center sm:justify-between";
const pageButton =
  "grid size-7 place-items-center rounded-lg border border-border text-muted-foreground hover:bg-overlay disabled:cursor-not-allowed disabled:opacity-50 sm:size-8";

type Pagination = {
  page: number;
  totalPages: number;
  total: number;
  from: number;
  to: number;
  onChange: (page: number) => void;
};

export function usePagination<T>(items: readonly T[], pageSize = defaultPageSize) {
  const [requestedPage, setPage] = useState(1);
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  const start = (page - 1) * pageSize;
  const to = Math.min(start + pageSize, total);

  function changeFilter(setValue: (value: string) => void, value: string) {
    setValue(value);
    setPage(1);
  }

  return {
    rows: items.slice(start, to),
    changeFilter,
    pagination: {
      page,
      totalPages,
      total,
      from: total ? start + 1 : 0,
      to,
      onChange: setPage,
    },
  };
}

export function TablePaginationSkeleton() {
  return (
    <div aria-hidden="true" className={footerClasses}>
      <Skeleton width={176} height={16} />
      <div className="flex items-center gap-3">
        <Skeleton width={32} height={32} className="max-sm:max-h-7 max-sm:max-w-7" />
        <Skeleton width={84} height={14} />
        <Skeleton width={32} height={32} className="max-sm:max-h-7 max-sm:max-w-7" />
      </div>
    </div>
  );
}

type TablePaginationProps = {
  pagination: Pagination;
  singular: string;
  plural: string;
  loading?: boolean;
};

export function TablePagination({ pagination, singular, plural, loading }: TablePaginationProps) {
  if (loading) return <TablePaginationSkeleton />;

  const { page, totalPages, total, from, to, onChange } = pagination;
  const summary = total
    ? `Mostrando ${from}–${to} de ${total} ${total === 1 ? singular : plural}`
    : `0 ${plural}`;

  return (
    <div className={footerClasses}>
      <p role="status" title={summary} className="truncate text-xs tabular-nums text-muted-foreground">
        {summary}
      </p>
      {totalPages > 0 && (
        <nav aria-label={`Páginas de ${plural}`} className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            aria-label="Página anterior"
            className={pageButton}
            disabled={page === 1}
            onClick={() => onChange(page - 1)}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span aria-current="page" className="whitespace-nowrap text-xs font-medium tabular-nums text-muted-foreground">
            Página {page} de {totalPages}
          </span>
          <button
            type="button"
            aria-label="Página siguiente"
            className={pageButton}
            disabled={page === totalPages}
            onClick={() => onChange(page + 1)}
          >
            <ChevronRight className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
