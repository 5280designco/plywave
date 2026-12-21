import { rawStyles } from "./scripts/style-import.mjs";
import fs from "node:fs";
import { build } from "esbuild";
fs.mkdirSync("dist", { recursive: true });
fs.cpSync("public", "dist", { recursive: true });
for (const file of ["index.html", "style.css"])
  fs.copyFileSync("web/" + file, "dist/" + file);
fs.copyFileSync(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  "dist/inter.woff2",
);
fs.copyFileSync(
  "node_modules/@fontsource-variable/inter/LICENSE",
  "dist/inter-license.txt",
);
fs.copyFileSync("LICENSE", "dist/license.txt");

fs.copyFileSync("registry/looks.css", "dist/plywave-styles.css");
await import("./scripts/audio.mjs");
await build({
  plugins: [rawStyles],
  entryPoints: ["web/app.jsx"],
  bundle: true,
  jsx: "automatic",
  minify: true,
  outfile: "dist/app.js",
  define: { "process.env.NODE_ENV": '"production"' },
});
import "./scripts/build-starters.mjs";
import { routes, aliases } from "./web/routes.js";
import catalog from "./web/catalog.json" with { type: "json" };
import coverage from "./web/coverage.json" with { type: "json" };
import { execFileSync } from "node:child_process";
import path from "node:path";
fs.copyFileSync("web/mark.svg", "dist/mark.svg");
const html = fs.readFileSync("web/index.html", "utf8");
const emit = (route, title) => {
  const file = path.join("dist", route, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    html.replace(
      /<title>.*?<\/title>/,
      "<title>" + title.replaceAll("&", "&amp;") + " · Plywave</title>",
    ),
  );
};
for (const [url, title] of Object.entries(routes)) emit(url, title);
for (const [url, to] of Object.entries(aliases)) emit(url, routes[to]);
for (const i of catalog) {
  const doc =
    "# " +
    i.title +
    "\n\n" +
    i.desc +
    "\n\n" +
    (i.concept
      ? "Design brief only."
      : "Registry file: /r/" +
        (i.name === "login" ? "sign-in" : i.name) +
        ".json");
  const d = "dist" + i.path + "/markdown";
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(
    d + "/index.html",
    '<!doctype html><meta name="viewport" content="width=device-width"><pre style="white-space:pre-wrap">' +
      doc.replaceAll("<", "&lt;") +
      "</pre>",
  );
}
fs.writeFileSync(
  "dist/llms.txt",
  "# Plywave\n\nUse the local registry. Items marked brief have no code.\n\n" +
    catalog
      .map(
        (i) =>
          "- [" +
          i.title +
          "](" +
          i.path +
          ") " +
          (i.concept ? "[brief] " : "") +
          i.desc,
      )
      .join("\n"),
);
fs.copyFileSync("dist/llms.txt", "llms.txt");
fs.writeFileSync("dist/r/catalog.json", JSON.stringify(catalog));
fs.copyFileSync("registry.json", "dist/r/registry.json");
for (const u of coverage)
  if (
    !fs.existsSync(
      u === "/llms.txt" ? "dist/llms.txt" : path.join("dist", u, "index.html"),
    )
  )
    throw Error("Missing " + u);
for (const i of catalog)
  if (
    !i.concept &&
    !fs.existsSync(
      "dist/r/" + (i.name === "login" ? "sign-in" : i.name) + ".json",
    )
  )
    throw Error(i.name);
fs.rmSync("dist/plywave-kit.zip", { force: true });
execFileSync("zip", [
  "-qr",
  "dist/plywave-kit.zip",
  "registry",
  "public/r",
  "lib",
  "types",
  "registry.json",
  "plywave.mjs",
  "starters",
  "scripts/serve-registry.mjs",
  "scripts/check-registry.mjs",
  "scripts/registry-install.mjs",
  "web/catalog.json",
  "package.json",
  "package-lock.json",
  "LICENSE",
  "README.md",
  "llms.txt",
  "tsconfig.json",
]);
console.log(
  Object.keys(routes).length,
  "pages;",
  coverage.length,
  "upstream routes covered",
);
fs.mkdirSync("dist/media/people", { recursive: true });
for (const [idx, match] of [
  ...fs
    .readFileSync("lib/media.ts", "utf8")
    .matchAll(/people\/([a-z-]+)\.svg/g),
].entries()) {
  const id = match[1],
    letters = id
      .split("-")
      .map((t) => t[0].toUpperCase())
      .join("");
  fs.writeFileSync(
    "dist/media/people/" + id + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="hsl(' +
      idx * 46 +
      ' 45% 32%)"/><text x="40" y="50" text-anchor="middle" font-size="26" font-family="Arial" fill="white">' +
      letters +
      "</text></svg>",
  );
}
