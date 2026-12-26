"use client";

import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/registry/ui/context-menu";
import { MenuItem, MenuSeparator, MenuSub } from "@/registry/ui/menu";
import { toast } from "@/registry/ui/toast";

/** The messages need one `<Toaster />`, in the root layout. */

export default function ContextMenuExample() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-40 w-full max-w-md place-items-center border border-dashed border-cr-control p-4 text-center text-sm text-cr-muted">
        Right click here, or press and hold
      </ContextMenuTrigger>
      <ContextMenuContent>
        <MenuItem onClick={() => toast({ title: "Photo opened" })}>Open</MenuItem>
        <MenuSub label="Move to">
          <MenuItem onClick={() => toast({ title: "Moved to Moon" })}>Moon</MenuItem>
          <MenuItem onClick={() => toast({ title: "Moved to Planets" })}>Planets</MenuItem>
        </MenuSub>
        <MenuSeparator />
        <MenuItem tone="danger" onClick={() => toast({ title: "Photo deleted" })}>Delete</MenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
