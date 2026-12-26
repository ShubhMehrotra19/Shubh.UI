import { Toggle, ToggleGroup } from "@/registry/ui/toggle-group";

export default function ToggleGroupExample() {
  return (
    <ToggleGroup aria-label="Calendar view" defaultValue={["week"]}>
      <Toggle value="day">Day</Toggle>
      <Toggle value="week">Week</Toggle>
      <Toggle value="month">Month</Toggle>
    </ToggleGroup>
  );
}
