import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {guides} from "../web/guides.js";
const read=path=>readFileSync("dist"+path,"utf8");
const sitemap=read("/sitemap.xml");
assert(!sitemap.includes("https://plywave.dev/account"));
assert(read("/robots.txt").includes("Sitemap: https://plywave.dev/sitemap.xml"));
const descriptions=new Set();
for(const [path,g] of Object.entries(guides)){
  const html=read(path+"/index.html");
  const url="https://plywave.dev"+path;
  assert.equal(html.match(/<h1[ >]/g)?.length,1);
  assert(html.includes("<title>"+g.title+" · Plywave</title>"));
  assert(html.includes('name="description" content="'+g.description+'"'));
  assert(html.includes('rel="canonical" href="'+url+'"'));
  assert(html.includes('property="og:url" content="'+url+'"'));
  assert(html.includes("get_design_rules for "+g.style));
  assert(html.includes('data-ply="'+g.style+'"'));
  assert(html.includes(g.client==="Claude Code"?"<code>.mcp.json</code>":"<code>.cursor/mcp.json</code>"));
  assert(sitemap.includes("<loc>"+url+"</loc>"));
  assert(read("/llms.txt").includes(url));
  assert(read("/docs/ai/index.html").includes('href="'+path+'"'));
  assert(!descriptions.has(g.description));
  descriptions.add(g.description);
}
console.log(descriptions.size,"AI guides verified");

import {comparisonMeta,comparisons} from "../web/comparisons.js";
const hub=read("/compare/index.html");
assert(read("/pricing/index.html").includes('href="/compare"'));
for(const [path,meta] of Object.entries(comparisonMeta)){
  const html=read(path+"/index.html");
  const url="https://plywave.dev"+path;
  assert(html.includes("<title>"+meta.title+" · Plywave</title>"));
  assert(html.includes('name="description" content="'+meta.description+'"'));
  assert(html.includes('rel="canonical" href="'+url+'"'));
  assert(sitemap.includes("<loc>"+url+"</loc>"));
  assert(read("/llms.txt").includes(url));
  assert(html.includes("Years of access"));
  if(path==="/compare")continue;
  assert(hub.includes('href="'+path+'"'));
  const c=comparisons[path];
  assert(html.includes('data-ply="'+c.look+'"'));
  assert(html.includes('href="/components/'+c.demo+'"'));
  assert.equal(html.split('aria-label="Plywave preview style"')[1].split("</select>")[0].match(/<option /g)?.length,30);
  for(const source of Object.values(c.sources))assert(html.includes('href="'+source+'"'));
}
console.log(Object.keys(comparisons).length,"comparisons and hub verified");
