import type { Meta } from "./types";

const meta: Meta = {
  name: "checkbox",
  title: "Checkbox",
  group: "Forms",
  purpose: "Says yes to one thing, or to several in a list.",
  use: [
    "Agreeing to terms, or choosing any number of items.",
    "A change that takes effect when a form is sent.",
  ],
  avoid: ["A setting that changes at once: use switch.", "Choosing exactly one: use radio-group."],
  related: ["switch", "radio-group"],
  keywords: ["tick", "agree", "consent"],
};

export default meta;
