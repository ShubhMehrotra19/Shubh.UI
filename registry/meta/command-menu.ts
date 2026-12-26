import type { Meta } from "./types";

const meta: Meta = {
  name: "command-menu",
  title: "Command menu",
  group: "Actions",
  purpose: "Finds and runs any action by typing.",
  use: ["Apps with many pages or actions, for people who prefer the keyboard."],
  avoid: [
    "The only way to reach an action: it must be on the page as well.",
    "Small sites with a handful of pages.",
  ],
  related: ["menu", "combobox"],
  keywords: ["command palette", "search", "spotlight", "shortcut"],
};

export default meta;
