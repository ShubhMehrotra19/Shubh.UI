"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/registry/lib/cn";
import { Icon } from "@/registry/lib/icons";
import { option, type Container } from "@/registry/lib/popup";

export type Command = {
  id: string;
  label: string;
  onSelect: () => void;
  /** Commands with the same group are listed together under its name. */
  group?: string;
  /** Other words people might type for this. */
  keywords?: string[];
  /** Its own shortcut, in words. Showing it doesn't make it work. */
  hint?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export type CommandMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: Command[];
  /** A letter that opens it with Ctrl or Command. Left out, there is no shortcut. */
  shortcut?: string;
  placeholder?: string;
  emptyText?: string;
  container?: Container;
};

export function CommandMenu({ open, onOpenChange, shortcut, container, ...props }: CommandMenuProps) {
  useEffect(() => {
    if (!shortcut) return;
    function handleKeys(event: globalThis.KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== shortcut!.toLowerCase()) return;
      event.preventDefault();
      onOpenChange(!open);
    }
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  }, [shortcut, open, onOpenChange]);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Dialog.Portal container={container}>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-cr-veil transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          aria-label="Commands"
          className="fixed inset-x-0 top-[max(1rem,12svh)] z-50 mx-auto flex max-h-[min(28rem,76svh)] w-[calc(100%-2rem)] max-w-lg flex-col overflow-hidden rounded-cr border border-cr-line bg-cr-surface text-cr-ink shadow-cr-float transition-[opacity,translate] duration-150 ease-out outline-none data-ending-style:-translate-y-1 data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none"
        >
          <CommandList {...props} close={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CommandList({
  commands,
  close,
  placeholder = "Search commands",
  emptyText = "No command matches.",
}: Pick<CommandMenuProps, "commands" | "placeholder" | "emptyText"> & { close: () => void }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = commands.filter(({ label, group = "", keywords = [] }) => {
    const text = [label, group, ...keywords].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const groups = [...new Set(found.map((command) => command.group ?? ""))].map((value) => ({
    value,
    items: found.filter((command) => (command.group ?? "") === value),
  }));

  return (
    <Autocomplete.Root
      inline
      open
      items={groups}
      filter={null}
      value={query}
      onValueChange={(next) => setQuery(next)}
      itemToStringValue={(command: Command) => command.label}
      autoHighlight="always"
      keepHighlight
    >
      <div className="flex items-center gap-3 border-b border-cr-line px-4">
        <Icon name="search" className="text-cr-muted" />
        <Autocomplete.Input
          aria-label="Search commands"
          placeholder={placeholder}
          className="h-12 w-full min-w-0 bg-transparent text-base text-cr-ink outline-none placeholder:text-cr-muted"
        />
      </div>
      <Autocomplete.Empty>
        <p className="px-4 py-8 text-center text-sm wrap-anywhere text-cr-muted">{emptyText}</p>
      </Autocomplete.Empty>
      <Autocomplete.List aria-label="Commands" className="min-h-0 scroll-py-2 overflow-y-auto overscroll-contain p-2 outline-none data-empty:p-0">
        {(group: (typeof groups)[number]) => (
          <Autocomplete.Group key={group.value} items={group.items} className="not-first:mt-2">
            {group.value && (
              <Autocomplete.GroupLabel className="px-2.5 py-1 text-xs font-semibold text-cr-muted">{group.value}</Autocomplete.GroupLabel>
            )}
            <Autocomplete.Collection>
              {(command: Command) => (
                <Autocomplete.Item
                  key={command.id}
                  value={command}
                  disabled={command.disabled}
                  onClick={() => {
                    close();
                    command.onSelect();
                  }}
                  className={cn(option, "min-h-10")}
                >
                  {command.icon}
                  <span className="min-w-0 flex-1">{command.label}</span>
                  {command.hint && <span className="shrink-0 text-xs text-cr-muted">{command.hint}</span>}
                </Autocomplete.Item>
              )}
            </Autocomplete.Collection>
          </Autocomplete.Group>
        )}
      </Autocomplete.List>
    </Autocomplete.Root>
  );
}
