import { Button } from "@/registry/ui/button";

export default function ButtonExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Save changes</Button>
      <Button variant="gold">Upgrade</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete</Button>
      <Button busy>Saving</Button>
    </div>
  );
}
