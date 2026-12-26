import type { Meta } from "./types";

const meta: Meta = {
  name: "otp-input",
  title: "Code input",
  group: "Forms",
  purpose: "Takes a one-time code, one digit per box.",
  use: ["Codes sent by email, text message or an authenticator app. Add `letters` if yours has them."],
  avoid: ["Passwords and anything people type from memory: use input."],
  related: ["input"],
  keywords: ["one time code", "pin", "verification", "2fa"],
};

export default meta;
