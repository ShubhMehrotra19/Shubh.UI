import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export default function EmptyStateExample() {
  return (
    <EmptyState title="No bookings yet" description="Book a night and it will show up here.">
      <Button>Book a night</Button>
    </EmptyState>
  );
}
