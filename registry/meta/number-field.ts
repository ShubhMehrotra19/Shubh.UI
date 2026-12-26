import type { Meta } from "./types";

const meta: Meta = {
  name: "number-field",
  title: "Number field",
  group: "Forms",
  purpose: "Takes a number, by typing or by steps.",
  use: ["Quantities and amounts where the exact number matters."],
  avoid: ["A rough amount: use slider.", "Numbers that aren't counted, such as a phone or card number: use input."],
  related: ["slider", "input"],
  keywords: ["stepper", "quantity", "spinner", "currency", "counter"],
};

export default meta;
