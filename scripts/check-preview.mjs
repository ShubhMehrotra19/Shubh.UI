/**
 * Checks /preview in a real browser against a production build.
 * Usage: npm run build && node scripts/check-preview.mjs <folder for screenshots>
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const shots = process.argv[2];
if (!shots) throw new Error("Give a folder for the screenshots.");
const port = 4311;
const url = `http://localhost:${port}/preview`;
const axeSource = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const browserPath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: "ignore" });
const problems = [];
let browser;

async function open(width, height, scheme, options = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, ...options });
  const page = await context.newPage();
  const name = `${width}-${scheme}`;
  page.on("console", (message) => message.type() === "error" && problems.push(`${name}: console: ${message.text()}`));
  page.on("pageerror", (error) => problems.push(`${name}: ${error.message}`));
  return { context, page, name };
}

/** The components load on the first sign of a visitor. */
async function showComponents(page) {
  await page.keyboard.press("Shift");
  await page.getByRole("button", { name: "Save changes" }).nth(1).waitFor();
}

async function checkSize(width, height, scheme) {
  const { context, page, name } = await open(width, height, scheme);
  const client = await context.newCDPSession(page);
  let bytes = 0;
  await client.send("Network.enable");
  client.on("Network.loadingFinished", (event) => (bytes += event.encodedDataLength));
  await page.goto(url, { waitUntil: "networkidle" });
  const first = bytes;
  if (bytes < 20_000 || bytes >= 170_000) problems.push(`${name}: ${bytes} bytes transferred`);
  const dark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  if (dark !== (scheme === "dark")) problems.push(`${name}: wrong mode`);
  await showComponents(page);
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (extra > 0) problems.push(`${name}: scrolls sideways by ${extra}px`);
  await page.evaluate(axeSource);
  const found = await page.evaluate(() => window.axe.run().then((result) =>
    result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)));
  problems.push(...found.map((violation) => `${name}: axe ${violation}`));
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
  await context.close();
  return `${name}: ${Math.round(first / 1000)} KB`;
}

async function checkSmallPhone() {
  const { context, page, name } = await open(360, 480, "light", { hasTouch: true });
  await page.goto(url, { waitUntil: "networkidle" });
  await showComponents(page);
  await page.getByRole("button", { name: "Delete project" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  // Far more text than fits, to prove it scrolls inside.
  await dialog.locator("p").first().evaluate((p) => (p.textContent = "Long text. ".repeat(300)));
  await page.waitForTimeout(300);
  const box = await dialog.boundingBox();
  if (box.y < 0 || box.y + box.height > 480) problems.push(`${name}: dialog is taller than the screen`);
  await page.screenshot({ path: `${shots}/dialog-phone.png` });
  await dialog.getByRole("button", { name: "Close" }).click();
  await dialog.waitFor({ state: "hidden" });

  const button = page.getByRole("button", { name: "Large" }).first();
  const before = (await button.boundingBox()).height;
  await button.locator(".truncate").evaluate((label) => (label.textContent = "A very long label ".repeat(12)));
  const after = await button.boundingBox();
  if (after.height !== before) problems.push(`${name}: a long label wraps`);
  if (after.x + after.width > 360) problems.push(`${name}: a long label leaves the screen`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(`${name}: a long label scrolls the page`);
  await context.close();
}

async function checkModeAndDialog() {
  const { context, page, name } = await open(1280, 800, "light");
  await page.goto(url, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await page.reload({ waitUntil: "networkidle" });
  if (!(await page.evaluate(() => document.documentElement.classList.contains("dark")))) problems.push(`${name}: the chosen mode is lost on reload`);
  await showComponents(page);
  await page.getByRole("button", { name: "Delete project" }).last().click();
  await page.getByRole("dialog").waitFor();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${shots}/dialog-dark.png` });
  await context.close();
}

try {
  for (let i = 0; i < 60; i++) {
    if (await fetch(url).then((response) => response.ok, () => false)) break;
    if (server.exitCode !== null) throw new Error("The server stopped. Is the port in use, or the build missing?");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  browser = await chromium.launch({ executablePath: browserPath });
  const sizes = [[360, 740], [768, 1024], [1440, 900]];
  const results = await Promise.all([
    ...sizes.flatMap(([w, h]) => [checkSize(w, h, "light"), checkSize(w, h, "dark")]),
    checkSmallPhone(),
    checkModeAndDialog(),
  ]);
  console.log(results.filter(Boolean).join("\n"));
} catch (error) {
  problems.push(error.message);
} finally {
  await browser?.close();
  server.kill();
}
console.log(problems.length ? problems.join("\n") : "All checks passed.");
process.exit(problems.length ? 1 : 0);
