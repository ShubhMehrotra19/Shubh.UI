"use client";

import { ComponentColors } from "./ComponentColors";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/registry/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/registry/ui/dialog";
import { Input } from "@/registry/ui/input";
import { Switch } from "@/registry/ui/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/ui/tabs";

export default function BothModes() {
  return (
    <>
      <ComponentColors />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Specimens mode="light" />
        <Specimens mode="dark" />
      </div>
    </>
  );
}

/** The five components as one small settings screen, drawn in the mode it is given. */
function Specimens({ mode }: { mode: "light" | "dark" }) {
  const section = useRef<HTMLElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    setError(name ? undefined : "Enter a project name.");
    if (!name) return;
    setSaving(true);
    setTimeout(() => setSaving(false), 1500);
  }

  return (
    <section
      ref={section}
      aria-label={`Components in ${mode} mode`}
      className={`${mode} min-w-0 rounded-cr bg-cr-canvas p-5 font-sample text-cr-ink sm:p-8`}
    >
      <Tabs defaultValue="project">
        <TabsList aria-label="Settings" className="-mx-4">
          <TabsTab value="project">Project</TabsTab>
          <TabsTab value="alerts">Alerts</TabsTab>
          <TabsTab value="billing" disabled>Billing</TabsTab>
        </TabsList>
        <TabsPanel value="project" className="pt-6">
          <form noValidate onSubmit={save} className="flex flex-col gap-5">
            <Input label="Project name" name="name" defaultValue="Night sky" error={error} />
            <Input
              label="Web address"
              name="address"
              defaultValue="night sky"
              error="Use letters, numbers and dashes only."
              hint="People will use this to find your project."
            />
            <Switch label="Show this project in search" defaultChecked />
            <Switch label="Let visitors leave comments" />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Button type="submit" busy={saving}>{saving ? "Saving" : "Save changes"}</Button>
              <Dialog>
                <DialogTrigger render={<Button variant="secondary" />}>Delete project</DialogTrigger>
                <DialogContent
                  container={section}
                  title="Delete Night sky?"
                  description="This removes the project and its 12 pages for everyone. You can't undo it."
                >
                  <div className="mt-6 flex flex-wrap justify-end gap-3">
                    <DialogClose render={<Button variant="ghost" />}>Keep it</DialogClose>
                    <DialogClose render={<Button variant="danger" />}>Delete project</DialogClose>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </form>
        </TabsPanel>
        <TabsPanel value="alerts" className="flex flex-col gap-5 pt-6">
          <Switch label="Email me when someone comments" defaultChecked />
          <Switch label="Send a weekly summary" />
          <Switch label="Product news (not available yet)" disabled />
        </TabsPanel>
      </Tabs>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Button>Primary</Button>
        <Button variant="gold">Gold</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg">Large</Button>
        <Button disabled>Disabled</Button>
      </div>
    </section>
  );
}
