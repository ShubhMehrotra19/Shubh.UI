"use client";

import { useState } from "react";
import { DatePicker } from "@/registry/ui/date-picker";

export default function DatePickerExample() {
  const [today] = useState(() => new Date());
  return (
    <div className="max-w-xs">
      <DatePicker label="Delivery date" name="delivery" min={today} hint="Any day from today." />
    </div>
  );
}
