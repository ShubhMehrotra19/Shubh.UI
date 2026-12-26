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
  page.setDefaultTimeout(8000);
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
  await button.locator("span").evaluate((label) => (label.textContent = "A very long label ".repeat(12)));
  const after = await button.boundingBox();
  if (after.height !== before) problems.push(`${name}: a long label wraps`);
  if (after.x + after.width > 360) problems.push(`${name}: a long label leaves the screen`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(`${name}: a long label scrolls the page`);
  await context.close();
}

async function checkEdgeCases() {
  const { context, page } = await open(360, 640, "light");
  const check = (ok, text) => ok || problems.push(`edge cases: ${text}`);
  await page.goto(`${url}/edge-cases`, { waitUntil: "networkidle" });

  const labels = await page.locator('[data-case="labels"] button').evaluateAll((buttons) =>
    buttons.map((button) => {
      const edge = button.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(button);
      const cut = [...button.querySelectorAll("*")].some((node) =>
        node.scrollWidth > node.clientWidth && getComputedStyle(node).textOverflow === "ellipsis");
      const lines = [...range.getClientRects()].every((line) => line.top >= edge.top && line.bottom <= edge.bottom);
      return cut && lines && edge.width <= 200;
    }));
  check(labels.length === 4 && labels.every(Boolean), `button labels cut on one line: ${labels}`);
  const row = await page.locator('[data-case="row"]').evaluate((node) => node.scrollWidth - node.clientWidth);
  check(row <= 0, `button beside a label overflows its row by ${row}px`);

  await page.getByRole("button", { name: "Long word" }).click();
  const word = page.getByRole("dialog");
  await word.waitFor();
  await page.waitForTimeout(300);
  const title = await word.getByRole("heading").boundingBox();
  const close = await word.getByRole("button", { name: "Close" }).boundingBox();
  const widest = await word.getByRole("heading").evaluate((node) => node.scrollWidth - node.clientWidth);
  check(widest <= 0 && title.x + title.width <= close.x, "a long word runs under the dialog's close button");
  check(await word.evaluate((node) => [...node.querySelectorAll("*")].every((child) => child.scrollWidth <= child.clientWidth + 1 || !child.clientWidth)), "a long word scrolls the dialog sideways");
  await page.keyboard.press("Escape");
  await word.waitFor({ state: "hidden" });

  await page.getByRole("button", { name: "Long text" }).click();
  const long = page.getByRole("dialog");
  await long.waitFor();
  await page.waitForTimeout(300);
  await page.keyboard.press("Tab");
  await page.keyboard.press("PageDown");
  await page.waitForTimeout(400);
  const place = await long.evaluate((node) => Math.max(...[...node.querySelectorAll("*")].map((child) => child.scrollTop)));
  const end = await long.evaluate((node) => Math.max(...[...node.querySelectorAll("*")].map((child) => child.scrollHeight - child.clientHeight)));
  check(place > 0 && place < end, `Page Down does not read through a long dialog (at ${place} of ${end})`);
  await page.keyboard.press("Escape");
  await long.waitFor({ state: "hidden" });

  await page.getByRole("button", { name: "In the dark" }).click();
  await page.getByRole("dialog").waitFor();
  check(await page.getByRole("dialog").evaluate((node) => !!node.closest(".dark")), "a dialog in a dark section opens light");
  await context.close();

  const contrast = await open(360, 640, "light", { forcedColors: "active" });
  await contrast.page.goto(`${url}/edge-cases`, { waitUntil: "networkidle" });
  const shot = async (role, label) => (await contrast.page.getByRole(role, { name: label }).screenshot()).toString("base64");
  /** How many different colors a control shows. */
  const colors = (image) => contrast.page.evaluate(async (data) => {
    const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = new OffscreenCanvas(picture.width, picture.height).getContext("2d");
    canvas.drawImage(picture, 0, 0);
    const pixels = canvas.getImageData(0, 0, picture.width, picture.height).data;
    const seen = new Set();
    for (let i = 0; i < pixels.length; i += 4) seen.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`);
    return seen.size;
  }, image);
  const [off, on] = [await shot("switch", "Off"), await shot("switch", "On")];
  check((await colors(off)) > 1 && (await colors(on)) > 1 && off !== on, "the switch can't be read in high-contrast mode");
  const line = await contrast.page.getByRole("tab", { name: "One" }).evaluate((tab) => {
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.cssText = "forced-color-adjust:none;background:Canvas";
    const page = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return getComputedStyle(tab, "::after").backgroundColor !== page;
  });
  check(line, "the selected tab has no marker in high-contrast mode");
  await contrast.page.screenshot({ path: `${shots}/high-contrast.png` });
  await contrast.context.close();
}

async function checkModeAndDialog() {
  const { context, page, name } = await open(1280, 800, "light");
  await page.goto(url, { waitUntil: "networkidle" });
  await page.getByRole("switch", { name: "Dark mode" }).click();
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
    checkEdgeCases(),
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
