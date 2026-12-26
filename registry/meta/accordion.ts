import type { Meta } from "./types";

const meta: Meta = {
  name: "accordion",
  title: "Accordion",
  group: "Display",
  purpose: "Folds long content under headings.",
  use: ["Questions and answers, or details only some people need."],
  avoid: [
    "Content most people need: leave it open on the page.",
    "Switching between equal views: use tabs.",
  ],
  related: ["tabs"],
  keywords: ["collapse", "faq", "expand", "disclosure"],
};

export default meta;
