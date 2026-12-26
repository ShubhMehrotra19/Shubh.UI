import type { Meta } from "./types";

const meta: Meta = {
  name: "hover-card",
  title: "Hover card",
  group: "Overlays",
  purpose: "Previews where a link leads while the pointer rests on it.",
  use: ["People, places and pages mentioned in a text."],
  avoid: ["Anything someone needs: it never opens by touch. Use popover.", "A few words about a button: use tooltip."],
  related: ["popover", "tooltip"],
  keywords: ["preview", "link preview", "profile"],
};

export default meta;
