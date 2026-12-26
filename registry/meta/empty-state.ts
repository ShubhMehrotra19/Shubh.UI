import type { Meta } from "./types";

const meta: Meta = {
  name: "empty-state",
  title: "Empty state",
  group: "Display",
  purpose: "Says why a list is empty and how to start it.",
  use: ["Lists, tables and searches with nothing to show."],
  avoid: ["Content still loading: use skeleton.", "Something went wrong: use alert."],
  related: ["skeleton", "alert"],
  keywords: ["no results", "placeholder", "blank", "zero"],
};

export default meta;
