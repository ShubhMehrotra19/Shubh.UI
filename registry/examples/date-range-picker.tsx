import { DateRangePicker } from "@/registry/ui/date-range-picker";

export default function DateRangePickerExample() {
  return (
    <div className="max-w-xs">
      <DateRangePicker label="Your stay" fromName="arrive" toName="leave" hint="Press the first night, then the last." />
    </div>
  );
}
