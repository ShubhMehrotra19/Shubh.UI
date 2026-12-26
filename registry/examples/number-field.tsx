import { NumberField } from "@/registry/ui/number-field";

export default function NumberFieldExample() {
  return (
    <div className="max-w-52">
      <NumberField label="Guests" name="guests" min={1} max={12} defaultValue={2} hint="Up to 12." />
    </div>
  );
}
