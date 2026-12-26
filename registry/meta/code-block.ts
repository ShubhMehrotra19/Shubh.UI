import type { Meta } from "./types";

const meta: Meta = {
  name: "code-block",
  title: "Code block",
  group: "Display",
  purpose: "Shows code that people can copy.",
  use: ["Documentation, set-up steps and answers from an assistant."],
  avoid: ["A shortcut: use kbd.", "One value to copy: use copy-button."],
  related: ["copy-button", "kbd"],
  keywords: ["snippet", "syntax", "pre", "terminal"],
};

export default meta;
