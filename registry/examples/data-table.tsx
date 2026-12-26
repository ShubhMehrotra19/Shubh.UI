"use client";

import { useState } from "react";
import { Badge } from "@/registry/ui/badge";
import { DataTable, type Column } from "@/registry/ui/data-table";

type Moon = { name: string; planet: string; radius: number; found: number | null };

const moons: Moon[] = [
  { name: "Moon", planet: "Earth", radius: 1737, found: null },
  { name: "Ganymede", planet: "Jupiter", radius: 2634, found: 1610 },
  { name: "Callisto", planet: "Jupiter", radius: 2410, found: 1610 },
  { name: "Io", planet: "Jupiter", radius: 1822, found: 1610 },
  { name: "Europa", planet: "Jupiter", radius: 1561, found: 1610 },
  { name: "Titan", planet: "Saturn", radius: 2575, found: 1655 },
  { name: "Rhea", planet: "Saturn", radius: 764, found: 1672 },
  { name: "Triton", planet: "Neptune", radius: 1353, found: 1846 },
];

const columns: Column<Moon>[] = [
  { key: "name", header: "Name", value: (moon) => moon.name },
  { key: "planet", header: "Planet", value: (moon) => moon.planet, cell: (moon) => <Badge tone="soft">{moon.planet}</Badge> },
  { key: "radius", header: "Radius (km)", value: (moon) => moon.radius, cell: (moon) => moon.radius.toLocaleString("en-US"), align: "end" },
  { key: "found", header: "Found", value: (moon) => moon.found, cell: (moon) => moon.found ?? "Always known", align: "end" },
];

export default function DataTableExample() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable
      label="Moons"
      columns={columns}
      rows={moons}
      getRowId={(moon) => moon.name}
      pageSize={5}
      searchable
      selected={selected}
      onSelectedChange={setSelected}
    />
  );
}
