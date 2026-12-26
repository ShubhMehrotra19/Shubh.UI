"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";

export type TreeItem = { id: string; label: string; children?: TreeItem[] };

export type TreeViewProps = {
  "aria-label": string;
  items: TreeItem[];
  /** The chosen item. */
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Ids of the branches that start open. */
  defaultOpen?: string[];
  className?: string;
};

type Row = { item: TreeItem; level: number; place: number; size: number; parent?: string };

/** Things inside other things, such as folders and files. */
export function TreeView({ "aria-label": name, items, value, defaultValue, onValueChange, defaultOpen = [], className }: TreeViewProps) {
  const [open, setOpen] = useState(() => new Set(defaultOpen));
  const [own, setOwn] = useState(defaultValue ?? null);
  const [focused, setFocused] = useState<string | null>(null);
  const tree = useRef<HTMLUListElement>(null);
  const chosen = value === undefined ? own : value;

  const flatten = (list: TreeItem[], level = 1, parent?: string): Row[] =>
    list.flatMap((item, index) => [
      { item, level, place: index + 1, size: list.length, parent },
      ...(item.children && open.has(item.id) ? flatten(item.children, level + 1, item.id) : []),
    ]);
  const rows = flatten(items);
  // The one row Tab lands on.
  const stop = rows.find((row) => row.item.id === focused) ?? rows.find((row) => row.item.id === chosen) ?? rows[0];

  function toggle(id: string, next = !open.has(id)) {
    const copy = new Set(open);
    if (next) copy.add(id);
    else copy.delete(id);
    setOpen(copy);
  }

  function choose(id: string) {
    setOwn(id);
    onValueChange?.(id);
  }

  function go(row?: Row) {
    if (!row) return;
    setFocused(row.item.id);
    tree.current?.querySelectorAll<HTMLElement>("[role=treeitem]")[rows.indexOf(row)]?.focus();
  }

  function handleKeys(event: KeyboardEvent, index: number) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { item, parent } = rows[index];
    const isOpen = !!item.children && open.has(item.id);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const [inward, outward] = rtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    if (event.key === "ArrowDown") go(rows[index + 1]);
    else if (event.key === "ArrowUp") go(rows[index - 1]);
    else if (event.key === "Home") go(rows[0]);
    else if (event.key === "End") go(rows.at(-1));
    else if (event.key === inward) {
      if (item.children && !isOpen) toggle(item.id, true);
      else if (isOpen && item.children!.length > 0) go(rows[index + 1]);
    } else if (event.key === outward) {
      if (isOpen) toggle(item.id, false);
      else go(rows.find((row) => row.item.id === parent));
    } else if (event.key === "Enter" || event.key === " ") {
      choose(item.id);
      if (item.children) toggle(item.id);
    } else if (event.key.length === 1) {
      const letter = event.key.toLowerCase();
      go([...rows.slice(index + 1), ...rows.slice(0, index)].find((row) => row.item.label.toLowerCase().startsWith(letter)));
    } else return;
    event.preventDefault();
  }

  return (
    <ul ref={tree} role="tree" aria-label={name} className={cn("min-w-0 text-sm text-cr-ink", className)}>
      {rows.map(({ item, level, place, size }, index) => (
        <li
          key={item.id}
          role="treeitem"
          aria-level={level}
          aria-posinset={place}
          aria-setsize={size}
          aria-expanded={item.children ? open.has(item.id) : undefined}
          aria-selected={item.id === chosen}
          tabIndex={item.id === stop?.item.id ? 0 : -1}
          onFocus={() => setFocused(item.id)}
          onKeyDown={(event) => handleKeys(event, index)}
          onClick={() => {
            choose(item.id);
            if (item.children) toggle(item.id);
          }}
          style={{ paddingInlineStart: `${0.5 + (level - 1) * 1.25}rem` }}
          className="cr-focus flex min-h-8 cursor-pointer items-center gap-1.5 rounded-cr py-1 pe-2 wrap-anywhere select-none hover:bg-cr-subtle focus-visible:relative aria-selected:bg-cr-soft aria-selected:font-medium aria-selected:text-cr-on-soft pointer-coarse:min-h-11 forced-colors:aria-selected:forced-color-adjust-none forced-colors:aria-selected:bg-[Highlight] forced-colors:aria-selected:text-[HighlightText]"
        >
          {item.children ? <Icon name="right" className={cn("transition-transform duration-150 motion-reduce:transition-none", open.has(item.id) ? "rotate-90" : "rtl:-scale-x-100")} /> : <span className="w-4 shrink-0" />}
          <span className="min-w-0">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
