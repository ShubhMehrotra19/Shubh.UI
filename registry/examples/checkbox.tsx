import { Checkbox } from "@/registry/ui/checkbox";

export default function CheckboxExample() {
  return (
    <div className="flex flex-col gap-4">
      <Checkbox label="Send me a copy" name="copy" defaultChecked />
      <Checkbox label="Share with my team" name="share" hint="They can read it, but not change it." />
      <Checkbox label="Publish now" disabled />
    </div>
  );
}
