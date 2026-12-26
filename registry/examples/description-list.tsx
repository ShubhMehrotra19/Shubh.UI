import { Badge } from "@/registry/ui/badge";
import { DescriptionList } from "@/registry/ui/description-list";

export default function DescriptionListExample() {
  return (
    <DescriptionList
      items={[
        { term: "Telescope", detail: "Refractor, 200 mm" },
        { term: "Night", detail: "Friday, 8 January 2027" },
        { term: "Status", detail: <Badge tone="soft">Confirmed</Badge> },
      ]}
    />
  );
}
