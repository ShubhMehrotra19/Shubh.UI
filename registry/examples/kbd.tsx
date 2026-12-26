import { Kbd } from "@/registry/ui/kbd";

export default function KbdExample() {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      Press <Kbd keys={["Ctrl", "K"]} /> to search.
    </p>
  );
}
