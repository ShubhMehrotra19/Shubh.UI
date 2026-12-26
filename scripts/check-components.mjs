/**
 * Opens every building block in a real browser, all on one page, and feeds them awkward content.
 * Usage: npm run build && node scripts/check-components.mjs <folder for screenshots>
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const shots = process.argv[2];
if (!shots) throw new Error("Give a folder for the screenshots.");
const port = 4312;
const url = `http://localhost:${port}/checks`;
const axeSource = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const browserPath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: "ignore" });
const problems = [];
let browser;

/** How to open each one, and what should then be on screen. */
const opens = {
  menu: ["button", "Project actions", "menu"],
  "command-menu": ["button", "Search commands", "dialog"],
  select: ["combobox", "Role", "listbox"],
  "date-picker": ["button", /^Delivery date/, "dialog"],
  dialog: ["button", "Delete project", "dialog"],
  drawer: ["button", "Filter results", "dialog"],
  popover: ["button", "Share", "dialog"],
  menubar: ["menuitem", "File", "menu"],
  "date-range-picker": ["button", /^Your stay/, "dialog"],
  "alert-dialog": ["button", "Close account", "alertdialog"],
};

async function visit(width, height, scheme, path, name, options) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on("console", (message) => message.type() === "error" && problems.push(`${name}: console: ${message.text()}`));
  page.on("pageerror", (error) => problems.push(`${name}: ${error.message}`));
  await page.goto(url + path, { waitUntil: "networkidle" });
  await page.evaluate(axeSource);
  return { context, page };
}

/** With something open, only that part is checked: the page behind it is hidden on purpose. */
const axe = async (page, name, part) => problems.push(...(await page.evaluate((selector) =>
  window.axe.run(selector ?? document, { rules: { region: { enabled: !selector } } }).then((result) => result.violations.map((v) =>
    `${v.id}: ${v.nodes.map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" | ")}`)), part)).map((text) => `${name}: axe ${text}`));

const sideways = async (page, name) => {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (extra > 0) problems.push(`${name}: scrolls sideways by ${extra}px`);
};

async function onScreen(page, target, name) {
  const box = await target.boundingBox();
  const { width, height } = page.viewportSize();
  if (!box || box.x < -1 || box.y < -1 || box.x + box.width > width + 1 || box.y + box.height > height + 1)
    problems.push(`${name}: not fully on screen: ${JSON.stringify(box)}`);
  const spills = await target.evaluate((node) => [node, ...node.querySelectorAll("*")]
    .filter((child) => child.clientWidth && child.scrollWidth > child.clientWidth + 1
      && getComputedStyle(child).textOverflow !== "ellipsis" && child.textContent && !child.matches(".sr-only, .sr-only *"))
    .map((child) => child.tagName + "." + String(child.className).slice(0, 40)));
  if (spills.length) problems.push(`${name}: content spills out of ${spills.join(", ")}`);
}

async function gallery(width, height, scheme) {
  const name = `gallery ${width} ${scheme}`;
  const { context, page } = await visit(width, height, scheme, "/all", name, { hasTouch: width < 500 });
  await sideways(page, name);
  await axe(page, name);
  await page.screenshot({ path: `${shots}/gallery-${width}-${scheme}.png`, fullPage: true });

  for (const [id, [role, label, result]] of Object.entries(opens)) {
    const at = `${name} ${id}`;
    try {
      const trigger = page.locator(`[data-sample="${id}"]`).getByRole(role, { name: label });
      await trigger.click();
      const target = page.getByRole(result).last();
      await target.waitFor();
      await page.waitForTimeout(350);
      await onScreen(page, target, at);
      await axe(page, at, `[role="${result}"]`);
      await sideways(page, at);
      await page.screenshot({ path: `${shots}/open-${id}-${width}-${scheme}.png` });
      await page.keyboard.press("Escape");
      await target.waitFor({ state: "hidden" });
      if (!(await trigger.evaluate((node) => node === document.activeElement))) problems.push(`${at}: focus isn't given back`);
    } catch (error) {
      problems.push(`${at}: ${error.message.split("\n")[0]}`);
      await page.keyboard.press("Escape");
    }
  }
  await context.close();
}

/** The parts that need a real browser: typing, dragging, dropping, timing. */
async function behavior() {
  const name = "behavior";
  const { context, page } = await visit(1280, 800, "light", "/all", name);
  const check = (ok, text) => ok || problems.push(`${name}: ${text}`);
  const sample = (id) => page.locator(`[data-sample="${id}"]`);

  await sample("combobox").getByRole("combobox").fill("an");
  await page.waitForTimeout(300);
  await onScreen(page, page.getByRole("listbox"), `${name} combobox`);
  await axe(page, `${name} combobox`, '[role="listbox"]');
  await page.screenshot({ path: `${shots}/open-combobox.png` });
  await page.keyboard.press("Enter");
  check((await sample("combobox").getByRole("combobox").inputValue()) === "Canada", "Enter doesn't choose the first match in the combobox");
  await page.keyboard.press("Escape");

  await sample("select").getByText("Role", { exact: true }).click();
  await page.waitForTimeout(200);
  check(await sample("select").getByRole("combobox").evaluate((node) => node === document.activeElement || node.getAttribute("aria-expanded") === "true"), "pressing the select's label does nothing");
  await page.keyboard.press("Escape");

  await sample("date-picker").getByRole("button").click();
  const today = page.locator('[aria-current="date"]');
  await today.waitFor();
  check((await today.evaluate((node) => getComputedStyle(node).textDecorationLine)) === "underline", "today isn't marked in the calendar");
  await page.keyboard.press("Escape");

  await sample("tooltip").getByRole("button").hover();
  await page.waitForTimeout(900);
  check((await page.getByText("Visitors see it right away").filter({ visible: true }).count()) === 1, "the tooltip doesn't show on hover");
  await page.screenshot({ path: `${shots}/open-tooltip.png` });
  await page.mouse.move(0, 0);

  await sample("toast").getByRole("button", { name: "Delete page" }).click();
  await sample("toast").getByRole("button", { name: "Save offline" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${shots}/open-toast.png` });
  await page.getByRole("button", { name: "Undo" }).click();
  check(await page.getByText("Page is back").first().waitFor().then(() => true, () => false), "Undo in a toast doesn't run");

  const drop = sample("file-drop").locator("[data-dropzone]");
  const data = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(["x".repeat(2400)], "moon.png", { type: "image/png" }));
    transfer.items.add(new File(["x"], "notes.txt", { type: "text/plain" }));
    return transfer;
  });
  await drop.dispatchEvent("drop", { dataTransfer: data });
  check((await sample("file-drop").locator("input").evaluate((node) => [...node.files].map((file) => file.name).join())) === "moon.png", "a dropped file isn't in the form's input");
  await sample("file-drop").screenshot({ path: `${shots}/file-drop.png` });

  const slider = sample("slider");
  await slider.scrollIntoViewIfNeeded();
  const thumb = await slider.getByRole("slider").boundingBox();
  await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
  await page.mouse.down();
  await page.mouse.move(thumb.x + 120, thumb.y + thumb.height / 2, { steps: 4 });
  await page.mouse.up();
  check(!(await slider.textContent()).includes("40%"), "the slider can't be dragged");

  await page.keyboard.press("Control+k");
  await page.getByRole("combobox", { name: "Search commands" }).waitFor();
  await page.keyboard.type("invoice");
  await page.keyboard.press("Enter");
  check(await page.getByText("Billing opened").first().waitFor().then(() => true, () => false), "a command found by keyword doesn't run");

  await sample("data-table").getByRole("button", { name: "Radius (km)" }).click();
  await sample("data-table").getByRole("checkbox").nth(1).click();
  await sample("data-table").screenshot({ path: `${shots}/data-table.png` });
  await sample("otp-input").getByRole("textbox").first().click();
  await page.keyboard.type("123456");
  check((await sample("otp-input").getByRole("textbox").evaluateAll((all) => all.map((node) => node.value).join(""))) === "123456", "typing a code doesn't move through the boxes");
  await context.close();
}

/** Things only a real browser lays out and moves. */
async function motion() {
  const { context, page } = await visit(1280, 800, "light", "/all", "motion");
  const check = (ok, text) => ok || problems.push(`motion: ${text}`);
  const sample = (id) => page.locator(`[data-sample="${id}"]`);
  const left = (target) => target.evaluate((node) => node.getBoundingClientRect().left);

  const marquee = sample("marquee");
  await marquee.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  const first = marquee.getByText("Orion Nebula").first();
  const start = await left(first);
  await page.waitForTimeout(400);
  check((await left(first)) !== start, "the marquee stands still");
  const [end, edge] = await marquee.locator("section > div").first().evaluate((view) => [view.firstElementChild.getBoundingClientRect().right, view.getBoundingClientRect().right]);
  check(end >= edge, "the marquee has a gap at its end");
  await marquee.getByRole("button", { name: "Pause" }).click();
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.activeElement.blur());
  const held = await left(first);
  await page.waitForTimeout(300);
  check((await left(first)) === held, "the marquee's pause button doesn't hold it");

  const icon = sample("dock").getByRole("button", { name: "Favorites" });
  await icon.scrollIntoViewIfNeeded();
  const width = (await icon.boundingBox()).width;
  await icon.hover();
  await page.mouse.move(...(await icon.boundingBox().then((box) => [box.x + box.width / 2 + 1, box.y + box.height / 2])));
  await page.waitForTimeout(400);
  check((await icon.boundingBox()).width > width * 1.3, "the dock doesn't grow under the mouse");
  const [ends, icons] = await sample("dock").getByRole("navigation").evaluate((nav) => [nav.querySelectorAll("nav > span > span"), nav.querySelectorAll("li")].map((all) => {
    const boxes = [...all].map((part) => part.getBoundingClientRect());
    return [Math.min(...boxes.map((box) => box.left)), Math.max(...boxes.map((box) => box.right))];
  }));
  check(ends[0] < icons[0] && ends[1] > icons[1], `the dock's icons leave its bar (${ends} around ${icons})`);
  await sample("dock").screenshot({ path: `${shots}/dock.png` });
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
  check(Math.abs((await icon.boundingBox()).width - width) < 1, "the dock doesn't settle again");

  for (const [id, target] of [["tilt-card", '[style*="transform"]'], ["magnetic", '[style*="transform"]']]) {
    await sample(id).scrollIntoViewIfNeeded();
    const box = await sample(id).locator("> *").first().locator(id === "magnetic" ? "button, a" : "*").first().boundingBox();
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6);
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.8, { steps: 3 });
    await page.waitForTimeout(300);
    check((await sample(id).locator(target).count()) > 0, `${id} doesn't follow the mouse`);
  }

  // Everything that arrives ends in its natural place.
  for (const id of ["reveal", "text-reveal", "scramble-text", "line-draw", "number-ticker"]) {
    await sample(id).scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(1800);
  for (const id of ["reveal", "text-reveal", "scramble-text", "line-draw", "number-ticker"]) {
    const hidden = await sample(id).evaluate((node) => [...node.querySelectorAll("*")].filter((part) => +getComputedStyle(part).opacity < 1).length);
    check(hidden === 0, `${id} leaves ${hidden} parts faded`);
  }
  await context.close();
}

/** Windows high-contrast themes replace every color, so highlighted text can vanish. */
async function highContrast() {
  const name = "high contrast";
  const { context, page } = await visit(1280, 800, "light", "/all", name, { forcedColors: "active" });
  const readable = async (target, what) => {
    const image = (await target.screenshot()).toString("base64");
    const colors = await page.evaluate(async (data) => {
      const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const canvas = new OffscreenCanvas(picture.width, picture.height).getContext("2d");
      canvas.drawImage(picture, 0, 0);
      // The middle only, so a border doesn't count as text.
      const pixels = canvas.getImageData(8, 8, picture.width - 16, picture.height - 16).data;
      const counts = {};
      for (let i = 0; i < pixels.length; i += 4) counts[`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`] = (counts[`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`] ?? 0) + 1;
      return Object.keys(counts).length;
    }, image);
    if (colors < 4) problems.push(`${name}: ${what} can't be read`);
  };
  await page.locator('[data-sample="combobox"]').getByRole("combobox").fill("ja");
  await page.waitForTimeout(300);
  await readable(page.getByRole("option", { name: "Japan" }), "the highlighted choice");
  await page.keyboard.press("Escape");
  await page.locator('[data-sample="date-picker"]').getByRole("button").click();
  await page.locator('[aria-current="date"]').click();
  await page.locator('[data-sample="date-picker"]').getByRole("button").click();
  await page.waitForTimeout(300);
  await readable(page.locator("[data-chosen]"), "the chosen day");
  await context.close();
}

async function checkEdgeCases() {
  const { context, page } = await visit(360, 640, "light", "/edge-cases", "edge cases");
  const check = (ok, text) => ok || problems.push(`edge cases: ${text}`);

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

  const contrast = await visit(360, 640, "light", "/edge-cases", "edge cases", { forcedColors: "active" });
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

async function longWords() {
  const name = "long words";
  const { context, page } = await visit(360, 740, "light", "/edge-cases", name);
  await sideways(page, name);
  const cell = await page.getByRole("cell", { name: "Northampton", exact: true }).boundingBox();
  if (cell.height > 45) problems.push(`${name}: a table splits an ordinary word (${cell.height}px tall)`);
  await page.locator('[data-case="long words"]').screenshot({ path: `${shots}/long-words.png` });
  for (const [role, label, result] of [["button", "Long menu", "menu"], ["button", "Long popover", "dialog"], ["combobox", "Long choice", "listbox"]]) {
    await page.getByRole(role, { name: label }).click();
    await page.getByRole(result).waitFor();
    await page.waitForTimeout(250);
    await onScreen(page, page.getByRole(result), `${name} ${result}`);
    await page.keyboard.press("Escape");
    await page.getByRole(result).waitFor({ state: "hidden" });
  }
  await page.getByRole("button", { name: "Long toast" }).click();
  await page.waitForTimeout(400);
  await onScreen(page, page.getByRole("alertdialog", { includeHidden: true }), `${name} toast`);
  await page.screenshot({ path: `${shots}/long-toast.png` });
  await sideways(page, `${name} toast`);
  await context.close();
}

const settle = (name, work) => work.catch((error) => problems.push(`${name}: ${error.message.split("\n").slice(0, 3).join(" ")}`));

try {
  for (let i = 0; i < 60; i++) {
    if (await fetch(`${url}/all`).then((response) => response.ok, () => false)) break;
    if (server.exitCode !== null) throw new Error("The server stopped. Is the port in use, or the build missing?");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  browser = await chromium.launch({ executablePath: browserPath });
  await Promise.all([
    ...[[360, 740], [1440, 900]].flatMap(([w, h]) => ["light", "dark"].map((mode) => settle(`gallery ${w} ${mode}`, gallery(w, h, mode)))),
    settle("behavior", behavior()),
    settle("long words", longWords()),
    settle("motion", motion()),
    settle("high contrast", highContrast()),
    settle("edge cases", checkEdgeCases()),
  ]);
} catch (error) {
  problems.push(error.message);
} finally {
  await browser?.close();
  server.kill();
}
console.log(problems.length ? problems.join("\n") : "All checks passed.");
process.exit(problems.length ? 1 : 0);
