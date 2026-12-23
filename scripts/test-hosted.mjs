import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {issueAgentToken} from "../server/agent-token.js";
import endpoint from "../api/mcp.js";

function request(method,params,id=1){
  return {id,jsonrpc:"2.0",method,params};
}
async function rpc(body,headers={},method="POST"){
  const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v},end(){}};
  await endpoint({body,headers:{"content-type":"application/json",accept:"application/json, text/event-stream",...headers},method},res);
  assert.match(res.headers["Cache-Control"],/no-store/);
  return res;
}
const call=(name,args,headers)=>rpc(request("tools/call",{name,arguments:args}),headers);
const parse=r=>JSON.parse(r.body.result.content[0].text);
const init=request("initialize",{protocolVersion:"2025-11-25"});
assert.equal((await rpc(init)).body.result.serverInfo.name,"plywave");
assert.equal((await rpc(init,{},"GET")).code,405);
assert.equal((await rpc(init,{origin:"https://example.org"})).code,403);
assert.equal((await rpc(init,{"mcp-protocol-version":"bad"})).code,400);
assert.equal((await rpc({jsonrpc:"2.0",method:"notifications/initialized"})).code,202);
assert.equal((await rpc(request("tools/list"))).body.result.tools.length,6);
assert.equal(parse(await call("search_components",{})).total,6);
const proposal={mode:"edit",changes:[{op:"add",type:"faq"}]};
assert.deepEqual(parse(await call("edit_page",proposal)),proposal);
assert((await call("edit_page",{mode:"edit",changes:[{op:"add",type:"script"}]})).body.result.isError);
assert.ok(parse(await call("compose_page",{id:"terminal",sections:["header","hero"]})).preview.startsWith("https://plywave.dev/playground#"));
assert.ok((await call("compose_page",{id:"liquid",sections:["hero"]})).body.result.isError);
assert.equal(parse(await call("list_styles",{})).length,3);
assert.ok(parse(await call("get_component",{name:"button"})).files[0].content);
assert.ok((await call("get_component",{name:"cart-fly"},{cookie:"__Host-ply=demo"})).body.result.isError);
assert.ok((await call("get_design_rules",{id:"liquid"})).body.result.isError);
assert.equal((await rpc(init,{authorization:"Bearer "+issueAgentToken(1_700_000_000).token})).code,401);
assert.equal((await rpc(init,{authorization:"Bearer wrong"})).code,401);
const token=issueAgentToken();
assert(token.expires<=Date.now()/1000+3600);
const headers={authorization:"Bearer "+token.token};
if(existsSync("paid/kit.zip")){
  assert.equal(parse(await call("search_components",{},headers)).total,429);
  assert.equal(parse(await call("list_styles",{},headers)).length,30);
  assert.ok(parse(await call("get_component",{name:"cart-fly"},headers)).files[0].content);
  assert.equal(parse(await call("get_component",{name:"login"},headers)).item.id,"sign-in");
}
for(const file of ["dist/plywave-free.zip","paid/kit.zip"].filter(existsSync)){
  assert(!execFileSync("unzip",["-Z1",file],{encoding:"utf8"}).includes("agent.key"));
}
assert(!existsSync("dist/agent.key"));
console.log("Hosted MCP tests passed",existsSync("paid/kit.zip")?"free + paid":"free");
