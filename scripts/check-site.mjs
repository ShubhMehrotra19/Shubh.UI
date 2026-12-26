/**
 * Checks every page of the site in a real browser against a production build.
 * Usage: npm run build && node scripts/check-site.mjs <folder for screenshots>
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { chromium } from "playwright-core";

const shots = process.argv[2];
if (!shots) throw new Error("Give a folder for the screenshots.");
const port = 4313;
const url = `http://localhost:${port}`;
const limit = 185_000;
const axeSource = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const { components } = JSON.parse(readFileSync("registry.json", "utf8"));
const browserPath = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));

// Made-up settings, so the form shows. The checks answer for the server and never send anything.
const env = { ...process.env, RESEND_API_KEY: "not-a-key", CONTACT_TO: "to@example.com", CONTACT_FROM: "from@example.com" };
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: "ignore", env });
const problems = [];
const report = [];
const check = (ok, text) => ok || problems.push(text);
let browser;

async function open(path, { width = 1440, height = 900, scheme = "light", name = path, samples = true, expectError = false, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  page.on("console", (message) => message.type() === "error" && !expectError && problems.push(`${name}: console: ${message.text()}`));
  page.on("pageerror", (error) => problems.push(`${name}: ${error.message}`));
  if (!samples) await page.route(/\/(sample|scene)/, (route) => route.abort());
  const response = await page.goto(url + path, { waitUntil: "networkidle" });
  return { context, page, response };
}

/** What a visitor downloads: the page alone, then with its sample. */
async function weigh(path) {
  const totals = [];
  for (const samples of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    if (!samples) await page.route(/\/(sample\/|scene)/, (route) => route.abort());
    const client = await context.newCDPSession(page);
    let bytes = 0;
    await client.send("Network.enable");
    client.on("Network.loadingFinished", (event) => (bytes += event.encodedDataLength));
    await page.goto(url + path, { waitUntil: "networkidle" });
    totals.push(bytes);
    await context.close();
  }
  check(totals[0] > 20_000 && totals[0] < limit, `${path}: ${totals[0]} bytes before its sample`);
  report.push(`${path}: ${Math.round(totals[0] / 1000)} KB, ${Math.round(totals[1] / 1000)} KB with its sample`);
}

async function look(path, width, scheme) {
  const name = `${path} ${width} ${scheme}`;
  const { context, page } = await open(path, { width, height: width < 500 ? 740 : 900, scheme, name });
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check(extra <= 0, `${name}: scrolls sideways by ${extra}px`);
  check((await page.locator("h1").count()) === 1, `${name}: needs exactly one main heading`);
  await page.waitForFunction(() => !document.getAnimations().some((move) => move.animationName === "site-eclipse"));
  await page.evaluate(axeSource);
  const found = await page.evaluate(() => window.axe.run(document, { iframes: false }).then((result) =>
    result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)));
  problems.push(...found.map((text) => `${name}: axe ${text}`));
  // Scrolls through first, so samples further down have loaded.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    scrollTo(0, 0);
  });
  // Asks the samples themselves: with several, the browser's own "network idle" may never come.
  await page.waitForFunction(() => [...document.querySelectorAll("iframe[src]")].every(({ contentDocument: inside }) => inside?.readyState === "complete" && inside.URL !== "about:blank"));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${shots}/site-${path.replaceAll("/", "-").slice(1) || "home"}-${width}-${scheme}.png`, fullPage: true });
  await context.close();
}

/** Every component page: it answers, its sample draws something, and nothing goes wrong. */
async function samples(list) {
  for (const { name } of list) {
    const { context, page } = await open(`/components/${name}`, { width: 1280 });
    const box = await page.frameLocator("iframe").locator("main > :not(h1)").first().boundingBox().catch(() => null);
    check(box && box.width > 0 && box.height > 0, `/components/${name}: its sample is empty`);
    const inside = await page.locator("iframe").evaluate((frame) => {
      const root = frame.contentDocument.documentElement;
      return { sideways: root.scrollWidth - root.clientWidth, down: root.scrollHeight - root.clientHeight };
    });
    check(inside.sideways <= 0 && inside.down <= 0, `/components/${name}: its sample is cut off (${JSON.stringify(inside)})`);
    await context.close();
  }
}

async function componentPage() {
  const { context, page } = await open("/components/data-table", { permissions: ["clipboard-read", "clipboard-write"] });
  const pasted = () => page.evaluate(() => navigator.clipboard.readText());
  const insideDark = () => page.locator("iframe").evaluate((frame) => frame.contentDocument.documentElement.classList.contains("dark"));

  await page.getByRole("button", { name: "Copy for AI" }).click();
  await page.getByRole("button", { name: "Copied" }).waitFor();
  const text = (await pasted()).replaceAll("\r\n", "\n");
  check(text.startsWith("Use Crescent's Data table") && text.includes(`${url}/r/data-table.json`) && text.length < 3000, "Copy for AI copies the wrong text");

  await page.getByText("Read or copy the files yourself").click();
  await page.getByText("components/crescent/data-table.tsx").click();
  await page.getByLabel("components/crescent/data-table.tsx").waitFor();
  const row = page.locator("li").filter({ hasText: "components/crescent/data-table.tsx" }).last();
  await row.getByRole("button", { name: "Copy" }).click();
  await row.getByRole("button", { name: "Copied" }).waitFor();
  const source = components.find((component) => component.name === "data-table").files[0].code;
  check((await pasted()).replace(/\r\n/g, "\n") === source, "a file's Copy button doesn't copy the file");
  check((await page.getByLabel("components/crescent/data-table.tsx").textContent()) === source.trimEnd(), "the code shown isn't the code copied");

  await page.getByRole("button", { name: "Dark", exact: true }).click();
  check(await insideDark(), "the sample's Dark button does nothing");
  await page.getByRole("button", { name: "Match page" }).click();
  check(!(await insideDark()), "the sample doesn't go back to the page's mode");
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await page.waitForTimeout(700);
  check(await insideDark(), "the sample doesn't follow the page");
  await page.getByRole("button", { name: "Phone" }).click();
  const width = (await page.locator("iframe").boundingBox()).width;
  check(width === 390, `the phone width is ${width}px`);

  await page.goto(`${url}/docs`, { waitUntil: "networkidle" });
  check(await page.evaluate(() => document.documentElement.classList.contains("dark")), "the chosen mode is lost on the next page");
  await context.close();

  const refused = await open("/components/button", { expectError: true });
  await refused.page.evaluate(() => {
    const no = () => Promise.reject(new Error("refused"));
    Object.defineProperty(navigator, "clipboard", { value: { write: no, writeText: no } });
  });
  await refused.page.getByRole("button", { name: "Copy for AI" }).click();
  check(await refused.page.getByRole("button", { name: "Couldn't copy" }).waitFor().then(() => true, () => false), "a refused copy isn't reported");
  await refused.context.close();
}

async function searching() {
  const { context, page } = await open("/components");
  const count = () => page.getByRole("main").getByRole("listitem").count();
  check((await count()) === components.length, "the list doesn't show every component");
  await page.getByLabel("Search").fill("date");
  check((await count()) >= 1 && (await page.getByRole("link", { name: /^Date picker/ }).count()) === 1, "searching for date doesn't find the date picker");
  await page.getByRole("link", { name: /^Date picker/ }).hover();
  check(await page.frameLocator('iframe[title="Date picker sample"]').getByText("Delivery date").waitFor().then(() => true, () => false), "pointing at a component doesn't show it");
  await page.getByLabel("Search").fill("modal");
  check((await page.getByRole("link", { name: /^Dialog/ }).count()) === 1, "searching for modal doesn't find dialog");
  await page.getByLabel("Search").fill("zzz");
  check(await page.getByText("Nothing by that name.").isVisible(), "an empty search says nothing");
  await context.close();
}

async function scene() {
  const { context, page } = await open("/");
  await page.locator('iframe[title^="A booking"]').scrollIntoViewIfNeeded();
  const app = page.frameLocator('iframe[title^="A booking"]');
  await app.getByRole("button", { name: "Book the night" }).click();
  check(await app.getByText("Choose a telescope.").isVisible(), "the booking screen books without a telescope");
  await app.getByRole("combobox", { name: "Telescope" }).click();
  await app.getByRole("option", { name: /Solar/ }).click();
  await app.getByRole("button", { name: "Night Choose a date" }).click();
  await app.locator('[aria-current="date"]').click();
  await app.getByRole("button", { name: "Book the night" }).click();
  check(await app.getByText("Night booked").first().waitFor().then(() => true, () => false), "booking a night doesn't work");
  check((await app.getByRole("table", { name: "Bookings" }).getByRole("row").count()) === 5, "the new booking isn't in the table");
  check(await app.getByRole("gridcell").first().waitFor({ state: "detached" }).then(() => true, () => false), "the calendar stays after a day is chosen");
  await page.screenshot({ path: `${shots}/site-booked.png` });
  check((await app.getByRole("combobox", { name: "Telescope" }).textContent()).includes("Choose one"), "the form isn't emptied after booking");
  await page.getByRole("switch", { name: "Night, for the whole page" }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${shots}/site-home-night.png` });
  check(await page.evaluate(() => document.documentElement.classList.contains("dark")), "the large toggle does nothing");
  await context.close();
}

/** The home page's motion: late, out of the way, and finished when it stops. */
async function motion() {
  const { context, page } = await open("/");
  const site = [];
  page.on("response", (response) => response.frame() === page.mainFrame() && response.url().endsWith(".js") && site.push(response.text().catch(() => "")));
  await page.reload({ waitUntil: "networkidle" });
  const loaded = async () => (await Promise.all(site)).some((code) => code.includes("GreenSock") || code.includes("_gsap"));
  check(site.length > 0 && !(await loaded()), "the home page loads GSAP before it is needed");
  const row = page.locator("#blocks + dl > div").last();
  await page.locator("#motion").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector("#blocks + dl > div:last-child").style.opacity === "0", null, { timeout: 5000 })
    .catch(() => problems.push("the component list doesn't wait to rise"));
  check(await loaded(), "the check can't recognize GSAP");
  await row.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.querySelectorAll("#blocks + dl > div")].every((part) => !part.style.opacity && !part.style.transform), null, { timeout: 5000 })
    .catch(() => problems.push("the component list doesn't finish rising"));

  const frame = page.locator('iframe[title^="A list of moons"]');
  await frame.scrollIntoViewIfNeeded();
  const app = page.frameLocator('iframe[title^="A list of moons"]');
  await app.getByRole("button", { name: "Size" }).click();
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${shots}/site-moons-moving.png` });
  await page.waitForTimeout(1300);
  const rows = await app.getByRole("list", { name: "Moons" }).getByRole("listitem").evaluateAll((all) => all.map((item) => [item.textContent, item.style.transform, item.getBoundingClientRect().top]));
  check(rows[0][0].includes("Ganymede") && rows[0][0].includes("5,268") && rows.every(([, moved], index) => !moved && (!index || rows[index][2] > rows[index - 1][2])), `the moons don't sort by size: ${JSON.stringify(rows)}`);
  check((await app.getByRole("heading", { level: 1 }).evaluate((node) => node.childElementCount)) === 0, "the revealed headline stays split");
  await page.screenshot({ path: `${shots}/site-moons.png` });
  await context.close();
}

/** The opening plays once a visit, is short, and leaves people who want less motion alone. */
async function opening() {
  const watch = () => {
    window.played = [];
    addEventListener("animationstart", ({ animationName, target }) => animationName.startsWith("site-") && (target.matches("html, body") || target.closest(".site-line, .site-sky"))
      && window.played.push(Math.max(...target.getAnimations().filter((move) => move.animationName).map((move) => move.effect.getComputedTiming().endTime))));
  };
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion });
    const page = await context.newPage();
    await page.addInitScript(watch);
    const played = async () => {
      await page.goto(url, { waitUntil: "load" });
      await page.waitForTimeout(1800);
      return page.evaluate(() => window.played);
    };
    const first = await played();
    if (reducedMotion === "reduce") check(first.length === 0, "the opening plays for people who want less motion");
    else {
      check(first.length >= 9 && Math.max(...first) <= 1600, `the opening is missing or too long: ${first}`);
      check((await played()).length === 0, "the opening plays again in the same visit");
    }
    check(await page.evaluate(() => getComputedStyle(document.body).clipPath === "none" && ["::before", "::after"].every((part) => { const { content, visibility } = getComputedStyle(document.documentElement, part); return content === "none" || visibility === "hidden"; })), "the opening leaves something behind");
    check((await page.getByRole("heading", { level: 1 }).textContent()) === "Components you get to keep", "the headline lost its words");
    await context.close();
  }
  // Anything a visitor does ends it.
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "commit" });
  await page.waitForFunction(() => document.documentElement.classList.contains("site-opening"));
  await page.keyboard.press("Shift");
  check(await page.evaluate(() => !document.documentElement.classList.contains("site-opening") && getComputedStyle(document.body).clipPath === "none"), "a key doesn't end the opening");
  await context.close();
}

/** The circle runs only when the mode really changes, and quick presses end in the right mode. */
async function changingMode() {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const { context, page } = await open("/docs", { reducedMotion });
    const toggle = page.getByRole("switch", { name: "Dark mode" });
    const dark = () => page.evaluate(() => document.documentElement.classList.contains("dark"));
    const circle = () => page.waitForFunction(() => document.getAnimations().some((move) => move.animationName === "site-mode"), null, { timeout: 1500 }).then(() => true, () => false);
    await page.getByRole("button", { name: "Match system" }).click();
    check(!(await circle()), "the circle runs when the mode stays the same");
    await toggle.click();
    check((await circle()) === (reducedMotion !== "reduce"), `the circle is wrong with motion set to ${reducedMotion}`);
    await page.waitForTimeout(800);
    check((await dark()) && (await toggle.getAttribute("aria-checked")) === "true", "the toggle doesn't turn the page dark");
    await toggle.evaluate((button) => { for (let i = 0; i < 3; i++) button.click(); });
    await page.waitForTimeout(1000);
    check((await dark()) === ((await toggle.getAttribute("aria-checked")) === "true"), "quick presses leave the toggle and the page apart");
    await toggle.click();
    await toggle.click();
    await page.waitForTimeout(1000);
    check((await dark()) === ((await toggle.getAttribute("aria-checked")) === "true"), "a press during the circle is lost");
    await context.close();
  }
}

async function lessMotion() {
  const { context, page } = await open("/", { reducedMotion: "reduce" });
  await page.locator("#blocks + dl > div").last().scrollIntoViewIfNeeded();
  await page.locator('iframe[title^="A list of moons"]').scrollIntoViewIfNeeded();
  const app = page.frameLocator('iframe[title^="A list of moons"]');
  const ring = app.locator("[data-ring]");
  await ring.waitFor();
  await page.waitForTimeout(500);
  check((await ring.evaluate((node) => getComputedStyle(node).transform)) === "none", "the moons go around for people who want less motion");
  check(await page.evaluate(() => [...document.querySelectorAll("#blocks + dl > div")].every((part) => !part.style.opacity)), "the component list hides for people who want less motion");
  check(!(await app.getByRole("button", { name: "Pause" }).isVisible()), "a pause button shows with nothing to pause");
  await context.close();
}

/** Every page has words and a picture of its own for link previews. */
async function previews() {
  const { context, page } = await open("/", { samples: false });
  const seen = new Set();
  for (const path of ["/", "/components", "/docs", "/contact", "/components/quote", "/components/date-range-picker"]) {
    await page.goto(url + path);
    const said = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]')].map((tag) => [tag.getAttribute("property") ?? tag.name, tag.content])));
    const image = new URL(said["og:image"]);
    const response = await fetch(url + image.pathname + image.search);
    check(response.ok && response.headers.get("content-type") === "image/png", `${path}: its preview picture doesn't load`);
    check(said["og:title"] && said["og:description"] && new URL(said["og:url"]).pathname === path && said["twitter:card"] === "summary_large_image", `${path}: its preview is missing something`);
    check(!seen.has(image.pathname), `${path}: shares its preview picture`);
    seen.add(image.pathname);
  }
  await context.close();
}

async function addresses() {
  const status = async (path) => { const r = await fetch(url + path, { redirect: "manual" }); return `${r.status} ${r.headers.get("location") ?? ""}`.trim(); };
  for (const [path, expected] of [
    ["/no-such-page", "404"], ["/components/nope", "404"], ["/a/b/c", "404"], ["/sample/nope", "404"], ["/ai/nope.md", "404"],
    ["/componentsPage", "308 /components"], ["/componentsPage/Navbar", "308 /components"], ["/documentation", "308 /docs"],
    ["/llms.txt", "200"], ["/ai/button.md", "200"], ["/r/button.json", "200"], ["/r/skill.json", "200"], ["/r/theme.json", "200"], ["/r/nope.json", "404"], ["/sitemap.xml", "200"], ["/robots.txt", "200"],
  ]) {
    const actual = await status(path);
    check(actual === expected, `${path} answers ${actual}, not ${expected}`);
  }
  const { context, page } = await open("/no-such-page", { expectError: true });
  check(await page.getByRole("heading", { name: "This page doesn’t exist" }).isVisible() && await page.getByRole("banner").isVisible(), "the 404 page isn't the site's own");
  // Every link on the main pages leads somewhere.
  const seen = new Set();
  for (const path of ["/", "/components", "/docs", "/contact", "/components/select"]) {
    await page.goto(url + path);
    for (const href of await page.locator("a[href]").evaluateAll((links) => links.map((link) => link.href))) seen.add(href);
  }
  await Promise.all([...seen].filter((href) => href.startsWith(url)).map(async (href) => {
    const response = await fetch(href);
    const { hash } = new URL(href);
    check(response.ok && (!hash || (await response.text()).includes(`id="${hash.slice(1)}"`)), `a link leads nowhere: ${href}`);
  }));
  await context.close();
}

async function contact() {
  const { context, page } = await open("/contact", { expectError: true });
  let answer = { status: 502, json: { error: "Your message couldn't be sent. Try again in a minute." } };
  const sent = [];
  await page.route("**/api/contact", (route) => { sent.push(route.request().postDataJSON()); return route.fulfill(answer); });
  const send = page.getByRole("button", { name: "Send message" });
  await send.click();
  check(sent.length === 0 && await page.getByText("Enter your name.").isVisible(), "an empty message is sent");
  check(await page.getByLabel("Name").evaluate((field) => field === document.activeElement), "the first wrong field isn't focused");
  await page.screenshot({ path: `${shots}/site-contact-errors.png` });
  await page.getByLabel("Name").fill("Asha");
  await page.getByLabel("Email").fill("asha@example.com");
  await page.getByLabel("Message").fill("Hello");
  await send.click();
  check(await page.getByText("Your message couldn't be sent.").waitFor().then(() => true, () => false), "a failed message isn't reported");
  check((await page.getByLabel("Message").inputValue()) === "Hello", "a failed message loses its text");
  answer = { status: 200, json: {} };
  await send.click();
  check(await page.getByText("Message sent").waitFor().then(() => true, () => false), "a sent message isn't confirmed");
  check(sent.at(-1)?.text === "Hello", "the wrong message is sent");
  await context.close();
}

async function withoutScripts() {
  const { context, page } = await open("/components/button", { javaScriptEnabled: false, scheme: "light" });
  check(await page.getByRole("heading", { name: "Props" }).isVisible() && await page.frameLocator("iframe").getByRole("button", { name: "Save changes" }).isVisible() && await page.getByRole("link", { name: "Open the sample" }).isVisible(), "without scripts the page can't be used");
  await context.close();
}

const settle = (name, work) => work.catch((error) => problems.push(`${name}: ${error.message.split("\n").slice(0, 3).join(" ")}`));
const main = ["/", "/components", "/components/select", "/docs", "/contact"];

try {
  for (let i = 0; i < 60; i++) {
    if (await fetch(url).then((response) => response.ok, () => false)) break;
    if (server.exitCode !== null) throw new Error("The server stopped. Is the port in use, or the build missing?");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  browser = await chromium.launch({ executablePath: browserPath });
  const roomy = availableParallelism() >= 12;
  const lanes = roomy ? 5 : 2;
  // A few at a time, so the pages don't fight over the processor and time out.
  const looks = main.flatMap((path) => [360, 768, 1440].flatMap((width) => ["light", "dark"].map((mode) => [path, width, mode])));
  await Promise.all(Array.from({ length: roomy ? 9 : 5 }, async () => {
    for (let next; (next = looks.shift());) await settle(next.join(" "), look(...next));
  }));
  await Promise.all([
    ...Array.from({ length: lanes }, (_, lane) => settle("samples", samples(components.filter((_, index) => index % lanes === lane)))),
    settle("component page", componentPage()),
    settle("search", searching()),
    settle("scene", scene()),
    settle("motion", motion()),
    settle("less motion", lessMotion()),
    settle("opening", opening()),
    settle("changing mode", changingMode()),
    settle("addresses", addresses()),
    settle("previews", previews()),
    settle("contact", contact()),
    settle("no scripts", withoutScripts()),
    ...[...main, "/components/data-table"].map((path) => settle(`weight ${path}`, weigh(path))),
  ]);
} catch (error) {
  problems.push(error.message);
} finally {
  await browser?.close();
  server.kill();
}
console.log(report.sort().join("\n"));
console.log(problems.length ? problems.join("\n") : "All checks passed.");
process.exit(problems.length ? 1 : 0);
