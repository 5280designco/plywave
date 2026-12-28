import assert from "node:assert/strict";
import {createHash,randomBytes} from "node:crypto";
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {readUsage,totals,percent} from "../web/reports.mjs";
const key=randomBytes(32).toString("hex");
process.env.PLYWAVE_ADMIN_SHA256=createHash("sha256").update(key).digest("hex");
process.env.VERCEL_ENV="test";
process.env.STRIPE_SECRET_KEY="mock";
delete process.env.UPSTASH_REDIS_REST_URL;
const {default:admin}=await import("../api/admin.js");
const {default:access}=await import("../api/access.js");
const start=process.cwd(),dir=mkdtempSync(join(tmpdir(),"dash-test"));
process.chdir(dir);mkdirSync("paid");writeFileSync("paid/agent.key",randomBytes(32));writeFileSync("paid/kit.zip","");
const id="cs_test_abcdefghijk",origin="https://plywave.dev";
const metadata={product:"plywave-v1",plan:"Team",language:"it",referral:"saashub",seat1:"a".repeat(48),seat2:"b".repeat(48)};
const charge={amount_refunded:0,paid:true,disputed:false,receipt_url:"https://pay.stripe.com/receipts/test"};
const order={metadata,id,mode:"payment",status:"complete",payment_status:"paid",currency:"usd",amount_total:49900,payment_intent:{status:"succeeded",latest_charge:charge}};
const owner="__Host-ply="+id+"."+metadata.seat1,member="__Host-ply="+id+"."+metadata.seat2;
let reads=0;
global.fetch=async(url,{body})=>{
 reads++;
 if(url.includes("billing_portal"))return Response.json({url:"https://billing.stripe.com/example"});
 if(url.includes("sessions?"))return Response.json({data:[order,{...order,metadata:{product:"different"}}]});
 if(body)for(const [k,v] of body)metadata[k.slice(9,-1)]=v;
 return Response.json(order);
};
async function run(endpoint,body,cookie="",site=origin){
 const res={setHeader(k,v){if(k==="Set-Cookie")this.cookie=v},status(n){this.statusCode=n;return this},json(data){this.data=data}};
 await endpoint({query:body,body,method:body.action==="status"?"GET":"POST",headers:{host:"plywave.dev",origin:site,cookie,"content-type":"application/json"}},res);
 return res;
}
try{
 assert.equal((await run(admin,{action:"report",days:7},owner)).statusCode,401);
 assert.equal((await run(admin,{action:"login",key},"","https://example.net")).statusCode,403);
 assert.equal((await run(admin,{action:"login",key:key+"xx"})).statusCode,401);
 const login=await run(admin,{action:"login",key});
 assert.match(login.cookie,/HttpOnly/);
 assert.equal(reads,0);
 const report=await run(admin,{action:"report",days:30},login.cookie);
 assert.equal(report.data.orders.length,1);
 assert.equal(report.data.orders[0].source,"saashub");
 assert(!JSON.stringify(report.data).includes(metadata.seat1));
 assert.equal(totals(report.data.orders).gross,49900);
 assert.equal((await run(access,{action:"portal"},member)).statusCode,403);
 assert.equal((await run(access,{action:"portal"},owner)).data.url,charge.receipt_url);
 for(const seat of [1,6,-1,"2"])assert.equal((await run(access,{action:"rotate",seat},owner)).statusCode,403);
 assert.equal((await run(access,{action:"rotate",seat:2},member)).statusCode,403);
 const rotated=await run(access,{action:"rotate",seat:2},owner);
 assert.equal((await run(access,{action:"status"},member)).data.plan,undefined);
 assert.equal((await run(access,{action:"status"},"__Host-ply="+rotated.data.code)).data.seat,2);
 for(const suspend of [true,false]){
   assert.equal((await run(admin,{action:"access",id,suspend},login.cookie)).data.suspended,suspend);
   assert.equal((await run(access,{action:"status"},owner)).data.plan,suspend?undefined:"Team");
 }
 Object.assign(order,{mode:"subscription",amount_total:9900,customer:"cus_test",subscription:{status:"active",current_period_end:Date.now()/1000+86400,latest_invoice:{charge,paid:true,amount_paid:9900,currency:"usd"}}});
 metadata.plan="Individual";
 assert.match((await run(access,{action:"portal"},owner)).data.url,/billing.stripe.com/);
 const line="pw.stats "+Date.now()+" language:ar,country:AE,source:saashub";
 assert.equal(readUsage(line+"\n"+line,0)["country:AE"],2);
 assert.equal(percent(1,4),"25.0%");
 console.log("Owner auth, isolation, sales, suspension, seat rotation, receipt, billing and traffic checks passed");
}finally{process.chdir(start);rmSync(dir,{recursive:true,force:true})}
