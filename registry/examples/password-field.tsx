import { PasswordField } from "@/registry/ui/password-field";

export default function PasswordFieldExample() {
  return (
    <div className="max-w-xs">
      <PasswordField label="New password" name="password" autoComplete="new-password" hint="At least 12 characters." />
    </div>
  );
}
