import { Breadcrumb } from "@/registry/ui/breadcrumb";

export default function BreadcrumbExample() {
  return <Breadcrumb items={[{ label: "Atlas", href: "#atlas" }, { label: "Northern sky", href: "#north" }, { label: "Orion" }]} />;
}
