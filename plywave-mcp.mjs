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
const string={type:"string"};
const tool=(name,description,properties={},required=[])=>({
  name,description,inputSchema:{type:"object",properties,required,additionalProperties:false},
  annotations:{readOnlyHint:true,openWorldHint:false}
});
const tools=[
  tool("search_components","Find components, blocks and screens in this kit. Use offset for more results.",{query:string,offset:{type:"integer",minimum:0}}),
  tool("get_component","Read a local item by exact name. Returns source, targets and dependencies. Supply file index for a single file.",{name:string,file:{type:"integer",minimum:0}},["name"]),
  tool("list_styles","List the style IDs and names included in this kit."),
  tool("get_design_rules","Get project instructions for a style ID.",{id:string},["id"])
];
function call(name,args){
  const schema=tools.find(t=>t.name===name).inputSchema;
  if(!args || typeof args!=="object" || Array.isArray(args) ||
    schema.required.some(k=>!Object.hasOwn(args,k)) ||
    Object.entries(args).some(([k,v])=>!Object.hasOwn(schema.properties,k) ||
      (schema.properties[k].type==="integer"? !Number.isSafeInteger(v)||v<0 : typeof v!=="string")))
    throw Error("Check the tool arguments.");
  if(name==="list_styles")return styles.map(([id,title])=>({id,title}));
  if(name==="get_design_rules"){
    const style=styles.find(([id])=>id===args.id);
    if(!style)throw Error("Style unavailable in this kit. Call list_styles.");
    const [id,title,description]=style;
    return {id,title,description,instructions:`Import foundation.css and looks.css once. Wrap the interface in <div className="pw-stage" data-ply="${id}">. Reuse existing tokens, preserve keyboard focus, respect reduced motion and test at phone and desktop widths.`};
  }
  if(name==="search_components"){
    const terms=(args.query??"").trim().toLowerCase().split(/\s+/);
    const matches=items.filter(item=>terms.every(term=>Object.values(item).join(" ").toLowerCase().includes(term)));
    const start=args.offset??0;
    return {total:matches.length,items:matches.slice(start,start+15),next:start+15<matches.length?start+15:null};
  }
  const item=items.find(i=>i.name===args.name);
  if(!item || !/^[a-z0-9-]+$/.test(item.id)) throw Error("Unavailable in this kit. Call search_components.");
  const {files,dependencies=[],registryDependencies=[]}=read("./public/r/"+item.id+".json");
  if(args.file!==undefined && !files[args.file])throw Error("Unknown file index.");
  const includeAll=JSON.stringify(files).length<40000;
  return {item,install:"node ./plywave-kit/plywave.mjs add "+item.id,dependencies,registryDependencies,
    files:files.map(({target,content},index)=>({index,target,content:(args.file===index || (args.file===undefined && includeAll))?content:undefined})),
    ...(!includeAll?{hint:"Request one file at a time using its numeric file index."}:{})};
}
const versions=["2025-11-25","2025-06-18","2025-03-26","2024-11-05"];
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
    try{respond(id,{content:[{type:"text",text:JSON.stringify(call(params.name,params.arguments??{}))}]})}
    catch(e){respond(id,{isError:true,content:[{type:"text",text:e.code || e instanceof SyntaxError?"Cannot read kit file. Extract the kit again.":e.message}]})}
  }else fail(-32601,"Unknown method");
}
