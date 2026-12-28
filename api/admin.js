import {createHash,createHmac,timingSafeEqual} from "node:crypto";
import {readFileSync} from "node:fs";
import {stripe} from "./access.js";
import {metrics} from "../server/metrics.mjs";
import {source} from "../web/traffic.mjs";
const owner=process.env.PLYWAVE_ADMIN_SHA256||"572058cc898f458a01b28fc05edc74597bbdfbba1eb5057b0858b6fc9b52fa2f";
const hash=s=>createHash("sha256").update(s).digest("hex");
const equal=(a,b)=>a.length===b.length&&timingSafeEqual(Buffer.from(a,"ascii"),Buffer.from(b,"ascii"));
const sign=expires=>createHmac("sha256",readFileSync("paid/agent.key")).update("owner:"+owner+":"+expires).digest("hex");
const valid=o=>o?.metadata?.product==="plywave-v1"&&["Individual","Lifetime","Team","Agency","Pro"].includes(o.metadata.plan)&&o.currency==="usd"&&(process.env.VERCEL_ENV!=="production"||o.livemode);
const idOK=id=>typeof id==="string"&&/^cs_(test|live)_[A-Za-z0-9]{8,200}$/.test(id);
function row(o){
 const m=o.metadata,paid=o.status==="complete"&&o.payment_status==="paid";
 const charge=o.payment_intent?.latest_charge;
 return {id:o.id,freeAt:Number(m.freeAt)||0,created:o.created,plan:m.plan,amount:o.amount_total,language:m.language||"unknown",
   country:o.customer_details?.address?.country||"unknown",source:m.referral?source(m.referral):"unknown",
   paid,status:paid?"paid":o.status==="expired"?"expired":o.status==="open"?"open":"unpaid",
   suspended:m.plySuspended==="yes",issue:charge?.disputed?"Disputed":charge?.amount_refunded?"Refunded":""};
}
export default async function admin(req,res){
 res.setHeader("Cache-Control","private, no-store");
 res.setHeader("X-Content-Type-Options","nosniff");
 const send=(n,v)=>res.status(n).json(v);
 const origin=req.headers.origin;
 if(req.method!=="POST"||origin!=="https://plywave.dev"||req.headers.host!=="plywave.dev"||req.headers["content-type"]!=="application/json")return send(403,{});
 const {action,key,id,suspend,days,cursor}=req.body||{};
 const cookie=(value,t)=>res.setHeader("Set-Cookie","__Host-pw-owner="+value+"; Secure; HttpOnly; Path=/; SameSite=Strict; Max-Age="+t);
 try{
   if(action==="logout"){cookie("",0);return send(200,{})}
   if(action==="login"){
     if(typeof key!=="string"||key.length<32||key.length>128||!equal(hash(key),owner))return send(401,{});
     const expires=Date.now()+3600000;
     cookie(expires+"."+sign(expires),3600);
     return send(200,{});
   }
   const session=req.headers.cookie?.match(/(?:^|; )__Host-pw-owner=(\d{13})\.([a-f0-9]{64})(?:;|$)/);
   if(!session||Number(session[1])<=Date.now()||!equal(session[2],sign(session[1])))return send(401,{});
   if(action==="session")return send(200,{});
   if(action==="access"&&idOK(id)&&typeof suspend==="boolean"){
     const order=await stripe("/"+id);
     if(!valid(order)||order.payment_status!=="paid"||order.status!=="complete")return send(403,{});
     const result=await stripe("/"+id,{"metadata[plySuspended]":suspend?"yes":"no"});
     if((result.metadata.plySuspended==="yes")!==suspend)throw Error();
     return send(200,{suspended:suspend});
   }
   if(action!=="report"||![7,30,90].includes(days)||(cursor&&!idOK(cursor)))return send(400,{});
   const since=Math.floor(Date.now()/86400000-days+1)*86400;
   const q=new URLSearchParams({limit:"100","created[gte]":since,"expand[]":"data.payment_intent.latest_charge"});
   if(cursor)q.set("starting_after",cursor);
   const [page,usage]=await Promise.all([stripe("?"+q),cursor?null:metrics(days).catch(()=>null)]);
   return send(200,{orders:page.data.filter(valid).map(row),next:page.has_more?page.data.at(-1)?.id:null,usage,since});
 }catch{return send(503,{})}
}
