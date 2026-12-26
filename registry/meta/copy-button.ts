import type { Meta } from "./types";

const meta: Meta = {
  name: "copy-button",
  title: "Copy button",
  group: "Actions",
  purpose: "Copies text and says that it did.",
  use: ["Links, codes, keys and commands that go somewhere else."],
  avoid: ["Text people only read.", "Code of several lines: use code-block, which has one."],
  related: ["button", "code-block"],
  keywords: ["clipboard", "share"],
};

export default meta;
