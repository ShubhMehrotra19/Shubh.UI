import { Input } from "@/registry/ui/input";

export default function InputExample() {
  return (
    <div className="flex max-w-sm flex-col gap-5">
      <Input label="Email" type="email" name="email" autoComplete="email" placeholder="you@example.com" />
      <Input
        label="Web address"
        name="address"
        defaultValue="night sky"
        error="Use letters, numbers and dashes only."
      />
    </div>
  );
}
