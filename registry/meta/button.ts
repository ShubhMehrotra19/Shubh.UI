import type { Meta } from "./types";

const meta: Meta = {
  name: "button",
  title: "Button",
  group: "Actions",
  purpose: "Does something when pressed.",
  use: [
    "Saving, sending, opening or confirming.",
    "One primary button per view, with secondary or ghost for the rest.",
  ],
  avoid: ["Going to another page: use a link.", "Turning a setting on or off: use switch."],
  related: ["menu", "dialog"],
  keywords: ["cta", "submit", "action", "loading button"],
};

export default meta;
