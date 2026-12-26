import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Checkbox } from "@/registry/ui/checkbox";
import { Combobox } from "@/registry/ui/combobox";
import { OtpInput } from "@/registry/ui/otp-input";
import { RadioGroup } from "@/registry/ui/radio-group";
import { Select } from "@/registry/ui/select";
import { Slider } from "@/registry/ui/slider";
import { Textarea } from "@/registry/ui/textarea";
import { violations } from "./axe";

const options = [
  { value: "in", label: "India" },
  { value: "jp", label: "Japan" },
  { value: "ke", label: "Kenya", disabled: true },
];

const description = (node: Element) =>
  (node.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");

const submitted = (form: HTMLFormElement) => Object.fromEntries(new FormData(form));

test("Textarea ties its label and error to the field", async () => {
  render(<Textarea label="Message" error="Write a message." />);
  const field = screen.getByRole("textbox", { name: "Message" });
  expect(field.getAttribute("aria-invalid")).toBe("true");
  expect(description(field)).toContain("Write a message.");
  expect(await violations()).toEqual([]);
});

test("Select chooses with the keyboard and submits the value", async () => {
  const onValueChange = vi.fn();
  render(
    <form data-testid="form">
      <Select label="Country" name="country" options={options} onValueChange={onValueChange} error="Choose a country." />
    </form>
  );
  const trigger = screen.getByRole("combobox", { name: "Country" });
  expect(trigger.textContent).toContain("Choose one");
  expect(description(trigger)).toContain("Choose a country.");
  trigger.focus();
  await userEvent.keyboard("{Enter}");
  const list = await screen.findByRole("listbox");
  expect(within(list).getByRole("option", { name: "Kenya" }).getAttribute("aria-disabled")).toBe("true");
  await userEvent.click(within(list).getByRole("option", { name: "Japan" }));
  expect(onValueChange).toHaveBeenCalledWith("jp");
  await waitFor(() => expect(trigger.textContent).toContain("Japan"));
  expect(submitted(screen.getByTestId("form") as HTMLFormElement)).toEqual({ country: "jp" });
  expect(await violations()).toEqual([]);
});

test("Select shows the placeholder for a value it doesn't have", () => {
  render(<Select label="Country" options={options} value="gone" onValueChange={() => {}} />);
  expect(screen.getByRole("combobox", { name: "Country" }).textContent).toContain("Choose one");
});

test("Combobox filters, says when nothing matches, and reports the value", async () => {
  const onValueChange = vi.fn();
  render(<Combobox label="Country" options={options} onValueChange={onValueChange} emptyText="No country by that name." />);
  const field = screen.getByRole("combobox", { name: "Country" });
  await userEvent.type(field, "zzz");
  expect(await screen.findByText("No country by that name.")).toBeTruthy();
  await userEvent.clear(field);
  await userEvent.type(field, "jap");
  const choice = await screen.findByRole("option", { name: "Japan" });
  expect(screen.queryByRole("option", { name: "India" })).toBeNull();
  await userEvent.click(choice);
  expect(onValueChange).toHaveBeenLastCalledWith("jp");
  expect((field as HTMLInputElement).value).toBe("Japan");
});

test("Checkbox toggles from its label and describes itself", async () => {
  render(<Checkbox label="Remember me" hint="Only on this device." />);
  const box = screen.getByRole("checkbox", { name: "Remember me" });
  expect(description(box)).toContain("Only on this device.");
  await userEvent.click(screen.getByText("Remember me"));
  expect(box.getAttribute("aria-checked")).toBe("true");
  expect(await violations()).toEqual([]);
});

test("Checkbox shows a partly chosen state", () => {
  render(<Checkbox label="All" indeterminate />);
  expect(screen.getByRole("checkbox", { name: "All" }).getAttribute("aria-checked")).toBe("mixed");
});

test("RadioGroup moves with the arrow keys", async () => {
  const onValueChange = vi.fn();
  render(<RadioGroup label="Plan" defaultValue="a" onValueChange={onValueChange} options={[{ value: "a", label: "Monthly" }, { value: "b", label: "Yearly", hint: "Two months free" }]} />);
  expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeTruthy();
  screen.getByRole("radio", { name: "Monthly" }).focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(onValueChange).toHaveBeenCalledWith("b");
  expect(description(screen.getByRole("radio", { name: "Yearly" }))).toContain("Two months free");
  expect(await violations()).toEqual([]);
});

test("Slider has a name, moves with the keyboard and shows its value", async () => {
  render(<Slider label="Volume" defaultValue={40} formatValue={(value) => `${value}%`} />);
  const slider = screen.getByRole("slider", { name: "Volume" });
  expect(screen.getByText("40%")).toBeTruthy();
  slider.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(await screen.findByText("41%")).toBeTruthy();
  expect(await violations()).toEqual([]);
});

test("OtpInput fills from a paste and reports the whole code", async () => {
  const onValueComplete = vi.fn();
  render(<OtpInput label="Code" length={4} onValueComplete={onValueComplete} hint="Check your email." />);
  const boxes = screen.getAllByRole("textbox");
  expect(boxes).toHaveLength(4);
  await userEvent.click(boxes[0]);
  await userEvent.paste("1234");
  expect(onValueComplete).toHaveBeenCalledWith("1234");
  expect(await violations()).toEqual([]);
});
