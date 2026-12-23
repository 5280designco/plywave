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
