import { Button } from "@/registry/ui/button";
import { Tooltip } from "@/registry/ui/tooltip";

export default function TooltipExample() {
  return (
    <Tooltip content="Visitors see it right away">
      <Button>Publish</Button>
    </Tooltip>
  );
}
