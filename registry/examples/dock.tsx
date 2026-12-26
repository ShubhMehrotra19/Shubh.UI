"use client";

import { useState } from "react";
import { Icon } from "@/registry/lib/icons";
import { Dock } from "@/registry/ui/dock";

const places = [
  { label: "Search", icon: <Icon name="search" className="size-5" /> },
  { label: "Calendar", icon: <Icon name="calendar" className="size-5" /> },
  { label: "Favorites", icon: <Icon name="star" className="size-5" /> },
  { label: "Upload", icon: <Icon name="upload" className="size-5" /> },
  { label: "Alerts", icon: <Icon name="alert" className="size-5" /> },
];

export default function DockExample() {
  const [place, setPlace] = useState("Calendar");
  return (
    <div className="pt-10">
      <Dock aria-label="Places" items={places.map((item) => ({ ...item, active: item.label === place, onClick: () => setPlace(item.label) }))} />
    </div>
  );
}
