import type { Meta } from "./types";

const meta: Meta = {
  name: "menubar",
  title: "Menubar",
  group: "Actions",
  purpose: "Holds the commands of an app in a row of menus.",
  use: ["Editors and tools with many commands, as in a desktop app."],
  avoid: ["Moving around a website: use navigation-menu.", "A handful of actions: use menu."],
  related: ["menu", "navigation-menu"],
  keywords: ["toolbar", "file menu", "desktop"],
};

export default meta;
