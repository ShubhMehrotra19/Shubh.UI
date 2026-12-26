import type { Meta } from "./types";

const meta: Meta = {
  name: "tooltip",
  title: "Tooltip",
  group: "Overlays",
  purpose: "Adds a few words to a control on hover or focus.",
  use: ["Saying more about a button, such as its shortcut."],
  avoid: [
    "Anything people need: touch screens don't show it, so put it on the page.",
    "Links or buttons inside: use popover.",
  ],
  related: ["popover"],
  keywords: ["hint", "help", "hover"],
};

export default meta;
