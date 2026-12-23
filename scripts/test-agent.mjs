import assert from "node:assert/strict";
import {execFileSync,spawn} from "node:child_process";
import {existsSync,mkdtempSync,rmSync,readFileSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createInterface} from "node:readline";
import catalog,{sourceId} from "../web/inventory.js";
import {freeItems,freeLooks} from "../web/access.js";
import {looks} from "../web/looks.js";

async function verify(archive,full){
  const root=mkdtempSync(join(tmpdir(),"plywave-test-"));
  let child;
  try{
    execFileSync("unzip",["-q",archive,"-d",root]);
    const configuration=client=>execFileSync(process.execPath,["plywave-mcp.mjs","--config",client],{cwd:root,encoding:"utf8"});
    assert.equal(JSON.parse(configuration("vscode")).servers.plywave.type,"stdio");
    assert.equal(JSON.parse(configuration("json")).mcpServers.plywave.args[0],join(root,"plywave-mcp.mjs"));
    assert(configuration("codex").includes("[mcp_servers.plywave]"));
    const expected=catalog.filter(i=>!i.concept && (full || freeItems.includes(i.name)));
    const names=[...new Set(expected.map(i=>sourceId(i.name)))];
    writeFileSync(join(root,"package.json"),"{}");
    execFileSync(process.execPath,["plywave.mjs","add",...names],{cwd:root});
    const index=JSON.parse(readFileSync(join(root,"agent-index.json")));
    assert.deepEqual(index.items.map(i=>i.id),expected.map(i=>sourceId(i.name)));
    assert.deepEqual(index.styles.map(s=>s[0]).sort(),full?looks.map(s=>s[0]).sort():[...freeLooks].sort());
    child=spawn(process.execPath,[join(root,"plywave-mcp.mjs")],{stdio:["pipe","pipe","inherit"]});
    const reader=createInterface({input:child.stdout})[Symbol.asyncIterator]();
    let n=0;
    async function send(method,params={}){
      const id=++n;
      child.stdin.write(JSON.stringify({id,method,params,jsonrpc:"2.0"})+"\n");
      const r=JSON.parse((await reader.next()).value);
      assert.equal(r.id,id);
      assert(!r.error);
      return r.result;
    }
    const call=(name,args={})=>send("tools/call",{name,arguments:args});
    const unpack=r=>JSON.parse(r.content[0].text);
    assert.ok((await send("initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"kit-test",version:"1"}})).capabilities.tools);
    child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
    assert.equal((await send("tools/list")).tools.length,6);
    assert.equal(unpack(await call("search_components")).total,expected.length);
    assert.equal(unpack(await call("list_styles")).length,index.styles.length);
    for(const [id] of index.styles)assert.equal(unpack(await call("get_design_rules",{id})).id,id);
    for(const i of expected){
      const item=unpack(await call("get_component",{name:i.name}));
      assert.equal(item.item.id,sourceId(i.name));
      assert(item.files.length);
      if(!item.files[0].content)assert(unpack(await call("get_component",{name:i.name,file:0})).files[0].content);
    }
    assert((await call("get_component",{name:"../package"})).isError);
    if(!full){
      assert((await call("get_design_rules",{id:"liquid"})).isError);
      for(const i of catalog.filter(i=>i.pro)){
        assert(!existsSync(join(root,"public/r/"+sourceId(i.name)+".json")));
        assert((await call("get_component",{name:i.name})).isError);
      }
    }
    console.log(archive,expected.length,"entries",names.length,"install targets",index.styles.length,"styles OK");
  }finally{
    child?.kill();
    rmSync(root,{recursive:true,force:true});
  }
}
await verify("dist/plywave-free.zip",false);
if(existsSync("paid/kit.zip"))await verify("paid/kit.zip",true);
