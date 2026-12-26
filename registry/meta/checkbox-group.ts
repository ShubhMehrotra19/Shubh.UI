import type { Meta } from "./types";

const meta: Meta = {
  name: "checkbox-group",
  title: "Checkbox group",
  group: "Forms",
  purpose: "Chooses any number of things from a short list.",
  use: ["Up to about eight choices, all in view."],
  avoid: ["Only one may be chosen: use radio-group.", "A single yes or no: use checkbox.", "People write their own: use tag-input."],
  related: ["checkbox", "radio-group"],
  keywords: ["multi select", "select all", "multiple choice"],
};

export default meta;
