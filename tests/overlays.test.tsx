import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Accordion, AccordionItem } from "@/registry/ui/accordion";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { CommandMenu } from "@/registry/ui/command-menu";
import { Drawer, DrawerContent, DrawerTrigger } from "@/registry/ui/drawer";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/registry/ui/menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { Skeleton } from "@/registry/ui/skeleton";
import { toast, Toaster } from "@/registry/ui/toast";
import { Tooltip } from "@/registry/ui/tooltip";
import { violations } from "./axe";

test("Drawer is named, closes with Escape and gives focus back", async () => {
  render(<Drawer><DrawerTrigger render={<Button />}>Filters</DrawerTrigger><DrawerContent title="Filter results">Options</DrawerContent></Drawer>);
  const trigger = screen.getByRole("button", { name: "Filters" });
  await userEvent.click(trigger);
  const drawer = await screen.findByRole("dialog", { name: "Filter results" });
  expect(await violations(drawer)).toEqual([]);
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(document.activeElement).toBe(trigger));
});

test("Menu runs an item from the keyboard and closes", async () => {
  const onRename = vi.fn();
  const onDelete = vi.fn();
  render(<Menu><MenuTrigger render={<Button />}>Actions</MenuTrigger><MenuContent><MenuItem onClick={onRename}>Rename</MenuItem><MenuItem tone="danger" disabled onClick={onDelete}>Delete</MenuItem></MenuContent></Menu>);
  screen.getByRole("button", { name: "Actions" }).focus();
  await userEvent.keyboard("{Enter}");
  expect(await violations(await screen.findByRole("menu"))).toEqual([]);
  await userEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
  expect(onDelete).not.toHaveBeenCalled();
  screen.getByRole("menuitem", { name: "Rename" }).focus();
  await userEvent.keyboard("{Enter}");
  expect(onRename).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
});

test("Popover is named by its title", async () => {
  render(<Popover><PopoverTrigger render={<Button />}>Share</PopoverTrigger><PopoverContent title="Share this page">Link</PopoverContent></Popover>);
  await userEvent.click(screen.getByRole("button", { name: "Share" }));
  expect(await screen.findByRole("dialog", { name: "Share this page" })).toBeTruthy();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("Tooltip shows on keyboard focus and describes the control", async () => {
  render(<Tooltip content="Copies the link"><Button>Copy</Button></Tooltip>);
  await userEvent.tab();
  // Once for screen readers, once on screen.
  await waitFor(() => expect(screen.getAllByText("Copies the link")).toHaveLength(2));
  const button = screen.getByRole("button", { name: "Copy" });
  expect(document.getElementById(button.getAttribute("aria-describedby")!)?.textContent).toBe("Copies the link");
});

test("Accordion opens a section and ties it to its heading", async () => {
  render(<Accordion><AccordionItem title="Is it free?">Yes.</AccordionItem><AccordionItem title="Can I edit it?">Of course.</AccordionItem></Accordion>);
  const question = screen.getByRole("button", { name: "Is it free?" });
  expect(question.getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(question);
  expect(question.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText("Yes.")).toBeTruthy();
  expect(await violations()).toEqual([]);
});

test("toast shows a message, runs its action and can be dismissed", async () => {
  const undo = vi.fn();
  render(<Toaster />);
  act(() => { toast({ title: "Project deleted", description: "It is gone for everyone.", action: { label: "Undo", onClick: undo } }); });
  expect(await screen.findByText("Project deleted")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(undo).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByText("Project deleted")).toBeNull());
  act(() => { toast({ title: "Could not save", tone: "danger" }); });
  // Urgent ones are announced at once, by a separate alert.
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Could not save"));
  await userEvent.click(screen.getByLabelText("Dismiss"));
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Could not save", hidden: true })).toBeNull());
});

test("CommandMenu finds a command by keyword and runs it", async () => {
  const onSelect = vi.fn();
  const onOpenChange = vi.fn();
  render(<CommandMenu open onOpenChange={onOpenChange} commands={[
    { id: "new", label: "New project", group: "Projects", onSelect: () => {} },
    { id: "theme", label: "Change theme", group: "Settings", keywords: ["dark"], onSelect },
  ]} />);
  const field = await screen.findByRole("combobox", { name: "Search commands" });
  await userEvent.type(field, "dark");
  await waitFor(() => expect(screen.queryByRole("option", { name: /New project/ })).toBeNull());
  await userEvent.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("CommandMenu opens with its shortcut, but only when given one", async () => {
  const onOpenChange = vi.fn();
  const { rerender } = render(<CommandMenu open={false} onOpenChange={onOpenChange} commands={[]} />);
  await userEvent.keyboard("{Control>}k{/Control}");
  expect(onOpenChange).not.toHaveBeenCalled();
  rerender(<CommandMenu open={false} onOpenChange={onOpenChange} shortcut="k" commands={[]} />);
  await userEvent.keyboard("{Control>}k{/Control}");
  expect(onOpenChange).toHaveBeenCalledWith(true);
});

test("Skeleton is hidden from screen readers and Badge is plain text", () => {
  const { container } = render(<><Skeleton className="h-4" /><Badge tone="gold">New</Badge></>);
  expect(container.firstElementChild!.getAttribute("aria-hidden")).toBe("true");
  expect(screen.getByText("New")).toBeTruthy();
});
