import { CheckboxGroup } from "@/registry/ui/checkbox-group";

const topics = [
  { value: "replies", label: "Replies" },
  { value: "releases", label: "New releases", hint: "About once a month" },
  { value: "billing", label: "Billing" },
];

export default function CheckboxGroupExample() {
  return <CheckboxGroup label="Email me about" name="topics" allLabel="Everything" defaultValue={["replies"]} options={topics} />;
}
