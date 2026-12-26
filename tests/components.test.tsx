import { readdirSync, readFileSync } from "node:fs";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Button } from "@/registry/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/registry/ui/dialog";
import { Input } from "@/registry/ui/input";
import { Switch } from "@/registry/ui/switch";
import { ThemeToggle } from "@/registry/ui/theme-toggle";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/ui/tabs";

afterEach(cleanup);

/** jsdom draws nothing, so contrast is checked in theme.test.ts and in a real browser. */
async function violations(node: Element = document.body) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((violation) => violation.id);
}

describe("Button", () => {
  test("does not submit a form unless asked to", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("button");
  });

  test("runs its action once while busy, and keeps its name", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    rerender(<Button busy onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(document.activeElement).toBe(button);
  });

  test("a busy submit button does not submit again", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(<form onSubmit={onSubmit}><Button busy type="submit">Send</Button></form>);
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("Input", () => {
  test("ties the label, hint and error to the field", async () => {
    render(<Input label="Email" hint="We only use it to reply." error="Enter an email address." />);
    const field = screen.getByRole("textbox", { name: "Email" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    const described = field.getAttribute("aria-describedby")!.split(" ")
      .map((id) => document.getElementById(id)?.textContent).join(" ");
    expect(described).toContain("Enter an email address.");
    expect(described).toContain("We only use it to reply.");
    expect(await violations()).toEqual([]);
  });

  test("is not marked invalid without an error", () => {
    render(<Input label="Email" />);
    const field = screen.getByRole("textbox", { name: "Email" });
    expect(field.hasAttribute("aria-invalid")).toBe(false);
    expect(field.hasAttribute("aria-describedby")).toBe(false);
  });
});

test("Switch turns on with Space", async () => {
  render(<Switch label="Email me updates" />);
  const control = screen.getByRole("switch", { name: "Email me updates" });
  expect(control.getAttribute("aria-checked")).toBe("false");
  control.focus();
  await userEvent.keyboard(" ");
  expect(control.getAttribute("aria-checked")).toBe("true");
  expect(await violations()).toEqual([]);
});

test("Tabs move with the arrow keys", async () => {
  render(
    <Tabs defaultValue="code">
      <TabsList aria-label="View">
        <TabsTab value="code">Code</TabsTab>
        <TabsTab value="preview">Preview</TabsTab>
      </TabsList>
      <TabsPanel value="code">Source</TabsPanel>
      <TabsPanel value="preview">Result</TabsPanel>
    </Tabs>
  );
  await userEvent.click(screen.getByRole("tab", { name: "Code" }));
  await userEvent.keyboard("{ArrowRight}{Enter}");
  const preview = screen.getByRole("tab", { name: "Preview" });
  expect(document.activeElement).toBe(preview);
  await waitFor(() => expect(preview.getAttribute("aria-selected")).toBe("true"));
  await waitFor(() => expect(screen.getByRole("tabpanel").textContent).toBe("Result"));
  expect(await violations()).toEqual([]);
});

test("Dialog opens, is named, closes with Escape and gives focus back", async () => {
  render(
    <Dialog>
      <DialogTrigger render={<Button />}>Delete project</DialogTrigger>
      <DialogContent title="Delete this project?" description="This can't be undone.">
        <DialogClose render={<Button variant="secondary" />}>Keep it</DialogClose>
      </DialogContent>
    </Dialog>
  );
  const trigger = screen.getByRole("button", { name: "Delete project" });
  await userEvent.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "Delete this project?" });
  expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent)
    .toBe("This can't be undone.");
  expect(await violations(dialog)).toEqual([]);
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(document.activeElement).toBe(trigger));
});

test("components take every color from the theme", () => {
  const raw = /#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(|\b(bg|text|border|ring|outline|fill|stroke|shadow|from|to)-(white|black|(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|pink|rose)-\d+)/i;
  const offenders = readdirSync("registry/ui")
    .filter((file) => raw.test(readFileSync(`registry/ui/${file}`, "utf8")));
  expect(offenders).toEqual([]);
});

test("components follow the .dark class, not Tailwind's dark variant", () => {
  const offenders = readdirSync("registry/ui")
    .filter((file) => /\bdark:/.test(readFileSync(`registry/ui/${file}`, "utf8")));
  expect(offenders).toEqual([]);
});

test("ThemeToggle reports the new mode and is named", async () => {
  const onCheckedChange = vi.fn();
  render(<ThemeToggle checked={false} onCheckedChange={onCheckedChange} />);
  const toggle = screen.getByRole("switch", { name: "Dark mode" });
  expect(toggle.getAttribute("aria-checked")).toBe("false");
  toggle.focus();
  await userEvent.keyboard("{Enter}");
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  expect(await violations()).toEqual([]);
});
