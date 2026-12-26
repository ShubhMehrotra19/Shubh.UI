import type { Meta } from "./types";

const meta: Meta = {
  name: "alert-dialog",
  title: "Alert dialog",
  group: "Overlays",
  purpose: "Asks for a clear yes before something that can't be undone.",
  use: ["Deleting, paying, and leaving work unsaved."],
  avoid: ["Anything that can be undone: do it, and offer Undo in a toast.", "Forms and details: use dialog."],
  related: ["dialog", "toast"],
  keywords: ["confirm", "modal", "delete", "popconfirm", "warning"],
};

export default meta;
