import type { Meta } from "./types";

const meta: Meta = {
  name: "menu",
  title: "Menu",
  group: "Actions",
  purpose: "Holds a list of actions behind one button.",
  use: ["Three or more actions on the same thing, such as a row in a table."],
  avoid: ["Choosing a value in a form: use select.", "One or two actions: show them as buttons."],
  related: ["button", "command-menu", "select"],
  keywords: ["dropdown", "actions", "options", "more"],
};

export default meta;
