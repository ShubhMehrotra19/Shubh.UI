import type { Meta } from "./types";

const meta: Meta = {
  name: "autocomplete",
  title: "Autocomplete",
  group: "Forms",
  purpose: "Suggests words while someone types.",
  use: ["Search boxes and free text where most answers are known."],
  avoid: ["Only answers on the list count: use combobox."],
  related: ["combobox", "input"],
  keywords: ["typeahead", "suggestions", "search"],
};

export default meta;
