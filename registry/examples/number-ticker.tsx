"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { NumberTicker } from "@/registry/ui/number-ticker";

export default function NumberTickerExample() {
  const [visitors, setVisitors] = useState(1204);
  return (
    <div className="flex flex-col items-center gap-5">
      <p className="text-center">
        <NumberTicker value={visitors} className="block text-5xl font-semibold tracking-tight" />
        <span className="text-sm text-cr-muted">visitors this month</span>
      </p>
      <Button variant="secondary" onClick={() => setVisitors(visitors + 187)}>Add a busy night</Button>
    </div>
  );
}
