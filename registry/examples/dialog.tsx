import { Button } from "@/registry/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/registry/ui/dialog";

export default function DialogExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="danger" />}>Delete project</DialogTrigger>
      <DialogContent
        title="Delete Night sky?"
        description="This removes the project and its 12 pages for everyone. You can't undo it."
      >
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <DialogClose render={<Button variant="ghost" />}>Keep it</DialogClose>
          <DialogClose render={<Button variant="danger" />}>Delete project</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
