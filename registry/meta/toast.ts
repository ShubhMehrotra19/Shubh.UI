import type { Meta } from "./types";

const meta: Meta = {
  name: "toast",
  title: "Toast",
  group: "Overlays",
  purpose: "Shows a short message that goes away by itself.",
  use: ["Saying that something worked, with Undo where it helps."],
  avoid: [
    "Errors in a form: put them beside the field with `error`.",
    "Anything people must read or answer: use dialog.",
  ],
  related: ["dialog"],
  keywords: ["notification", "snackbar", "message", "undo"],
};

export default meta;
