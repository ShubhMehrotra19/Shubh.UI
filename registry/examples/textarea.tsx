import { Textarea } from "@/registry/ui/textarea";

export default function TextareaExample() {
  return (
    <div className="max-w-sm">
      <Textarea label="Message" name="message" hint="We usually reply within a day." />
    </div>
  );
}
