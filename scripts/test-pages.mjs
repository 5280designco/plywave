import {localPages} from "./local-pages.mjs";
import { rawStyles } from "./style-import.mjs";
import { build } from "esbuild";
import fs from "node:fs";
import { routes, aliases } from "../web/routes.js";
import { renderToString } from "react-dom/server";
import React from "react";
const contents =
  fs.readFileSync("web/app.jsx", "utf8").split("createRoot(document")[0] +
  "\nexport { App, demos }";
await build({
  plugins:[rawStyles],
  bundle: true,
  platform: "node",
  external: ["react", "react-dom"],
  jsx: "automatic",
  stdin: { contents, resolveDir: process.cwd() + "/web", loader: "jsx" },
  outfile: ".render.cjs",
});
global.localStorage = {};
global.document = undefined;
global.location = { pathname: "/" };
const { App, demos } = await import("../.render.cjs");
let bad = 0;
for (const path of Object.keys(routes)) {
  global.location.pathname = path;
  try {
    const html = renderToString(React.createElement(App));
    if (process.argv.includes("--prerender")) {
      const file = "dist" + path.replace(/\/$/, "") + "/index.html";
      const template = fs.readFileSync(file, "utf8");
      fs.writeFileSync(
        file,
        template.replace(
          '<div id="root"></div>',
          () => '<div id="root">' + html + "</div>",
        ),
      );
    }
    if (html.includes("Page not found") || !html.includes("<main"))
      throw Error("missing page");
    for (const [, url] of html.matchAll(/href="(\/[^"]+)"/g))
      if (!routes[url] && !aliases[url] && !fs.existsSync("dist" + url.split("?")[0]))
        throw Error("Invalid destination " + url);
  } catch (e) {
    bad++;
    console.log(path, e.message);
  }
}
console.log(
  Object.keys(routes).length,
  "pages",
  Object.keys(demos).length,
  "demos",
  bad,
  "errors",
);
if(!bad&&process.argv.includes("--prerender"))localPages(url=>{global.location.pathname=url;return renderToString(React.createElement(App))});
for (const ext of ["cjs", "css"]) fs.rmSync(".render." + ext, { force: true });
process.exitCode = bad ? 1 : 0;
