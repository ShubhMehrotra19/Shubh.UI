"use client";

import { useState } from "react";
import { ThemeToggle } from "@/registry/ui/theme-toggle";

export default function ThemeToggleExample() {
  const [dark, setDark] = useState(false);
  return (
    <div className={dark ? "dark" : "light"}>
      <ThemeToggle checked={dark} onCheckedChange={setDark} aria-label="Dark mode for this sample" />
    </div>
  );
}
