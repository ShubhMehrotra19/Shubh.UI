/**
 * Reads the component files and writes registry.json: names, guidance, props and
 * code, all from the source. Run it after changing anything in registry/.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
const groups = ["Actions", "Forms", "Overlays", "Navigation", "Display", "Motion"];

/** Base UI options that are rarely needed, or that Crescent sets itself. */
const hidden = new Set(["render", "style", "className", "nativeButton", "actionsRef", "handle", "key", "ref", "children",
  "inputRef", "triggerId", "defaultTriggerId", "payload", "finalFocus", "initialFocus", "parent", "uncheckedValue", "form", "id",
  "onOpenChangeComplete", "onItemHighlighted", "highlightItemOnHover", "loopFocus", "snapPoints", "snapPoint", "defaultSnapPoint", "onSnapPointChange", "orientation", "closeParentOnEsc", "snapPointsSequential"]);

/** Where a file ends up in the user's project. */
const placed = (path) => path.replace("registry/ui/", "components/crescent/").replace("registry/lib/", "components/crescent/lib/");
const rewrite = (code) => code.replaceAll("@/registry/ui/", "@/components/crescent/").replaceAll("@/registry/lib/", "@/components/crescent/lib/");

function importsOf(path) {
  return [...read(path).matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
}

function fileFor(request) {
  const base = request.replace("@/", "");
  return ts.sys.fileExists(join(root, `${base}.tsx`)) ? `${base}.tsx` : `${base}.ts`;
}

/** A component's own file first, then every file it needs. */
function collect(path, seen = []) {
  if (seen.includes(path)) return seen;
  seen.push(path);
  importsOf(path).filter((request) => request.startsWith("@/registry/")).forEach((request) => collect(fileFor(request), seen));
  return seen;
}

const packagesOf = (files) =>
  [...new Set(files.flatMap(importsOf).filter((request) => !request.startsWith("@/") && !/^(react|react-dom)(\/|$)/.test(request))
    .map((request) => request.split("/").slice(0, request.startsWith("@") ? 2 : 1).join("/")))].sort();

function readMeta(name) {
  const { outputText } = ts.transpileModule(read(`registry/meta/${name}.ts`), { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const box = { exports: {} };
  new Function("exports", outputText)(box.exports);
  return box.exports.default;
}

const firstParagraph = (text) => text.split(/\n\s*(?:\n|- )/)[0].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\s*\n\s*/g, " ").trim();

function partsOf(program, checker, name) {
  const file = program.getSourceFile(join(root, `registry/ui/${name}.tsx`).replaceAll("\\", "/"));
  const parts = [];
  for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(file))) {
    if (!/^[A-Z]/.test(symbol.name) || !(symbol.flags & ts.SymbolFlags.Value)) continue;
    const at = symbol.valueDeclaration;
    const signatures = checker.getTypeOfSymbolAtLocation(symbol, at).getCallSignatures();
    const parameter = signatures[0]?.getParameters()[0];
    if (!signatures.length) continue;

    const fallbacks = {};
    if (ts.isFunctionDeclaration(at) && at.parameters[0] && ts.isObjectBindingPattern(at.parameters[0].name)) {
      for (const item of at.parameters[0].name.elements) {
        if (item.initializer) fallbacks[(item.propertyName ?? item.name).getText().replace(/^"|"$/g, "")] = item.initializer.getText();
      }
    }

    const props = [];
    let native = false;
    const type = parameter && checker.getTypeOfSymbolAtLocation(parameter, at);
    for (const prop of type ? checker.getPropertiesOfType(type) : []) {
      const homes = (prop.getDeclarations() ?? []).map((declaration) => declaration.getSourceFile().fileName);
      const own = homes.some((home) => home.includes("/registry/"));
      if (!own && homes.some((home) => home.includes("/@types/react/")) && prop.name === "onClick") native = true;
      if (!own && (hidden.has(prop.name) || !homes.some((home) => home.includes("/@base-ui/")))) continue;
      if (own && ["className", "children"].includes(prop.name)) continue;
      const text = checker.typeToString(checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, at)), undefined,
        ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);
      const nullable = /\bnull\b/.test(checker.typeToString(checker.getTypeOfSymbolAtLocation(prop, at)).replace(/\([^)]*\) => .*/, ""));
      const given = prop.getJsDocTags(checker).find((tag) => tag.name === "default");
      props.push({
        name: prop.name,
        type: choices(prop, file) ?? tidy(text) + (nullable && !/=>/.test(text) && !/\bnull\b/.test(text) ? " | null" : ""),
        required: !(prop.flags & ts.SymbolFlags.Optional),
        fallback: fallbacks[prop.name] ?? (given ? ts.displayPartsToString(given.text) : null),
        about: firstParagraph(ts.displayPartsToString(prop.getDocumentationComment(checker))),
        own,
      });
    }
    if (symbol.name.endsWith("Link") && !props.some((prop) => prop.name === "render")) {
      props.push({ name: "render", type: "ReactElement", required: false, fallback: null, about: "Your router's link, such as `<Link href=\"/\" />`.", own: true });
    }
    props.sort((a, b) => Number(b.required) - Number(a.required) || Number(b.own) - Number(a.own));
    parts.push({
      name: symbol.name,
      about: firstParagraph(ts.displayPartsToString(symbol.getDocumentationComment(checker))),
      props: props.map(({ own: _, ...prop }) => prop),
      native,
    });
  }
  return parts;
}

/** A list of choices in the order it was written, which the type checker doesn't keep. */
function choices(prop, file) {
  const written = prop.getDeclarations()?.[0].type?.getText();
  if (!written) return null;
  if (written === "ReactNode") return written;
  if (/^("[^"]*"[\s|]*)+$/.test(written)) return written;
  const list = /^keyof typeof (\w+)$/.exec(written)?.[1];
  const home = list && file.statements.filter(ts.isVariableStatement).flatMap((statement) => [...statement.declarationList.declarations])
    .find((declaration) => declaration.name.getText() === list);
  return home ? home.initializer.properties.map((property) => `"${property.name.getText()}"`).join(" | ") : null;
}

const tidy = (text) => text
  .replace(/, eventDetails: .*(?=\) => void$)/, "")
  .replace(/HTMLElement \| ShadowRoot \| RefObject<.*$/, "HTMLElement | RefObject<HTMLElement>")
  .replace(/BaseUIEvent<(\w+)<.*?>>/g, "$1")
  .replace(/\bReact\./g, "")
  .replace(/ReactElement<(?:=>|[^<>]|<(?:=>|[^<>]|<(?:=>|[^<>]|<[^<>]*>)*>)*>)*>/g, "ReactElement");

/** Exported functions that aren't components, such as `toast()`. */
function functionsOf(program, checker, name) {
  const file = program.getSourceFile(join(root, `registry/ui/${name}.tsx`).replaceAll("\\", "/"));
  return file.statements
    .filter((node) => ts.isFunctionDeclaration(node) && /^[a-z]/.test(node.name?.text ?? "") && node.modifiers?.some((word) => word.kind === ts.SyntaxKind.ExportKeyword))
    .map((node) => ({
      name: node.name.text,
      signature: `${node.name.text}(${node.parameters.map((parameter) => parameter.getText()).join(", ")})`,
      about: firstParagraph(ts.displayPartsToString(checker.getSymbolAtLocation(node.name).getDocumentationComment(checker))),
    }));
}

/** What the type names in props stand for, such as `Option`. */
function typesOf(program, paths, text) {
  const all = new Map();
  for (const path of paths) {
    for (const node of program.getSourceFile(join(root, path).replaceAll("\\", "/"))?.statements ?? []) {
      const plain = ts.isTypeAliasDeclaration(node) && (ts.isTypeLiteralNode(node.type) || (ts.isUnionTypeNode(node.type) && node.type.types.every(ts.isLiteralTypeNode)));
      if (plain) all.set(node.name.text, node);
    }
  }
  const found = new Map();
  (function look(words) {
    for (const [name, node] of all) {
      if (found.has(name) || !new RegExp(`\\b${name}\\b`).test(words)) continue;
      const code = ts.createPrinter({ removeComments: true }).printNode(ts.EmitHint.Unspecified, node.type, node.getSourceFile()).replace(/\s*\n\s*/g, " ").replace(/; }$/, " }");
      const generic = node.typeParameters?.map((parameter) => parameter.name.text).join(", ");
      found.set(name, { name: generic ? `${name}<${generic}>` : name, code });
      look(code);
    }
  })(text);
  return [...found.values()];
}

export function buildRegistry() {
  const names = readdirSync(join(root, "registry/ui")).map((file) => file.replace(".tsx", "")).sort();
  const { config } = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent({ ...config, files: [], include: [] }, ts.sys, root);
  const program = ts.createProgram(names.map((name) => join(root, `registry/ui/${name}.tsx`)), { ...options, incremental: false, plugins: [] });
  const checker = program.getTypeChecker();

  return names
    .map((name) => {
      const paths = collect(`registry/ui/${name}.tsx`);
      const parts = partsOf(program, checker, name);
      const functions = functionsOf(program, checker, name);
      const mine = paths.map((path) => (path.startsWith("registry/ui/") ? path.slice(12, -4) : ""));
      return {
        ...readMeta(name),
        packages: packagesOf(paths),
        needs: paths.slice(1).filter((path) => path.startsWith("registry/ui/")).map((path) => path.slice(12, -4)),
        /** Components its example uses that don't come with it. */
        alongside: importsOf(`registry/examples/${name}.tsx`).filter((request) => request.startsWith("@/registry/ui/")).map((request) => request.slice(14)).filter((other) => !mine.includes(other)),
        parts,
        functions,
        types: typesOf(program, paths, [...parts.flatMap((part) => part.props.map((prop) => prop.type)), ...functions.map((item) => item.signature)].join(" ")),
        files: paths.map((path) => ({ path: placed(path), code: rewrite(read(path)) })),
        example: rewrite(read(`registry/examples/${name}.tsx`)),
      };
    })
    .sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || a.title.localeCompare(b.title));
}

export const asText = (components) => JSON.stringify({ theme: read("registry/theme/crescent.css"), components }, null, 1) + "\n";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const components = buildRegistry();
  writeFileSync(join(root, "registry.json"), asText(components));
  console.log(`registry.json: ${components.length} components`);
}
