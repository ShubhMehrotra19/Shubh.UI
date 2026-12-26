import type { Meta } from "./types";

const meta: Meta = {
  name: "drawer",
  title: "Drawer",
  group: "Overlays",
  purpose: "Slides a panel in from the edge of the screen.",
  use: [
    "Filters, details and menus on small screens.",
    "Longer content than a dialog should hold.",
  ],
  avoid: ["A yes or no question: use dialog."],
  related: ["dialog", "popover"],
  keywords: ["sheet", "side panel", "offcanvas", "bottom sheet"],
};

export default meta;
