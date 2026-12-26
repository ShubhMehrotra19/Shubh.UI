"use client";

import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { control } from "@/registry/lib/field";
import { Icon } from "@/registry/lib/icons";
import { ScrollArea } from "@/registry/lib/scroll-area";
import { Checkbox } from "@/registry/ui/checkbox";
import { Skeleton } from "@/registry/ui/skeleton";

export type Column<Row> = {
  key: string;
  header: string;
  /** What the column sorts and searches by. For a date, give `2026-02-06` and show it with `cell`. */
  value: (row: Row) => string | number | null | undefined;
  /** What the cell shows, when that differs from its value. */
  cell?: (row: Row) => ReactNode;
  /** Put numbers at the end, so their digits line up. */
  align?: "start" | "end";
  sortable?: boolean;
};

export type DataTableProps<Row> = {
  /** Names the table for screen readers. */
  label: string;
  /** The first column should say what the row is: it also names the row's checkbox. */
  columns: Column<Row>[];
  rows: Row[];
  getRowId: (row: Row) => string;
  pageSize?: number;
  searchable?: boolean;
  /** Pass this and `onSelectedChange` to add checkboxes. */
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  loading?: boolean;
  /** Shown when there are no rows at all. */
  emptyText?: string;
  className?: string;
};

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const isEmpty = (value: unknown) => value === null || value === undefined || value === "";

export function DataTable<Row>({
  label,
  columns,
  rows,
  getRowId,
  pageSize = 10,
  searchable = false,
  selected,
  onSelectedChange,
  loading = false,
  emptyText = "Nothing here yet.",
  className,
}: DataTableProps<Row>) {
  const [sort, setSort] = useState<{ key: string; down: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [wantedPage, setPage] = useState(0);

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const found = words.length
      ? rows.filter((row) => {
          const text = columns.map((column) => column.value(row) ?? "").join(" ").toLowerCase();
          return words.every((word) => text.includes(word));
        })
      : rows;
    const column = columns.find((item) => item.key === sort?.key);
    if (!sort || !column) return found;
    return [...found].sort((first, second) => {
      const [a, b] = [column.value(first), column.value(second)];
      if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
      const order = typeof a === "number" && typeof b === "number" ? a - b : collator.compare(String(a), String(b));
      return sort.down ? -order : order;
    });
  }, [rows, columns, query, sort]);

  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const page = Math.min(wantedPage, pages - 1);
  const visible = shown.slice(page * pageSize, (page + 1) * pageSize);

  const canSelect = selected !== undefined && onSelectedChange !== undefined;
  const chosen = new Set(selected);
  const pageIds = visible.map(getRowId);
  const chosenHere = pageIds.filter((id) => chosen.has(id)).length;
  const span = columns.length + (canSelect ? 1 : 0);

  function toggle(ids: string[], on: boolean) {
    const rest = (selected ?? []).filter((id) => on || !ids.includes(id));
    onSelectedChange?.(on ? [...rest, ...ids.filter((id) => !chosen.has(id))] : rest);
  }

  function sortBy(key: string) {
    setPage(0);
    setSort(sort?.key !== key ? { key, down: false } : sort.down ? null : { key, down: true });
  }

  const step = (name: "first" | "left" | "right" | "last", text: string, to: number) => {
    const allowed = to >= 0 && to < pages && to !== page;
    return (
      <button
        type="button"
        aria-label={text}
        aria-disabled={!allowed || undefined}
        onClick={() => allowed && setPage(to)}
        className="cr-focus grid size-9 cursor-pointer place-items-center rounded-cr hover:bg-cr-subtle aria-disabled:cursor-not-allowed aria-disabled:opacity-40 pointer-coarse:size-11"
      >
        <Icon name={name} className="rtl:-scale-x-100" />
      </button>
    );
  };

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-3 text-sm text-cr-ink", className)}>
      {searchable && (
        <div className="relative w-full max-w-xs">
          <Icon name="search" className="pointer-events-none absolute inset-y-0 start-3 my-auto text-cr-muted" />
          <input
            type="search"
            aria-label={`Search ${label}`}
            placeholder="Search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            className={cn(control, "h-10 ps-9 pointer-coarse:h-11")}
          />
        </div>
      )}
      {loading && <p role="status" className="sr-only">Loading {label}</p>}
      <ScrollArea fit label={label} className="border-y border-cr-line">
        <table aria-label={label} aria-busy={loading || undefined} className="w-full border-collapse text-start">
          <thead>
            <tr className="border-b border-cr-line">
              {canSelect && (
                <th scope="col" className="w-0 py-2 ps-3 pe-1">
                  <Checkbox
                    hideLabel
                    label="Select all on this page"
                    checked={pageIds.length > 0 && chosenHere === pageIds.length}
                    indeterminate={chosenHere > 0 && chosenHere < pageIds.length}
                    disabled={!pageIds.length}
                    onCheckedChange={() => toggle(pageIds, chosenHere < pageIds.length)}
                  />
                </th>
              )}
              {columns.map(({ key, header, align, sortable = true }) => {
                const active = sort?.key === key ? sort : null;
                return (
                  <th
                    key={key}
                    scope="col"
                    aria-sort={active ? (active.down ? "descending" : "ascending") : undefined}
                    className={cn("px-1 py-1 text-start font-semibold whitespace-nowrap", align === "end" && "text-end")}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => sortBy(key)}
                        className="cr-focus inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-cr px-2 hover:bg-cr-subtle pointer-coarse:h-11"
                      >
                        {header}
                        <Icon
                          name={active ? "up" : "sort"}
                          className={cn("size-3.5", active ? "text-cr-focus" : "text-cr-muted", active?.down && "rotate-180")}
                        />
                      </button>
                    ) : (
                      <span className="px-2">{header}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading && !rows.length &&
              Array.from({ length: Math.min(pageSize, 5) }, (_, row) => (
                <tr key={row} className="border-b border-cr-line last:border-0">
                  {Array.from({ length: span }, (_, cell) => (
                    <td key={cell} className="px-3 py-3.5"><Skeleton className="h-4 min-w-4" /></td>
                  ))}
                </tr>
              ))}
            {!visible.length && !loading && (
              <tr>
                <td colSpan={span} className="px-3 py-10 text-center text-cr-muted">
                  {rows.length ? "Nothing matches your search." : emptyText}
                </td>
              </tr>
            )}
            {visible.map((row) => {
              const id = getRowId(row);
              return (
                <tr key={id} className={cn("border-b border-cr-line last:border-0", chosen.has(id) ? "bg-cr-soft/50" : "hover:bg-cr-subtle/60")}>
                  {canSelect && (
                    <td className="py-2 ps-3 pe-1">
                      <Checkbox
                        hideLabel
                        label={`Select ${columns[0]?.value(row) ?? id}`}
                        checked={chosen.has(id)}
                        onCheckedChange={(on) => toggle([id], on)}
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td key={column.key} className={cn("max-w-80 px-3 py-2.5 wrap-break-word", column.align === "end" && "text-end tabular-nums")}>
                      {column.cell ? column.cell(row) : column.value(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollArea>
      {rows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p aria-live="polite" className="text-cr-muted tabular-nums">
            {shown.length ? `${page * pageSize + 1} to ${page * pageSize + visible.length} of ${shown.length}` : "0 results"}
            {canSelect && selected.length > 0 && `, ${selected.length} selected`}
          </p>
          {pages > 1 && (
            <div className="flex items-center">
              {step("first", "First page", 0)}
              {step("left", "Previous page", page - 1)}
              {step("right", "Next page", page + 1)}
              {step("last", "Last page", pages - 1)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
