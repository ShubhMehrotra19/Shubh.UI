import type { Meta } from "./types";

const meta: Meta = {
  name: "data-table",
  title: "Data table",
  group: "Display",
  purpose: "Shows rows to sort, search, page through and select.",
  use: ["Up to a few thousand rows that are already loaded."],
  avoid: [
    "Two or three facts: use a plain list.",
    "Rows a server sorts or pages: it only works on the rows it is given.",
  ],
  related: ["checkbox", "skeleton", "menu"],
  keywords: ["grid", "sort", "rows", "spreadsheet", "list"],
};

export default meta;
