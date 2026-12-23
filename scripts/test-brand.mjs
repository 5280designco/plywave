import assert from "node:assert/strict";
import {ink,cleanBrand,brandTokens,brandCSS,brandBrief} from "../web/brand.js";
import {looks} from "../web/looks.js";
import {freeLooks} from "../web/access.js";
import {readFileSync} from "node:fs";
assert.equal(ink("#ffffff"),"#000000");
assert.equal(ink("#101010"),"#ffffff");
assert.equal(brandCSS(null),"");
assert.equal(brandCSS({look:"liquid",font:"__proto__",radius:99,accent:"url(x)",surface:"red;"}),"");
assert.equal(cleanBrand({look:"unknown"}),null);
const css=readFileSync("dist/free-styles.css","utf8");
for(const [look] of looks){
  const b=cleanBrand({look,accent:"#fe8953",surface:"#101010",radius:0,font:"Editorial",name:"My client"});
  assert.equal(brandTokens(b)["--pw-round"],"0px");
  assert.equal(brandTokens(b)["--pw-fg"],"#ffffff");
  assert(brandCSS(b).includes('[data-ply="'+look+'"]'));
  assert(!brandCSS(b).includes(b.name));
  assert(brandBrief(look,b).includes("#fe8953"));
  assert.equal(brandBrief("unknown",b),"");
  assert.equal(css.includes('[data-ply="'+look+'"]'),freeLooks.includes(look));
  assert.deepEqual(cleanBrand(JSON.parse(JSON.stringify(b))),b);
}
console.log("30 brand round trips, prompt and CSS scoping, free preset boundaries passed");
