import fs from "node:fs";
import path from "node:path";

const [action, ...names] = process.argv.slice(2);
if (action !== "add" || !names.length || !fs.existsSync("package.json")) {
  console.error("From your React project, run node ./plywave-kit/plywave.mjs add button");
  process.exit(1);
}
const root = fs.existsSync("src") ? "src/components" : "components";
const packages = new Set(), seen = new Set(), files = new Map();
function collect(name) {
  if (!/^[a-z0-9-]+$/.test(name)) throw Error("Invalid component name");
  if (seen.has(name)) return;
  seen.add(name);
  const url = new URL("./public/r/" + name + ".json", import.meta.url);
  if (!fs.existsSync(url)) throw Error("Unknown component: " + name);
  const item = JSON.parse(fs.readFileSync(url, "utf8"));
  for (const ref of item.registryDependencies ?? []) collect(path.basename(ref, ".json"));
  for (const dep of item.dependencies ?? []) {
    if (!/^(?:@[a-z0-9-]+\/)?[a-z0-9][a-z0-9._-]*$/.test(dep)) throw Error("Invalid dependency");
    packages.add(dep);
  }
  for (const {target, content} of item.files) {
    if (!/^@components\/plywave\/[a-zA-Z0-9_./-]+$/.test(target) || target.includes(".."))
      throw Error("Invalid component path");
    const file = target.replace("@components", root);
    if (files.has(file) && files.get(file) !== content) throw Error("Conflicting files: " + file);
    files.set(file, content);
  }
}
collect("plywave-foundation");
names.forEach(collect);
files.set(root + "/plywave/LICENSE", fs.readFileSync(new URL("./LICENSE", import.meta.url), "utf8"));
for (const [file, content] of files) {
  if (fs.existsSync(file) && fs.readFileSync(file, "utf8") !== content)
    throw Error("Local changes detected. Back up or move " + file + " before installing.");
}
for (const [file, content] of files) {
  if (fs.existsSync(file)) continue;
  fs.mkdirSync(path.dirname(file), {recursive:true});
  fs.writeFileSync(file, content, {flag:"wx"});
}
console.log("Plywave files ready in " + root + "/plywave");
if (packages.size) console.log("Install required packages: npm install " + [...packages].join(" "));
