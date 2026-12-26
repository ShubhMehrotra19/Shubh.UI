"use client";

import { AlertDialog } from "@/registry/ui/alert-dialog";
import { Button } from "@/registry/ui/button";

export default function AlertDialogExample() {
  return (
    <AlertDialog
      trigger={<Button variant="danger">Close account</Button>}
      title="Close your account?"
      description="Your maps and photos will be deleted. This can't be undone."
      confirmLabel="Close account"
      cancelLabel="Keep it"
      onConfirm={() => new Promise((resolve) => setTimeout(resolve, 1200))}
    />
  );
}
