import {metric} from "../server/metrics.mjs";
import {readFileSync,existsSync} from "node:fs";
import {tools,call,versions} from "../mcp-tools.mjs";
import {validAgentToken} from "../server/agent-token.js";

const origins=new Set(["https://plywave.dev","https://www.plywave.dev"]);
const read=path=>JSON.parse(readFileSync(path,"utf8"));
const indexes=new Map();
function run(full,name,args){
  if(!indexes.has(full))indexes.set(full,read(full?"paid/agent-index.json":"paid/free-index.json"));
  return call(name,args,indexes.get(full),path=>{
    const file=path.slice(2);
    return read(full && existsSync("paid/"+file)?"paid/"+file:file);
  });
}

export default async function mcp(req,res){
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("Vary","Authorization, Origin");
  res.setHeader("X-Content-Type-Options","nosniff");
  const h=req.headers;
  if(h.origin!==undefined && !origins.has(h.origin))return res.status(403).end();
  if(req.method!=="POST"){
    res.setHeader("Allow","POST");
    return res.status(405).end();
  }
  if(!/^application\/json(?:;|$)/i.test(h["content-type"]??""))return res.status(415).end();
  if(h["mcp-protocol-version"] && !versions.includes(h["mcp-protocol-version"]))return res.status(400).end();
  if(Number(h["content-length"])>16384)return res.status(413).end();
  const msg=req.body;
  if(Buffer.byteLength(JSON.stringify(msg??null))>16384)return res.status(413).end();
  const {id,method,params}=msg??{};
  const reply=(result,error,status=200)=>res.status(status).json({jsonrpc:"2.0",id:id??null,...(error?{error}:{result})});
  const fail=(code,message,status)=>reply(null,{code,message},status);
  if(msg?.jsonrpc!=="2.0" || (id!==undefined && typeof id!=="string" && !Number.isSafeInteger(id)))
    return res.status(400).json({jsonrpc:"2.0",id:null,error:{code:-32600,message:"Invalid request"}});
  // This endpoint never upgrades a browser cookie to paid access.
  const full=h.authorization!==undefined;
  try{
    if(full && !validAgentToken(h.authorization)){
      res.setHeader("WWW-Authenticate",'Bearer realm="Plywave", error="invalid_token"');
      return res.status(401).json({error:"Create a new read-only token at https://plywave.dev/docs/ai"});
    }
    if(method===undefined && id!==undefined && ("result" in msg || "error" in msg))return res.status(202).end();
    if(typeof method!=="string")return fail(-32600,"Invalid request",400);
    if(id===undefined)return res.status(202).end();
    if(method==="initialize"){
      if(typeof params?.protocolVersion!=="string")return fail(-32602,"Missing protocol version");
      return reply({protocolVersion:versions.includes(params.protocolVersion)?params.protocolVersion:versions[0],
        capabilities:{tools:{listChanged:false}},serverInfo:{name:"plywave",version:"1.1.0"},
        instructions:"Read-only "+(full?"paid":"free")+" catalog. Install commands require the matching downloaded kit. Inspect sources before applying changes."});
    }
    if(method==="ping")return reply({});
    if(method==="tools/list")return reply({tools});
    if(method!=="tools/call")return fail(-32601,"Unknown method");
    if(!tools.some(t=>t.name===params?.name))return fail(-32602,"Unknown tool");
    const args=params.arguments??{};
    if(typeof args.query==="string" && args.query.length>160)return fail(-32602,"Shorten the search query.");
    try{
      const result=run(full,params.name,args);
      if(params.name==="compose_page")await metric(req,"generation","mcp");
      return reply({content:[{type:"text",text:JSON.stringify(result)}]});
    }catch(e){
      if(e.code || e instanceof SyntaxError || e instanceof TypeError)throw e;
      return reply({isError:true,content:[{type:"text",text:e.message}]});
    }
  }catch{return fail(-32603,"Library unavailable",503)}
}
