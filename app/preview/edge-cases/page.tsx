"use client";

import { useRef } from "react";
import { Button } from "@/registry/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/registry/ui/dialog";
import { Switch } from "@/registry/ui/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/ui/tabs";

const name = "the quarterly report for the northern region";
const file = "quarterly_report_final_version_approved_by_everyone_2026.pdf";

/** Awkward content the components must survive. scripts/check-preview.mjs opens it. */
export default function EdgeCases() {
  const dark = useRef<HTMLDivElement>(null);
  return (
    <main className="flex flex-col items-start gap-8 p-5">
      <h1 className="text-lg font-semibold">Edge cases</h1>
      <div className="w-50" data-case="labels">
        <Button>Delete {name}</Button>
        <Button>
          <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-current"><circle cx="8" cy="8" r="6" /></svg>
          Delete {name}
        </Button>
        <Button><>Delete {name}</></Button>
        <Button><span>Delete {name}</span></Button>
      </div>
      <div className="flex w-50 items-center gap-2" data-case="row">
        <span>Label</span>
        <Button>Delete {name}</Button>
      </div>
      <Switch label="Off" />
      <Switch label="On" defaultChecked />
      <Tabs defaultValue="one">
        <TabsList aria-label="Sample">
          <TabsTab value="one">One</TabsTab>
          <TabsTab value="two">Two</TabsTab>
        </TabsList>
        <TabsPanel value="one">First</TabsPanel>
        <TabsPanel value="two">Second</TabsPanel>
      </Tabs>
      <Dialog>
        <DialogTrigger render={<Button />}>Long word</DialogTrigger>
        <DialogContent title={`Delete ${file}?`} description={`${file} will be gone.`} />
      </Dialog>
      <Dialog>
        <DialogTrigger render={<Button />}>Long text</DialogTrigger>
        <DialogContent title="Terms" description={"A long paragraph of terms. ".repeat(200)}>
          <Button className="mt-6">Agree</Button>
        </DialogContent>
      </Dialog>
      <div ref={dark} className="dark bg-cr-canvas p-5" data-case="dark">
        <Dialog>
          <DialogTrigger render={<Button />}>In the dark</DialogTrigger>
          <DialogContent container={dark} title="Still dark" />
        </Dialog>
      </div>
    </main>
  );
}
