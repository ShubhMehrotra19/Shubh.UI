"use client";

import { Button } from "@/registry/ui/button";
import { toast } from "@/registry/ui/toast";

/** The page also needs one `<Toaster />`, in its root layout. */
export default function ToastExample() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: "Page moved to the bin",
            action: { label: "Undo", onClick: () => toast({ title: "Page is back", tone: "success" }) },
          })
        }
      >
        Delete page
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ title: "Couldn't save", description: "Check your connection and try again.", tone: "danger" })}
      >
        Save offline
      </Button>
    </div>
  );
}
