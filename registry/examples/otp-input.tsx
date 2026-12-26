import { OtpInput } from "@/registry/ui/otp-input";

export default function OtpInputExample() {
  return (
    <div className="max-w-xs">
      <OtpInput label="Code from your email" name="code" hint="It works for ten minutes." />
    </div>
  );
}
