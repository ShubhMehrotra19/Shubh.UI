import type { Meta } from "./types";

const meta: Meta = {
  name: "switch",
  title: "Switch",
  group: "Forms",
  purpose: "Turns a setting on or off at once.",
  use: ["Settings that take effect without a Save button."],
  avoid: ["Forms with a Save button: use checkbox.", "Changing light and dark: use theme-toggle."],
  related: ["checkbox", "theme-toggle"],
  keywords: ["toggle", "on off", "setting"],
};

export default meta;
