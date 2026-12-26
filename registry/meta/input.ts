import type { Meta } from "./types";

const meta: Meta = {
  name: "input",
  title: "Input",
  group: "Forms",
  purpose: "Takes one line of text.",
  use: ["Names, emails, passwords, numbers and searches."],
  avoid: ["Several lines: use textarea.", "A known set of answers: use select or combobox."],
  related: ["textarea", "otp-input", "combobox"],
  keywords: ["text field", "textbox", "email", "search"],
};

export default meta;
