import type { Meta } from "./types";

const meta: Meta = {
  name: "date-picker",
  title: "Date picker",
  group: "Forms",
  purpose: "Chooses a day from a calendar.",
  use: ["Dates close to today, such as a booking or a deadline."],
  avoid: ["Birthdays and other distant dates: use input, since typing is faster."],
  related: ["input", "popover"],
  keywords: ["calendar", "day", "datepicker"],
};

export default meta;
