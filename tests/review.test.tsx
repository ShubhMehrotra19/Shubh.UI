import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useState } from "react";
import { describe, expect, test } from "vitest";
import { Checkbox } from "@/registry/ui/checkbox";
import { Combobox } from "@/registry/ui/combobox";
import { DatePicker } from "@/registry/ui/date-picker";
import { FileDrop } from "@/registry/ui/file-drop";
import { OtpInput } from "@/registry/ui/otp-input";
import { RadioGroup } from "@/registry/ui/radio-group";
import { Select } from "@/registry/ui/select";
import { Slider } from "@/registry/ui/slider";
import { Switch } from "@/registry/ui/switch";
import { toast, Toaster } from "@/registry/ui/toast";
import { violations } from "./axe";

const options = [{ value: "in", label: "India" }, { value: "jp", label: "Japan" }];
const form = () => screen.getByTestId("form") as HTMLFormElement;
const sent = () => Object.fromEntries(new FormData(form()));

describe("resetting a form puts every control back to what it sends", () => {
  const show = (field: React.ReactNode) => render(<form data-testid="form">{field}<button type="reset">Reset</button></form>);
  const reset = () => userEvent.click(screen.getByRole("button", { name: "Reset" }));

  test("checkbox", async () => {
    show(<Checkbox label="Copy" name="a" />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(sent()).toEqual({ a: "on" });
    await reset();
    await waitFor(() => expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe("false"));
    expect(sent()).toEqual({});
  });

  test("switch", async () => {
    show(<Switch label="Mail" name="a" />);
    await userEvent.click(screen.getByRole("switch"));
    await reset();
    await waitFor(() => expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false"));
    expect(sent()).toEqual({});
  });

  test("radio group", async () => {
    show(<RadioGroup label="Place" name="a" defaultValue="in" options={options} />);
    await userEvent.click(screen.getByRole("radio", { name: "Japan" }));
    await reset();
    await waitFor(() => expect(screen.getByRole("radio", { name: "India" }).getAttribute("aria-checked")).toBe("true"));
    expect(sent()).toEqual({ a: "in" });
  });

  test("select", async () => {
    show(<Select label="Place" name="a" defaultValue="in" options={options} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByRole("option", { name: "Japan" }));
    await waitFor(() => expect(sent()).toEqual({ a: "jp" }));
    await reset();
    await waitFor(() => expect(screen.getByRole("combobox").textContent).toContain("India"));
    expect(sent()).toEqual({ a: "in" });
  });

  test("combobox, with half-typed text too", async () => {
    show(<Combobox label="Place" name="a" defaultValue="in" options={options} />);
    await userEvent.clear(screen.getByRole("combobox"));
    await userEvent.type(screen.getByRole("combobox"), "ja{Enter}");
    await waitFor(() => expect(sent()).toEqual({ a: "jp" }));
    await reset();
    await waitFor(() => expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("India"));
    expect(sent()).toEqual({ a: "in" });
  });

  test("slider", async () => {
    show(<Slider label="Volume" name="a" defaultValue={40} />);
    act(() => screen.getByRole("slider").focus());
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(sent()).toEqual({ a: "41" }));
    await reset();
    await waitFor(() => expect(sent()).toEqual({ a: "40" }));
  });

  test("code input", async () => {
    show(<OtpInput label="Code" name="a" length={3} />);
    await userEvent.type(screen.getAllByRole("textbox")[0], "123");
    await reset();
    await waitFor(() => expect(screen.getAllByRole("textbox").map((box) => (box as HTMLInputElement).value).join("")).toBe(""));
  });

  test("date picker", async () => {
    show(<DatePicker label="Day" name="a" defaultValue={new Date(2026, 0, 5)} />);
    await userEvent.click(screen.getByRole("button", { name: /^Day/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Friday, January 9, 2026" }));
    expect(sent()).toEqual({ a: "2026-01-09" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await reset();
    await waitFor(() => expect(sent()).toEqual({ a: "2026-01-05" }));
  });

  test("file drop", async () => {
    show(<FileDrop label="Photos" name="a" />);
    await userEvent.upload(screen.getByLabelText(/Photos/), new File(["x"], "a.txt"));
    expect(screen.getByText("a.txt")).toBeTruthy();
    await reset();
    await waitFor(() => expect(screen.queryByText("a.txt")).toBeNull());
  });

  test("a reset that was stopped changes nothing", async () => {
    render(<form data-testid="form" onReset={(event) => event.preventDefault()}><Checkbox label="Copy" /><button type="reset">Reset</button></form>);
    await userEvent.click(screen.getByRole("checkbox"));
    await reset();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe("true");
  });
});

test("Combobox keeps half-typed text when its parent renders again", async () => {
  function Parent() {
    const [count, setCount] = useState(0);
    return (
      <>
        <Combobox label="Place" value="in" onValueChange={() => {}} options={options.map((item) => ({ ...item }))} />
        <button onMouseDown={(event) => event.preventDefault()} onClick={() => setCount(count + 1)}>Again {count}</button>
      </>
    );
  }
  render(<Parent />);
  const field = screen.getByRole("combobox") as HTMLInputElement;
  await userEvent.clear(field);
  await userEvent.type(field, "Ja");
  fireEvent.click(screen.getByText("Again 0"));
  await screen.findByText("Again 1");
  expect(field.value).toBe("Ja");
});

test("Combobox shows its default once the options arrive", async () => {
  const { rerender } = render(<Combobox label="Place" defaultValue="jp" options={[]} />);
  rerender(<Combobox label="Place" defaultValue="jp" options={options} />);
  await waitFor(() => expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("Japan"));
});

test("Select doesn't send a value it can't show", async () => {
  const field = (all: typeof options) => <form data-testid="form"><Select label="Place" name="a" required value="jp" options={all} /></form>;
  const { rerender } = render(field([]));
  expect(form().checkValidity()).toBe(false);
  expect(sent().a ?? "").toBe("");
  rerender(field(options));
  await waitFor(() => expect(sent()).toEqual({ a: "jp" }));
});

describe("DatePicker", () => {
  test("required blocks the form until a day is chosen", async () => {
    render(<form data-testid="form"><DatePicker label="Day" name="a" required /></form>);
    expect(form().checkValidity()).toBe(false);
    const trigger = screen.getByRole("button", { name: /^Day/ });
    expect(document.getElementById(trigger.getAttribute("aria-describedby")!)!.textContent).toBe("Required");
    act(() => form().querySelector<HTMLInputElement>("[name=a]")!.focus());
    expect(document.activeElement).toBe(trigger);
    expect(await violations()).toEqual([]);
  });

  test("empties when its value goes back to undefined", async () => {
    const { rerender } = render(<DatePicker label="Day" value={undefined} />);
    await userEvent.click(screen.getByRole("button", { name: /^Day/ }));
    const days = await screen.findAllByRole("button", { name: /, 20\d\d$/ });
    await userEvent.click(days[10]);
    rerender(<DatePicker label="Day" value={new Date(2026, 11, 20)} />);
    rerender(<DatePicker label="Day" value={undefined} />);
    expect(screen.getByRole("button", { name: /^Day/ }).textContent).toContain("Choose a date");
  });

  test("its label leads to it", () => {
    render(<DatePicker label="Day" />);
    expect((screen.getByText("Day") as HTMLLabelElement).control).toBe(screen.getByRole("button", { name: /^Day/ }));
  });
});

test("OtpInput takes letters when asked to, and says digits when not", async () => {
  const { unmount } = render(<OtpInput label="Code" length={3} />);
  expect(screen.getByRole("textbox", { name: "Digit 2 of 3" })).toBeTruthy();
  unmount();
  render(<OtpInput label="Code" length={3} letters />);
  await userEvent.type(screen.getAllByRole("textbox")[0], "A1B");
  expect(screen.getAllByRole("textbox").map((box) => (box as HTMLInputElement).value).join("")).toBe("A1B");
});

test("a toast sent before the Toaster is ready still appears", async () => {
  function Page() {
    useEffect(() => void toast({ title: "Saved early" }), []);
    return null;
  }
  render(<><Page /><Toaster /></>);
  expect(await screen.findByText("Saved early")).toBeTruthy();
});

test("FileDrop says when a file is already there", () => {
  const { container } = render(<FileDrop label="Photos" multiple />);
  const dataTransfer = { files: [new File(["x"], "a.txt")] };
  fireEvent.drop(container.querySelector("[data-dropzone]")!, { dataTransfer });
  fireEvent.drop(container.querySelector("[data-dropzone]")!, { dataTransfer });
  expect(screen.getByRole("alert").textContent).toBe("a.txt is already added.");
});

test("an error or a caller's own mark makes Slider and Checkbox invalid", () => {
  render(<><Slider label="Volume" error="Too loud." /><Checkbox label="Agree" aria-invalid /></>);
  expect(screen.getByRole("slider").getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByRole("checkbox").getAttribute("aria-invalid")).toBe("true");
});
