import type { Metadata } from "next";
import { Browser } from "@/components/site/Browser";
import { components } from "@/lib/registry";
import { roomFor } from "@/lib/room";

export const metadata: Metadata = {
  title: "Components",
  description: `${components.length} React and Tailwind CSS components: buttons, forms, overlays, navigation and tables, each with a live sample and its code.`,
  alternates: { canonical: "/components" },
};

export default function ComponentsPage() {
  return (
    <>
      <h1 className="pt-10 text-display sm:pt-16">Components</h1>
      <Browser items={components.map(({ name, title, group, purpose, keywords }) => ({ name, title, group, purpose, keywords, room: roomFor(name) }))} />
    </>
  );
}
