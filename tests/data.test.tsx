import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { DataTable, type Column } from "@/registry/ui/data-table";
import { DatePicker } from "@/registry/ui/date-picker";
import { FileDrop } from "@/registry/ui/file-drop";
import { violations } from "./axe";

describe("DatePicker", () => {
  const open = async () => {
    await userEvent.click(screen.getByRole("button", { name: /^Start date/ }));
    return screen.findByRole("dialog");
  };

  test("chooses a day with the keyboard and submits it", async () => {
    const onValueChange = vi.fn();
    const { container } = render(<form><DatePicker label="Start date" name="start" defaultValue={new Date(2026, 0, 30)} onValueChange={onValueChange} /></form>);
    const calendar = await open();
    await waitFor(() => expect(document.activeElement?.textContent).toBe("30"));
    expect(await violations(calendar)).toEqual([]);
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(document.activeElement?.getAttribute("aria-label")).toBe("Friday, February 6, 2026"));
    await userEvent.keyboard("{Enter}");
    expect(onValueChange.mock.lastCall![0]).toEqual(new Date(2026, 1, 6));
    expect(new FormData(container.querySelector("form")!).get("start")).toBe("2026-02-06");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Start date/ })));
  });

  test("Page Down keeps to the last day of a shorter month", async () => {
    render(<DatePicker label="Start date" defaultValue={new Date(2026, 0, 31)} />);
    await open();
    await waitFor(() => expect(document.activeElement?.textContent).toBe("31"));
    await userEvent.keyboard("{PageDown}");
    await waitFor(() => expect(document.activeElement?.getAttribute("aria-label")).toBe("Saturday, February 28, 2026"));
  });

  test("days outside the limits can't be chosen", async () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="Start date" defaultValue={new Date(2026, 0, 10)} min={new Date(2026, 0, 10, 15)} max={new Date(2026, 0, 12)} onValueChange={onValueChange} />);
    const calendar = await open();
    await userEvent.click(within(calendar).getByRole("button", { name: "Friday, January 9, 2026" }));
    expect(onValueChange).not.toHaveBeenCalled();
    await waitFor(() => expect(document.activeElement?.textContent).toBeTruthy());
    within(calendar).getByRole("button", { name: "Saturday, January 10, 2026" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("12"));
  });
});

describe("FileDrop", () => {
  const image = (name = "a.png", size = 10) => new File([new Uint8Array(size)], name, { type: "image/png" });

  test("lists chosen files, ignores repeats, and removes them", async () => {
    const onFilesChange = vi.fn();
    render(<FileDrop label="Photos" multiple onFilesChange={onFilesChange} />);
    const input = screen.getByLabelText(/Photos/);
    const file = image();
    await userEvent.upload(input, [file]);
    await userEvent.upload(input, [file]);
    expect(onFilesChange.mock.lastCall![0]).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Remove a.png" }));
    expect(onFilesChange.mock.lastCall![0]).toEqual([]);
    expect(await violations()).toEqual([]);
  });

  test("says in words why a file was refused", () => {
    const onFilesChange = vi.fn();
    const { container } = render(<FileDrop label="Photos" multiple accept="image/*,.pdf" maxSize={1000} onFilesChange={onFilesChange} />);
    const zone = container.querySelector("[data-dropzone]")!;
    fireEvent.drop(zone, { dataTransfer: { files: [new File(["x"], "notes.txt", { type: "text/plain" }), image("big.png", 2000), new File(["x"], "ok.PDF")] } });
    expect(screen.getByRole("alert").textContent).toContain("notes.txt is not a file type you can add here.");
    expect(screen.getByRole("alert").textContent).toContain("big.png is larger than 1 KB.");
    expect(onFilesChange.mock.lastCall![0].map((file: File) => file.name)).toEqual(["ok.PDF"]);
  });
});

describe("DataTable", () => {
  type Person = { id: string; name: string; age: number | null };
  const people: Person[] = Array.from({ length: 12 }, (_, index) => ({ id: `p${index + 1}`, name: `Person ${index + 1}`, age: index === 3 ? null : 60 - index }));
  const columns: Column<Person>[] = [
    { key: "name", header: "Name", value: (person) => person.name },
    { key: "age", header: "Age", value: (person) => person.age, align: "end" },
  ];
  const names = () => screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell").find((cell) => cell.textContent?.startsWith("Person"))?.textContent);
  const table = (props = {}) => render(<DataTable label="People" columns={columns} rows={people} getRowId={(person) => person.id} pageSize={5} {...props} />);

  test("sorts numbers as numbers, with empty values last both ways", async () => {
    table();
    const age = screen.getByRole("button", { name: "Age" });
    await userEvent.click(age);
    expect(names()[0]).toBe("Person 12");
    expect(age.closest("th")!.getAttribute("aria-sort")).toBe("ascending");
    await userEvent.click(age);
    expect(names()[0]).toBe("Person 1");
    await userEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(names().at(-1)).toBe("Person 4");
    expect(await violations()).toEqual([]);
  });

  test("sorts text the way people count", async () => {
    table();
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(names()).toEqual(["Person 1", "Person 2", "Person 3", "Person 4", "Person 5"]);
  });

  test("searching from the last page lands on a page that exists", async () => {
    table({ searchable: true });
    await userEvent.click(screen.getByRole("button", { name: "Last page" }));
    await userEvent.type(screen.getByRole("searchbox", { name: "Search People" }), "person 12");
    expect(names()).toEqual(["Person 12"]);
    await userEvent.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("Nothing matches your search.")).toBeTruthy();
  });

  test("selects one row and a whole page", async () => {
    const onSelectedChange = vi.fn();
    table({ selected: ["p2"], onSelectedChange });
    expect(screen.getByRole("checkbox", { name: "Select all on this page" }).getAttribute("aria-checked")).toBe("mixed");
    await userEvent.click(screen.getByRole("checkbox", { name: "Select Person 1" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["p2", "p1"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all on this page" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["p2", "p1", "p3", "p4", "p5"]);
  });

  test("says when there is nothing, and when it is loading", () => {
    const { rerender } = render(<DataTable label="People" columns={columns} rows={[]} getRowId={(p) => p.id} emptyText="No people yet." />);
    expect(screen.getByText("No people yet.")).toBeTruthy();
    rerender(<DataTable label="People" columns={columns} rows={[]} getRowId={(p) => p.id} loading />);
    expect(screen.getByRole("status").textContent).toContain("Loading");
    expect(screen.queryByText("No people yet.")).toBeNull();
  });
});
