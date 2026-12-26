import { Switch } from "@/registry/ui/switch";

export default function SwitchExample() {
  return (
    <div className="flex flex-col gap-4">
      <Switch label="Email me when someone comments" defaultChecked />
      <Switch label="Send a weekly summary" />
    </div>
  );
}
