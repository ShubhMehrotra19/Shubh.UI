import { Combobox } from "@/registry/ui/combobox";

const countries = [
  "Argentina", "Australia", "Brazil", "Canada", "Egypt", "France", "Germany", "Ghana", "India",
  "Indonesia", "Italy", "Japan", "Kenya", "Mexico", "Nigeria", "Norway", "Portugal", "Spain",
].map((label) => ({ value: label.toLowerCase(), label }));

export default function ComboboxExample() {
  return (
    <div className="max-w-xs">
      <Combobox
        label="Country"
        name="country"
        options={countries}
        placeholder="Start typing"
        emptyText="No country by that name."
      />
    </div>
  );
}
