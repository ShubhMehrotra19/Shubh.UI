import axe from "axe-core";

/** jsdom draws nothing, so contrast is checked in theme.test.ts and in a real browser. */
export async function violations(node: Element = document.body) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map(
    (violation) => `${violation.id}: ${violation.nodes.map((n) => n.html).join(" ")}`
  );
}
