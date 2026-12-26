import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, test, vi } from "vitest";
import registry from "@/registry.json";
import { Alert } from "@/registry/ui/alert";
import { AlertDialog } from "@/registry/ui/alert-dialog";
import { Autocomplete } from "@/registry/ui/autocomplete";
import { Avatar, AvatarGroup } from "@/registry/ui/avatar";
import { Breadcrumb } from "@/registry/ui/breadcrumb";
import { Button } from "@/registry/ui/button";
import { CheckboxGroup } from "@/registry/ui/checkbox-group";
import { CopyButton } from "@/registry/ui/copy-button";
import { DateRangePicker, type DateRange } from "@/registry/ui/date-range-picker";
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSub, MenuTrigger } from "@/registry/ui/menu";
import { NumberField } from "@/registry/ui/number-field";
import { Pagination } from "@/registry/ui/pagination";
import { PasswordField } from "@/registry/ui/password-field";
import { Progress } from "@/registry/ui/progress";
import { Rating, Stars } from "@/registry/ui/rating";
import { Stepper } from "@/registry/ui/stepper";
import { TagInput } from "@/registry/ui/tag-input";
import { Toggle, ToggleGroup } from "@/registry/ui/toggle-group";
import { TreeView } from "@/registry/ui/tree-view";
import { Card } from "@/registry/ui/card";
import { DatePicker } from "@/registry/ui/date-picker";
import { violations } from "./axe";

const form = () => screen.getByTestId("form") as HTMLFormElement;
const sent = (name: string) => new FormData(form()).getAll(name);
const show = (field: React.ReactNode) => render(<form data-testid="form">{field}<button type="reset">Reset</button></form>);
const reset = () => userEvent.click(screen.getByRole("button", { name: "Reset" }));

describe("every example", () => {
  test.each(registry.components.map(({ name }) => name))("%s has no accessibility problems", async (name) => {
    const { default: Example } = await import(`../registry/examples/${name}.tsx`);
    const { container } = render(<main><h1>Page</h1><h2>Part</h2><Example /></main>);
    expect(await violations(container)).toEqual([]);
  });
});

describe("number field", () => {
  test("steps, stays in range, sends a plain number and resets", async () => {
    show(<NumberField label="Guests" name="guests" min={1} max={3} defaultValue={2} />);
    await userEvent.click(screen.getByRole("button", { name: "More: Guests" }));
    await userEvent.click(screen.getByRole("button", { name: "More: Guests" }));
    expect(sent("guests")).toEqual(["3"]);
    await reset();
    await waitFor(() => expect(sent("guests")).toEqual(["2"]));
  });

  test("ties its label and error to the box", () => {
    render(<NumberField label="Guests" error="Choose at least one." />);
    const box = screen.getByLabelText("Guests");
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(box.getAttribute("aria-describedby")!)?.textContent).toBe("Choose at least one.");
  });
});

test("a password can be shown, and hides when the form is sent", async () => {
  show(<PasswordField label="Password" name="password" />);
  const box = screen.getByLabelText<HTMLInputElement>("Password");
  await userEvent.type(box, "moon");
  await userEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(box.type).toBe("text");
  fireEvent.submit(form());
  expect(box.type).toBe("password");
  expect(sent("password")).toEqual(["moon"]);
});

test("autocomplete suggests, and sends what was typed even when it isn't a suggestion", async () => {
  show(<Autocomplete label="City" name="city" suggestions={["Oslo", "Osaka"]} />);
  const box = screen.getByRole("combobox", { name: "City" });
  await userEvent.type(box, "Os");
  expect(await screen.findAllByRole("option")).toHaveLength(2);
  await userEvent.click(screen.getByRole("option", { name: "Osaka" }));
  expect(sent("city")).toEqual(["Osaka"]);
  await userEvent.clear(box);
  await userEvent.type(box, "Atlantis");
  expect(sent("city")).toEqual(["Atlantis"]);
  expect(screen.queryByRole("listbox")).toBeNull();
  await reset();
  await waitFor(() => expect(sent("city")).toEqual([""]));
});

describe("checkbox group", () => {
  const options = [{ value: "a", label: "A" }, { value: "b", label: "B" }, { value: "c", label: "C", disabled: true }];

  test("sends each choice, takes all of them at once and resets", async () => {
    show(<CheckboxGroup label="Topics" name="topics" allLabel="All" defaultValue={["a"]} options={options} />);
    expect(sent("topics")).toEqual(["a"]);
    const all = screen.getByRole("checkbox", { name: "All" });
    expect(all.getAttribute("aria-checked")).toBe("mixed");
    await userEvent.click(all);
    expect(sent("topics").sort()).toEqual(["a", "b"]);
    await reset();
    await waitFor(() => expect(sent("topics")).toEqual(["a"]));
  });
});

describe("rating", () => {
  test("chooses, sends and resets", async () => {
    show(<Rating label="Visit" name="visit" />);
    expect(sent("visit")).toEqual([]);
    await userEvent.click(screen.getByRole("radio", { name: "4 of 5" }));
    expect(sent("visit")).toEqual(["4"]);
    await reset();
    await waitFor(() => expect(sent("visit")).toEqual([]));
  });

  test("a rating to read says its number", () => {
    render(<Stars value={4.5} />);
    expect(screen.getByRole("img", { name: "4.5 of 5 stars" })).toBeTruthy();
  });
});

describe("tag input", () => {
  const tags = () => sent("tags");
  const box = () => screen.getByLabelText("Tags");

  test("adds with Enter, commas and leaving the box; ignores repeats; removes with Backspace", async () => {
    show(<TagInput label="Tags" name="tags" />);
    await userEvent.type(box(), "Moon{Enter}Mars,Moon{Enter}");
    expect(tags()).toEqual(["Moon", "Mars"]);
    await userEvent.type(box(), "Venus");
    await userEvent.tab();
    expect(tags()).toEqual(["Moon", "Mars", "Venus"]);
    await userEvent.type(box(), "{Backspace}");
    expect(tags()).toEqual(["Moon", "Mars"]);
    await userEvent.click(screen.getByRole("button", { name: "Remove Moon" }));
    expect(tags()).toEqual(["Mars"]);
    await reset();
    await waitFor(() => expect(tags()).toEqual([]));
  });

  test("keeps what doesn't fit, and says why", async () => {
    show(<TagInput label="Tags" name="tags" max={2} />);
    await userEvent.click(box());
    await userEvent.paste("one, two, three");
    expect(tags()).toEqual(["one", "two"]);
    expect((box() as HTMLInputElement).value).toBe("three");
    expect(screen.getByRole("status").textContent).toBe("No more than 2 tags.");
  });
});

test("a date range is two presses in either order", async () => {
  const change = vi.fn<(range: DateRange | null) => void>();
  show(
    <DateRangePicker
      label="Stay"
      fromName="from"
      toName="to"
      defaultValue={{ from: new Date(2027, 0, 5), to: new Date(2027, 0, 8) }}
      onValueChange={change}
    />
  );
  expect(sent("from")).toEqual(["2027-01-05"]);
  await userEvent.click(screen.getByRole("button", { name: /^Stay/ }));
  const day = (name: RegExp) => screen.findByRole("button", { name });
  expect((await day(/January 6, 2027/)).closest("td")!.getAttribute("aria-selected")).toBe("true");
  await userEvent.click(await day(/January 20, 2027/));
  expect(change).not.toHaveBeenCalled();
  expect(screen.getByText(/Now the last day/)).toBeTruthy();
  await userEvent.click(await day(/January 12, 2027/));
  expect(sent("from")).toEqual(["2027-01-12"]);
  expect(sent("to")).toEqual(["2027-01-20"]);
  expect(change).toHaveBeenCalledTimes(1);
});

describe("alert dialog", () => {
  test("waits for the work, says when it fails, and closes when it succeeds", async () => {
    let attempt = 0;
    const work = vi.fn(() => (++attempt === 1 ? Promise.reject(new Error("no")) : Promise.resolve()));
    render(<AlertDialog trigger={<Button>Delete</Button>} title="Delete it?" description="It will be gone." confirmLabel="Delete map" onConfirm={work} />);
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Delete it?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Delete map" }));
    expect((await within(dialog).findByText("That didn't work. Try again.")).closest("[role=alert]")).toBeTruthy();
    await userEvent.click(within(dialog).getByRole("button", { name: "Delete map" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(work).toHaveBeenCalledTimes(2);
  });

  test("can't be closed while it works", async () => {
    let finish = () => {};
    render(<AlertDialog trigger={<Button>Delete</Button>} title="Delete it?" description="Gone." confirmLabel="Yes, delete" onConfirm={() => new Promise<void>((resolve) => (finish = resolve))} />);
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await userEvent.click(await screen.findByRole("button", { name: "Yes, delete" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    await act(async () => finish());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });
});

test("a menu can hold a further menu and items to tick", async () => {
  const pick = vi.fn();
  function Example() {
    const [grid, setGrid] = useState(false);
    return (
      <Menu>
        <MenuTrigger>Map</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem checked={grid} onCheckedChange={setGrid}>Grid</MenuCheckboxItem>
          <MenuSub label="Export"><MenuItem onClick={pick}>PDF</MenuItem></MenuSub>
        </MenuContent>
      </Menu>
    );
  }
  render(<Example />);
  await userEvent.click(screen.getByRole("button", { name: "Map" }));
  await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Grid" }));
  expect(screen.getByRole("menuitemcheckbox", { name: "Grid" }).getAttribute("aria-checked")).toBe("true");
  screen.getByRole("menuitem", { name: "Export" }).focus();
  await userEvent.keyboard("{ArrowRight}");
  await userEvent.click(await screen.findByRole("menuitem", { name: "PDF" }));
  expect(pick).toHaveBeenCalledOnce();
});

test("a toggle group keeps one on, or several", async () => {
  const change = vi.fn();
  render(<ToggleGroup aria-label="View" defaultValue={["a"]} onValueChange={(value) => change(value)}><Toggle value="a">A</Toggle><Toggle value="b">B</Toggle></ToggleGroup>);
  await userEvent.click(screen.getByRole("button", { name: "B" }));
  expect(change).toHaveBeenCalledWith(["b"]);
  expect(screen.getByRole("button", { name: "A" }).getAttribute("aria-pressed")).toBe("false");
});

test("a copy button says when it copied and when it couldn't", async () => {
  const user = userEvent.setup();
  render(<CopyButton text="orion" label="Copy link" />);
  await user.click(screen.getByRole("button", { name: "Copy link" }));
  expect(await screen.findByRole("button", { name: "Copied" })).toBeTruthy();
  expect(await navigator.clipboard.readText()).toBe("orion");
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new Error("refused"));
  await user.click(screen.getByRole("button"));
  expect(await screen.findByRole("button", { name: "Couldn't copy" })).toBeTruthy();
});

describe("pagination", () => {
  const numbers = () => screen.getAllByRole("listitem", { hidden: true }).map((item) => item.textContent || "·").filter((text) => !text.includes(" of ")).slice(1, -1).join(" ");
  test.each([
    [1, 1, "1"], [3, 7, "1 2 3 4 5 6 7"], [1, 12, "1 2 3 4 5 · 12"], [4, 12, "1 2 3 4 5 · 12"],
    [6, 12, "1 · 5 6 7 · 12"], [9, 12, "1 · 8 9 10 11 12"], [12, 12, "1 · 8 9 10 11 12"], [5, 8, "1 · 4 5 6 7 8"],
  ])("page %i of %i shows %s", (page, count, expected) => {
    render(<Pagination page={page} count={count} />);
    expect(numbers()).toBe(expected);
  });

  test("never leaves the range, and makes real links", async () => {
    const change = vi.fn();
    const { rerender } = render(<Pagination page={1} count={3} onPageChange={change} />);
    await userEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(change).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(change).toHaveBeenCalledWith(2);
    rerender(<Pagination page={1} count={3} href="?page={page}" />);
    expect(screen.getByRole("link", { name: "Page 3" }).getAttribute("href")).toBe("?page=3");
  });
});

test("breadcrumb and stepper mark where someone is", () => {
  render(<><Breadcrumb items={[{ label: "Atlas", href: "/a" }, { label: "Orion" }]} /><Stepper current={1} steps={[{ label: "One" }, { label: "Two" }]} /></>);
  expect(screen.getByText("Orion").getAttribute("aria-current")).toBe("page");
  expect(screen.getByRole("link", { name: "Atlas" })).toBeTruthy();
  expect(screen.getByText("Two").closest("li")!.getAttribute("aria-current")).toBe("step");
});

describe("tree view", () => {
  const items = [{ id: "sky", label: "Sky", children: [{ id: "moon", label: "Moon" }, { id: "mars", label: "Mars" }] }, { id: "notes", label: "Notes" }];
  const rows = () => screen.getAllByRole("treeitem").map((row) => row.textContent);
  const focused = () => document.activeElement?.textContent;

  test("opens, moves and chooses with the keyboard", async () => {
    const change = vi.fn();
    render(<TreeView aria-label="Files" items={items} onValueChange={change} />);
    expect(rows()).toEqual(["Sky", "Notes"]);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(rows()).toEqual(["Sky", "Moon", "Mars", "Notes"]);
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(focused()).toBe("Mars");
    await userEvent.keyboard("{Enter}");
    expect(change).toHaveBeenCalledWith("mars");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(rows()).toEqual(["Sky", "Notes"]);
    expect(focused()).toBe("Sky");
    await userEvent.keyboard("n");
    expect(focused()).toBe("Notes");
  });

  test("an empty tree is fine", () => {
    render(<TreeView aria-label="Files" items={[]} />);
    expect(screen.getByRole("tree")).toBeTruthy();
  });
});

test("avatars show initials and count the rest", () => {
  render(<><Avatar name="Mary Ann de Souza" /><Avatar name="" /><AvatarGroup max={3}>{["A", "B", "C", "D", "E"].map((name) => <Avatar key={name} name={name} />)}</AvatarGroup></>);
  expect(screen.getByRole("img", { name: "Mary Ann de Souza" }).textContent).toBe("MS");
  expect(screen.getByText("+3")).toBeTruthy();
});

test("progress says how far in words, and when it can't know", () => {
  render(<><Progress label="Upload" value={5} max={20} /><Progress label="Start" value={null} /></>);
  expect(screen.getByRole("progressbar", { name: "Upload" }).getAttribute("aria-valuetext")).toBe("25%");
  expect(screen.getByRole("progressbar", { name: "Start" }).getAttribute("aria-valuenow")).toBeNull();
});

test("a live alert is read out", () => {
  render(<Alert live tone="danger" title="It broke" />);
  expect(screen.getByRole("alert").textContent).toBe("It broke");
});

describe("what the second review found", () => {
  test("taking all leaves a locked choice as it was", async () => {
    const options = [{ value: "a", label: "A" }, { value: "b", label: "B" }, { value: "c", label: "C", disabled: true }];
    const change = vi.fn();
    render(<CheckboxGroup label="Topics" allLabel="All" defaultValue={["c", "a"]} options={options} onValueChange={(value) => change([...value].sort())} />);
    const all = screen.getByRole("checkbox", { name: "All" });
    expect(all.getAttribute("aria-checked")).toBe("mixed");
    await userEvent.click(all);
    expect(change).toHaveBeenLastCalledWith(["a", "b", "c"]);
    expect(all.getAttribute("aria-checked")).toBe("true");
    await userEvent.click(all);
    expect(change).toHaveBeenLastCalledWith(["c"]);
  });

  test("dates can be written as text, which means the same day everywhere", async () => {
    show(<><DatePicker label="Day" name="day" defaultValue="2026-02-06" min="2026-02-03" /><DateRangePicker label="Stay" fromName="from" toName="to" defaultValue={{ from: "2026-02-06", to: "2026-02-09" }} /></>);
    expect([sent("day"), sent("from"), sent("to")]).toEqual([["2026-02-06"], ["2026-02-06"], ["2026-02-09"]]);
    await userEvent.click(screen.getByRole("button", { name: /^Day/ }));
    expect((await screen.findByRole("button", { name: /February 2, 2026/ })).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: /February 3, 2026/ }).getAttribute("aria-disabled")).toBeNull();
  });

  test.each(["en-US", "ar", "he", "fa-IR", "ja"])("weekday headings differ in %s, over a Gregorian month", async (locale) => {
    render(<DatePicker label="Day" defaultValue="2026-02-06" locale={locale} />);
    await userEvent.click(screen.getByRole("button", { name: /^Day/ }));
    const headings = (await screen.findAllByRole("columnheader")).map((cell) => cell.textContent);
    expect(new Set(headings).size).toBeGreaterThan(locale === "fa-IR" ? 5 : 6);
    const month = new Date(2026, 1, 6).toLocaleDateString(locale, { month: "long", year: "numeric", calendar: "gregory" });
    expect(screen.getByRole("grid").getAttribute("aria-label")).toBe(month);
  });

  test("arrow keys go on from the day just clicked", async () => {
    render(<DateRangePicker label="Stay" defaultValue={{ from: "2026-02-03", to: "2026-02-05" }} />);
    await userEvent.click(screen.getByRole("button", { name: /^Stay/ }));
    await userEvent.click(await screen.findByRole("button", { name: /February 10, 2026/ }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toContain("February 11, 2026");
  });

  test("a half-typed tag waits for the mouse to come up, then counts", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<><TagInput label="Tags" onValueChange={change} /><button type="button">Send</button></>);
    await user.type(screen.getByLabelText("Tags"), "moon");
    await user.pointer({ keys: "[MouseLeft>]", target: screen.getByRole("button", { name: "Send" }) });
    expect(change).not.toHaveBeenCalled();
    await user.pointer({ keys: "[/MouseLeft]", target: screen.getByRole("button", { name: "Send" }) });
    expect(change).toHaveBeenCalledWith(["moon"]);
  });

  test("tags that didn't fit stay separate", async () => {
    show(<TagInput label="Tags" name="tags" max={3} defaultValue={["a", "b"]} />);
    const box = screen.getByLabelText<HTMLInputElement>("Tags");
    await userEvent.type(box, "c,d,e");
    expect(box.value).toBe("d,e");
    await userEvent.click(screen.getByRole("button", { name: "Remove a" }));
    await userEvent.click(screen.getByRole("button", { name: "Remove b" }));
    await userEvent.type(box, "{Enter}");
    expect(sent("tags")).toEqual(["c", "d", "e"]);
  });

  test("the last page keeps the keyboard's place", async () => {
    function Example() {
      const [page, setPage] = useState(2);
      return <Pagination page={page} count={3} href="?page={page}" onPageChange={setPage} />;
    }
    render(<Example />);
    const next = screen.getByRole("link", { name: "Next page" });
    next.focus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Next page");
    expect(document.activeElement?.getAttribute("aria-disabled")).toBe("true");
  });

  test("an alert dialog closed by its parent starts afresh", async () => {
    let fail = (_: Error) => {};
    function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Open</button>
          <AlertDialog open={open} onOpenChange={setOpen} title="Delete?" description="Gone." confirmLabel="Delete it" onConfirm={() => {
            setOpen(false);
            return new Promise((_, reject) => (fail = reject));
          }} />
        </>
      );
    }
    render(<Example />);
    const openAgain = async () => {
      await userEvent.click(screen.getByRole("button", { name: "Open" }));
      return screen.findByRole("alertdialog");
    };
    await openAgain();
    await userEvent.click(screen.getByRole("button", { name: "Delete it" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await openAgain();
    expect(screen.getByRole("button", { name: "Cancel" }).getAttribute("aria-disabled")).toBeNull();
    await act(async () => fail(new Error("late")));
    expect(screen.queryByText("That didn't work. Try again.")).toBeNull();
    expect(screen.getByRole("alertdialog")).toBeTruthy();
  });

  test("an alert dialog waits for anything that can be awaited", async () => {
    const work = { then: (_: unknown, reject: (error: Error) => void) => reject(new Error("no")) } as unknown as Promise<void>;
    render(<AlertDialog trigger={<Button>Delete</Button>} title="Delete?" description="Gone." confirmLabel="Delete it" onConfirm={() => work} />);
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    await userEvent.click(await screen.findByRole("button", { name: "Delete it" }));
    expect(await screen.findByText("That didn't work. Try again.")).toBeTruthy();
  });

  test("a number out of range is sent as shown, so the browser can object", async () => {
    show(<NumberField label="Guests" name="guests" max={10} />);
    await userEvent.type(screen.getByLabelText("Guests"), "500");
    await userEvent.tab();
    expect((screen.getByLabelText("Guests") as HTMLInputElement).value).toBe("500");
    expect(sent("guests")).toEqual(["500"]);
    expect(form().checkValidity()).toBe(false);
  });

  test("a rating without a name adds nothing to the form", async () => {
    show(<Rating label="Visit" />);
    await userEvent.click(screen.getByRole("radio", { name: "3 of 5" }));
    expect([...new FormData(form()).keys()]).toEqual([]);
    await userEvent.click(screen.getByRole("radio", { name: "4 of 5" }));
    expect(screen.getAllByRole<HTMLInputElement>("radio").filter((star) => star.checked)).toHaveLength(1);
  });

  test("a card shows a description alone, and progress of nothing isn't NaN", () => {
    render(<><Card description="Only this" /><Progress label="Files" value={0} max={0} /></>);
    expect(screen.getByText("Only this")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("0%");
  });
});
