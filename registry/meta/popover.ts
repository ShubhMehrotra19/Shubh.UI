import type { Meta } from "./types";

const meta: Meta = {
  name: "popover",
  title: "Popover",
  group: "Overlays",
  purpose: "Opens a small panel beside its button.",
  use: ["A few controls or details about the thing it is next to."],
  avoid: ["A list of actions: use menu.", "A few words of help: use tooltip or a hint."],
  related: ["dialog", "menu", "tooltip"],
  keywords: ["popup", "bubble", "floating"],
};

export default meta;
