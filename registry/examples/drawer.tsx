import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from "@/registry/ui/drawer";

const kinds = ["Pages", "Images", "Comments", "Drafts"];

export default function DrawerExample() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>Filter results</DrawerTrigger>
      <DrawerContent
        title="Filter results"
        description="Show only these kinds."
        footer={<DrawerClose render={<Button />}>Show results</DrawerClose>}
      >
        <div className="mt-6 flex flex-col gap-4">
          {kinds.map((kind) => <Checkbox key={kind} label={kind} defaultChecked />)}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
