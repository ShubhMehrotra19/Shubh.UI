import type { Meta } from "./types";

const meta: Meta = {
  name: "dialog",
  title: "Dialog",
  group: "Overlays",
  purpose: "Stops the page to ask or show one thing.",
  use: [
    "Confirming something that can't be undone.",
    "A short task that shouldn't lose the page behind it.",
  ],
  avoid: [
    "Long forms and settings: use drawer or a page.",
    "News that needs no answer: use toast.",
  ],
  related: ["drawer", "popover", "toast"],
  keywords: ["modal", "popup", "window", "lightbox"],
};

export default meta;
