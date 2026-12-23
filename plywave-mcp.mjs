import {tools,call,versions} from "./mcp-tools.mjs";
// Local, read-only MCP server. The downloaded archive is the access boundary.
import {readFileSync} from "node:fs";
import {createInterface} from "node:readline";
import {fileURLToPath} from "node:url";
if(process.argv[2]==="--config"){
  const path=fileURLToPath(import.meta.url);
  const server={command:"node",args:[path]};
  const client=process.argv[3];
  console.log(client==="codex"
    ? '[mcp_servers.plywave]\ncommand = "node"\nargs = ['+JSON.stringify(path)+']'
    : JSON.stringify(client==="vscode"?{servers:{plywave:{type:"stdio",...server}}}:{mcpServers:{plywave:server}},null,2));
  process.exit(0);
}
const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url),"utf8"));
const {items,styles}=read("./agent-index.json");
let initialized=false;
function respond(id,result,error){
  process.stdout.write(JSON.stringify({jsonrpc:"2.0",id,...(error?{error}:{result})})+"\n");
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  let msg;
  try{msg=JSON.parse(line)}catch{respond(null,null,{code:-32700,message:"Parse error"});continue}
  if(msg?.jsonrpc!=="2.0" || typeof msg.method!=="string"){
    respond(null,null,{code:-32600,message:"Invalid request"});continue;
  }
  const {id,method,params}=msg;
  if(id===undefined)continue;
  const fail=(code,message)=>respond(id,null,{code,message});
  if(method==="initialize"){
    if(typeof params?.protocolVersion!=="string"){fail(-32602,"Missing protocol version");continue}
    initialized=true;
    respond(id,{protocolVersion:versions.includes(params.protocolVersion)?params.protocolVersion:versions[0],
      capabilities:{tools:{listChanged:false}},serverInfo:{name:"plywave",version:"1.0.0"}});
  }else if(method==="ping")respond(id,{});
  else if(!initialized)fail(-32002,"Initialize first");
  else if(method==="tools/list")respond(id,{tools});
  else if(method==="tools/call"){
    if(!tools.some(t=>t.name===params?.name)){fail(-32602,"Unknown tool");continue}
    try{respond(id,{content:[{type:"text",text:JSON.stringify(call(params.name,params.arguments??{},{items,styles},read))}]})}
    catch(e){respond(id,{isError:true,content:[{type:"text",text:e.code || e instanceof SyntaxError?"Cannot read kit file. Extract the kit again.":e.message}]})}
  }else fail(-32601,"Unknown method");
}
