import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";

export default function CardExample() {
  return (
    <div className="max-w-sm">
      <Card
        title="Moon night"
        description="Two hours at the refractor, with a guide."
        action={<Badge tone="soft">8 places left</Badge>}
        footer={<Button size="sm">Book a place</Button>}
      >
        <p>Friday, 8 January, from 19:00. Dress warmly: the dome is open to the sky.</p>
      </Card>
    </div>
  );
}
