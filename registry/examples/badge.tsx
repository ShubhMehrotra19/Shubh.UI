import { Badge } from "@/registry/ui/badge";

export default function BadgeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge>Draft</Badge>
      <Badge tone="soft">In review</Badge>
      <Badge tone="gold">New</Badge>
      <Badge tone="danger">Failed</Badge>
    </div>
  );
}
