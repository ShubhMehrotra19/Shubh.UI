"use client";

import { Button } from "@/registry/ui/button";
import { Menu, MenuContent, MenuGroup, MenuItem, MenuSeparator, MenuTrigger } from "@/registry/ui/menu";
import { toast } from "@/registry/ui/toast";

/** The messages need one `<Toaster />`, in the root layout. */
export default function MenuExample() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>Project actions</MenuTrigger>
      <MenuContent>
        <MenuGroup label="Night sky">
          <MenuItem onClick={() => toast({ title: "Link copied" })}>Copy link</MenuItem>
          <MenuItem onClick={() => toast({ title: "Copy made" })}>Make a copy</MenuItem>
          <MenuItem disabled>Move to a team</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem tone="danger" onClick={() => toast({ title: "Project deleted" })}>
          Delete project
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
