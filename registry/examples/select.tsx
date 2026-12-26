import { Select } from "@/registry/ui/select";

const roles = [
  { value: "viewer", label: "Viewer", hint: "Can read everything" },
  { value: "editor", label: "Editor", hint: "Can change pages" },
  { value: "admin", label: "Admin", hint: "Can change pages and people" },
  { value: "owner", label: "Owner", disabled: true },
];

export default function SelectExample() {
  return (
    <div className="max-w-xs">
      <Select label="Role" name="role" options={roles} placeholder="Choose a role" />
    </div>
  );
}
