import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { Switch } from "@/registry/ui/switch";

export default function PopoverExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Share</PopoverTrigger>
      <PopoverContent title="Share this page" description="Choose who can open the link.">
        <div className="mt-4 flex flex-col gap-3">
          <Switch label="Anyone with the link" defaultChecked />
          <Switch label="Let them comment" />
        </div>
      </PopoverContent>
    </Popover>
  );
}
