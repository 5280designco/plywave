import {comparisonMeta} from "./web/comparisons.js";
import {randomBytes} from "node:crypto";
import {packageAgent} from "./scripts/agent-kit.mjs";
import { rawStyles } from "./scripts/style-import.mjs";
import fs from "node:fs";
import { build } from "esbuild";
fs.rmSync("dist",{recursive:true,force:true});
fs.mkdirSync("dist", { recursive: true });
for (const name of ["media","block-logos"]) fs.cpSync("public/"+name,"dist/"+name,{recursive:true});
fs.mkdirSync("dist/r");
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


await import("./scripts/audio.mjs");
// Compile only the live preview. Keep the installable sources out of dist.
fs.rmSync("paid",{recursive:true,force:true});
fs.mkdirSync("paid/public/r",{recursive:true});
// Fresh deployment-scoped key. Never include it in dist or either downloadable archive.
fs.writeFileSync("paid/agent.key",randomBytes(32),{mode:0o600});
const bundle=process.env.PLYWAVE_PRO?JSON.parse(brotliDecompressSync(Buffer.from(process.env.PLYWAVE_PRO,"base64"))):null;
const previews=[];
for(const item of catalog.filter(i=>i.premium)){
  const name=item.name;
  if(!bundle)continue;
  const src=bundle.source[name];
  if(!src)throw Error("Missing Pro entry "+name);
  const file=name+".jsx",target="@components/plywave/"+name+"/"+file;
  const content=src.replace("/* insert style */",()=>bundle.css);
  fs.writeFileSync("paid/public/r/"+name+".json",JSON.stringify({name,title:item.title,type:item.section==="Blocks"?"registry:block":"registry:ui",files:[{path:file,target,content,type:"registry:component"}]}));
  const preview=src.slice(src.indexOf("export default function")).replace("export default function","function").replace("<style>{style}</style>","");
  previews.push(JSON.stringify(name)+":"+preview);
}
fs.writeFileSync("paid/previews.jsx",'import React,{useState,useRef,useEffect} from "react";\n'+(bundle?.css||'const style=""')+'\nexport {style};export default {'+previews.join(",\n")+'}');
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
import catalog from "./web/inventory.js";
import coverage from "./web/coverage.json" with { type: "json" };
import { execFileSync } from "node:child_process";
import path from "node:path";
fs.copyFileSync("web/mark.svg", "dist/mark.svg");
const html = fs.readFileSync("web/index.html", "utf8");
import {guides,metadata} from "./web/guides.js";
const escape=value=>value.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const emit = (route, title) => {
  const file = path.join("dist", route, "index.html");
  const meta=metadata(aliases[route]||route,title);
  const tags=[
    ...(route.startsWith("/account")?['<meta data-language name="robots" content="noindex,follow">']:[]),
    '<title>'+escape(meta.title)+'</title>',
    '<meta name="description" content="'+escape(meta.description)+'">',
    '<link rel="canonical" href="'+escape(meta.url)+'">',
    ...Object.entries(meta).map(([key,value])=>'<meta property="og:'+key+'" content="'+escape(value)+'">')
  ];
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file,html.replace("<!-- page metadata -->",()=>tags.join("\n    ")));
};
const urls=Object.keys(routes).filter(url=>!url.startsWith("/account")&&!aliases[url]);
fs.writeFileSync("dist/sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  urls.map(url=>"<url><loc>https://plywave.dev"+escape(url)+"</loc></url>").join("\n")+"\n</urlset>");
fs.writeFileSync("dist/robots.txt","User-agent: *\nAllow: /\nSitemap: https://plywave.dev/sitemap.xml\n");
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
      : "Source and installation: " + i.path + " · " +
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
  "# Plywave\n\nConnect your local kit at https://plywave.dev/docs/ai. Search with search_components, then read get_component before editing. Only install items in your kit.\n\n" +
    Object.entries({...guides,...comparisonMeta}).map(([url,g])=>"- ["+g.title+"](https://plywave.dev"+url+") "+g.description).join("\n")+"\n\n"+
    catalog
      .map(
        (i) =>
          "- [" +
          i.title +
          "](" +
          i.path +
          ") " +
          (i.concept ? "[brief] " : i.pro ? "[Pro] " : "[Free] ") +
          i.desc,
      )
      .join("\n"),
);
fs.copyFileSync("dist/llms.txt", "llms.txt");
fs.writeFileSync("dist/r/catalog.json", JSON.stringify(catalog));

for (const u of coverage)
  if (
    !fs.existsSync(
      u === "/llms.txt" ? "dist/llms.txt" : path.join("dist", u, "index.html"),
    )
  )
    throw Error("Missing " + u);
for (const i of catalog)
  if (
    !i.concept && !i.premium &&
    !fs.existsSync(
      "public/r/" + (i.name === "login" ? "sign-in" : i.name) + ".json",
    )
  )
    throw Error(i.name);
import {freeItems,freeLooks} from "./web/access.js";
import {products} from "./web/products.js";
const read=name=>fs.readFileSync(name,"utf8");
const write=(name,value)=>fs.writeFileSync(name,value);
fs.mkdirSync("paid/templates",{recursive:true});
import {gunzipSync,brotliDecompressSync} from "node:zlib";
if(process.env.PLYWAVE_TEMPLATES && bundle){
const templates=JSON.parse(gunzipSync(Buffer.from(process.env.PLYWAVE_TEMPLATES,"base64")));
for(const {slug} of products){
  if(!templates[slug])throw Error("Missing template: "+slug);
  write("paid/templates/"+slug+".tsx",templates[slug]);
}
write("paid/templates/README.md","Import any template TSX file into a React app with TypeScript and CSS support. Keep starters and registry alongside templates. Set the style prop to a preset ID. Each view uses local demo data.");
packageAgent("paid",true);
execFileSync("zip",["-qr","kit.zip","templates","public/r","agent-index.json","plywave-mcp.mjs","mcp-tools.mjs","web/lexicon.mjs","web/translations.json","web/extended.json","edit-plan.mjs","MCP.md"],{cwd:"paid"});
execFileSync("zip", [
  "-qr",
  "paid/kit.zip",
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
}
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

// Only allowlisted items and shared rules enter the free distribution.
const css=read("registry/looks.css");
const freeCss=css.match(/^[^\s}][^{}]*\{(?:[^{}]|\{[^{}]*\})*\}/gm)
  .filter(rule=>[...rule.matchAll(/\[data-ply="([^"]+)"\]/g)].every(m=>freeLooks.includes(m[1])))
  .join("\n");
const names=[...new Set(Array.from(freeCss.matchAll(/\[data-ply="([^"]+)"\]/g),m=>m[1]))];
if(names.sort().join()!==[...freeLooks].sort().join()||!freeCss.includes("[data-ply].pw-stage"))throw Error("Invalid starter styles");
write("dist/free-styles.css",freeCss);
// The shadcn CLI follows registryDependencies as URLs, so hosted items must point at the public site.
const localOrigin="http://127.0.0.1:4512", siteOrigin="https://plywave.dev";
const published=[];
const temp=fs.mkdtempSync("starter-");
try{
  fs.mkdirSync(temp+"/public/r",{recursive:true});
  for(const name of ["plywave-foundation","plywave-motion-tokens",...freeItems]){
    const file="/r/"+name+".json";
    const item=JSON.parse(read("public"+file));
    if(name==="plywave-foundation")item.files.find(f=>f.path==="registry/looks.css").content=freeCss;
    // Every item depends on the motion tokens, so CLI installs always receive the MIT notice. The zip installer copies its own.
    const extra=name==="plywave-motion-tokens"?[{path:"LICENSE",type:"registry:file",target:"@components/plywave/LICENSE",content:read("LICENSE")}]:[];
    const hosted=JSON.stringify({...item,files:[...item.files,...extra]}).replaceAll(localOrigin,siteOrigin);
    if(hosted.includes("127.0.0.1"))throw Error("Local address in hosted registry item: "+name);
    write("dist"+file,hosted);
    published.push(JSON.parse(hosted));
    write(temp+"/public"+file,JSON.stringify(item));
  }
  for(const {registryDependencies=[]} of published)
    for(const url of registryDependencies)
      if(!published.some(i=>url===siteOrigin+"/r/"+i.name+".json"))throw Error("Unpublished registry dependency: "+url);
  write("dist/r/registry.json",JSON.stringify({
    $schema:"https://ui.shadcn.com/schema/registry.json",name:"plywave",homepage:siteOrigin,
    items:published.map(({$schema,...item})=>({...item,files:item.files.map(({content,...file})=>file)}))
  }));
  for(const file of ["plywave.mjs","LICENSE"])fs.copyFileSync(file,temp+"/"+file);
  packageAgent(temp,false);
  fs.copyFileSync(temp+"/agent-index.json","paid/free-index.json");
  write(temp+"/looks.css",freeCss);
  write(temp+"/README.md","Extract into plywave-kit in your React project. Run node ./plywave-kit/plywave.mjs add "+freeItems.join(" ")+". Install the dependencies printed by the command. Import foundation.css and looks.css. Set data-ply to original, swiss or terminal. For local MCP setup see MCP.md.");
  execFileSync("zip",["-qr",path.resolve("dist/plywave-free.zip"),"."],{cwd:temp});
}finally{fs.rmSync(temp,{recursive:true,force:true})}

// Separate entry point without marketing scripts or the public site router.
fs.mkdirSync("dist/admin",{recursive:true});
fs.writeFileSync("dist/admin/index.html",`<!doctype html><html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Plywave · Owner</title>
<link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css?v=20"></head>
<body><div id="root"></div><script src="/owner.js?v=1"></script></body></html>`);
await build({entryPoints:["web/admin.jsx"],bundle:true,jsx:"automatic",minify:true,outfile:"dist/owner.js",define:{"process.env.NODE_ENV":'"production"'}});
