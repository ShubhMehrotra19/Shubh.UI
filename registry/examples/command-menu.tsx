"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { CommandMenu, type Command } from "@/registry/ui/command-menu";
import { toast } from "@/registry/ui/toast";

const run = (title: string) => () => void toast({ title });

const commands: Command[] = [
  { id: "new", label: "New project", group: "Projects", keywords: ["create", "add"], onSelect: run("Project created") },
  { id: "import", label: "Import files", group: "Projects", keywords: ["upload"], onSelect: run("Choose files to import") },
  { id: "invite", label: "Invite someone", group: "Team", keywords: ["member", "share"], onSelect: run("Invitation started") },
  { id: "billing", label: "Billing", group: "Team", keywords: ["invoice", "plan"], onSelect: run("Billing opened") },
];

/** The messages need one `<Toaster />`, in the root layout. */
export default function CommandMenuExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Search commands</Button>
      <CommandMenu open={open} onOpenChange={setOpen} shortcut="k" commands={commands} />
    </>
  );
}
