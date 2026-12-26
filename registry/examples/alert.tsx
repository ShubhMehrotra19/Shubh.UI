import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export default function AlertExample() {
  return (
    <div className="flex max-w-md flex-col gap-4">
      <Alert tone="warning" title="Clouds are coming at 22:00">Your booking stays valid for another night.</Alert>
      <Alert tone="danger" title="The payment didn't go through" action={<Button size="sm" variant="secondary">Try another card</Button>}>
        Your bank turned it down. Nothing was charged.
      </Alert>
    </div>
  );
}
