import type { Meta } from "./types";

const meta: Meta = {
  name: "toggle-group",
  title: "Toggle group",
  group: "Actions",
  purpose: "Switches between a few ways of seeing or styling something.",
  use: ["Two to five short choices that act at once, such as day, week or month.", "Text styles, with `multiple`."],
  avoid: ["Switching between panels of content: use tabs.", "An answer in a form: use radio-group."],
  related: ["tabs", "radio-group"],
  keywords: ["segmented", "button group", "toolbar", "toggle button"],
};

export default meta;
