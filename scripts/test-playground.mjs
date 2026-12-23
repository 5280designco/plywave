import assert from "node:assert/strict";
import {call} from "../mcp-tools.mjs";
import {compose,examples,modules,parseLink} from "../web/compose.js";
import {looks as styles} from "../web/looks.js";
import catalog from "../web/inventory.js";
for(const [name] of Object.values(modules))assert(catalog.some(item=>item.name===name));
for(const [,prompt] of examples){
  const {selected,title}=compose(prompt);
  assert(selected.length);
  for(const [id] of styles){
    const {preview}=call("compose_page",{id,sections:selected,title},{styles});
    const link=parseLink(new URL(preview).hash);
    assert.equal(link.style,id);
    assert.equal(link.title,title);
    assert.deepEqual(link.selected,selected);
  }
}
assert.equal(compose("Dashboard in Liquid Glass").style,"liquid");
assert.equal(compose('Portfolio called "River Stone"').title,"River Stone");
assert(!compose("dashboard without a table").selected.includes("table"));
assert.deepEqual(compose("only pricing and FAQ").selected,["pricing","faq"]);
assert.equal(parseLink("#sections=__proto__&style=liquid"),null);
assert.equal(parseLink("#sections=hero,hero&style=liquid"),null);
for(const sections of [[],["table","table"],["fake"],["constructor"]]){
  assert.throws(()=>call("compose_page",{id:"terminal",sections},{styles}));
}
console.log("Playground examples and 180 agent links passed");
