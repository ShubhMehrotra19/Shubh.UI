import { DatePicker } from "@/registry/ui/date-picker";

export default function DatePickerExample() {
  return (
    <div className="max-w-xs">
      <DatePicker label="Delivery date" name="delivery" hint="Weekends take a day longer." />
    </div>
  );
}
