import type { Meta } from "./types";

const meta: Meta = {
  name: "pagination",
  title: "Pagination",
  group: "Navigation",
  purpose: "Moves through a long list page by page.",
  use: ["Search results and archives, with `getHref` so pages can be shared."],
  avoid: ["Rows in a table: use data-table, which has its own."],
  related: ["data-table"],
  keywords: ["pages", "next", "previous"],
};

export default meta;
