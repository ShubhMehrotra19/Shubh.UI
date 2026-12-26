import type { Meta } from "./types";

const meta: Meta = {
  name: "alert",
  title: "Alert",
  group: "Display",
  purpose: "Tells people something important in the page itself.",
  use: ["Problems and notices that stay until they are dealt with."],
  avoid: ["News of something just done: use toast.", "A wrong answer in one field: use its `error`."],
  related: ["toast", "alert-dialog"],
  keywords: ["notification", "banner", "callout", "message", "warning", "error"],
};

export default meta;
