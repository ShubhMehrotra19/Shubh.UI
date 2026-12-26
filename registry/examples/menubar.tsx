"use client";

import { useState } from "react";
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSeparator, MenuSub } from "@/registry/ui/menu";
import { Menubar, MenubarTrigger } from "@/registry/ui/menubar";
import { toast } from "@/registry/ui/toast";

/** The messages need one `<Toaster />`, in the root layout. */

export default function MenubarExample() {
  const [grid, setGrid] = useState(true);
  return (
    <Menubar aria-label="Star map">
      <Menu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenuContent>
          <MenuItem onClick={() => toast({ title: "New map" })}>New map</MenuItem>
          <MenuSub label="Export">
            <MenuItem onClick={() => toast({ title: "Exported as PDF" })}>PDF</MenuItem>
            <MenuItem onClick={() => toast({ title: "Exported as PNG" })}>PNG</MenuItem>
          </MenuSub>
          <MenuSeparator />
          <MenuItem onClick={() => toast({ title: "Sent to the printer" })}>Print</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenuContent>
          <MenuCheckboxItem checked={grid} onCheckedChange={setGrid}>Grid</MenuCheckboxItem>
          <MenuCheckboxItem defaultChecked>Star names</MenuCheckboxItem>
        </MenuContent>
      </Menu>
    </Menubar>
  );
}
