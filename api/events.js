import {metric} from "../server/metrics.mjs";
import items from "../web/catalog.json" with {type:"json"};
import {looks} from "../web/looks.js";
const valid={download:new Set(['free']),component:new Set(items.map(i=>i.name)),style:new Set(looks.map(i=>i[0])),generation:new Set(["playground","mcp"])};
export default async function events(req,res){
 const {kind,value,source}=req.body||{};
 if(req.method!=="POST"||!["https://plywave.dev","https://www.plywave.dev"].includes(req.headers.origin)||req.headers["content-type"]!=="application/json"||!Object.hasOwn(valid,kind)||!valid[kind].has(value))return res.status(400).end();
 await metric(req,kind,value,source);
 res.status(204).end();
}
