import type { Meta } from "./types";

const meta: Meta = {
  name: "select",
  title: "Select",
  group: "Forms",
  purpose: "Chooses one from a short list.",
  use: ["Five to fifteen choices people know."],
  avoid: [
    "Fewer than five: use radio-group, so all are in view.",
    "More than fifteen: use combobox.",
    "A list of actions: use menu.",
  ],
  related: ["combobox", "radio-group", "menu"],
  keywords: ["dropdown", "picker", "options"],
};

export default meta;
