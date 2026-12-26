import { RadioGroup } from "@/registry/ui/radio-group";

const plans = [
  { value: "monthly", label: "Monthly", hint: "Stop whenever you like." },
  { value: "yearly", label: "Yearly", hint: "Two months free." },
];

export default function RadioGroupExample() {
  return (
    <div className="max-w-xs">
      <RadioGroup label="How would you like to pay?" name="plan" defaultValue="yearly" options={plans} />
    </div>
  );
}
