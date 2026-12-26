"use client";

import { Progress } from "@/registry/ui/progress";

export default function ProgressExample() {
  return (
    <div className="flex max-w-sm flex-col gap-6">
      <Progress label="Uploading photos" value={14} max={20} formatValue={(done, all) => `${done} of ${all}`} />
      <Progress label="Getting ready" value={null} />
    </div>
  );
}
