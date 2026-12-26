"use client";

import { Slider } from "@/registry/ui/slider";

export default function SliderExample() {
  return (
    <div className="max-w-sm">
      <Slider label="Volume" name="volume" defaultValue={40} formatValue={(value) => `${value}%`} />
    </div>
  );
}
