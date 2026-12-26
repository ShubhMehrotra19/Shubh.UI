import { TreeView } from "@/registry/ui/tree-view";

export default function TreeViewExample() {
  return (
    <div className="max-w-xs">
      <TreeView
        aria-label="Photos"
        defaultOpen={["sky", "moon"]}
        defaultValue="crater"
        items={[
          {
            id: "sky",
            label: "Night sky",
            children: [
              { id: "moon", label: "Moon", children: [{ id: "crater", label: "Tycho crater.jpg" }, { id: "full", label: "Full moon.jpg" }] },
              { id: "planets", label: "Planets", children: [{ id: "saturn", label: "Saturn.jpg" }] },
            ],
          },
          { id: "notes", label: "Notes.txt" },
        ]}
      />
    </div>
  );
}
