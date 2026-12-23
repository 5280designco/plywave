import assert from "node:assert/strict";
import {validAgentToken} from "./server/agent-token.js";
import access from "./api/access.js";
const origin="https://plywave.dev";
async function call(action,body,cookie="",name,host="plywave.dev"){
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v},end(v){this.body=v}};
 await access({headers:{host,origin,"content-type":"application/json",cookie},method:body?"POST":"GET",body,query:{action,name}},res);
 return res;
}
delete process.env.STRIPE_SECRET_KEY;
assert.equal((await call("checkout",{plan:"Individual"})).code,503);
process.env.STRIPE_SECRET_KEY="mock";
for(const action of ["kit","styles","item","builder"])assert.equal((await call(action)).code,403);
assert.equal((await call("checkout",{plan:"Individual"},"",null,"bad.example")).code,403);
assert.equal((await call("checkout",{plan:"bad"})).code,400);
let session;
global.fetch=async(url,opts)=>{
 if(url.endsWith("/subscriptions/sub_example")){
   assert.equal(opts.body.get("cancel_at_period_end"),"true");
   return {ok:true,json:async()=>({cancel_at_period_end:true})};
 }
 if(opts.body){
 const data=Object.fromEntries(opts.body);
 assert.equal(data["line_items[0][price_data][recurring][interval]"],data.mode==="subscription"?"year":undefined);
 session={id:"cs_test_123456789",url:"https://checkout.stripe.com/example",mode:data.mode,currency:"usd",amount_total:Number(data["line_items[0][price_data][unit_amount]"]),metadata:Object.fromEntries(Object.entries(data).filter(([k])=>k.startsWith("metadata[")).map(([k,v])=>[k.slice(9,-1),v]))};
 }
 return {ok:true,json:async()=>session}
};
for(const plan of ["Individual","Lifetime","Team"]){
 const checkout=await call("checkout",{plan,price:1});
 assert.equal(session.amount_total,({Individual:9900,Lifetime:17900,Team:49900})[plan]);
 const cookie=checkout.headers["Set-Cookie"].split(";")[0];
 assert.equal((await call("kit",null,cookie)).code,403);
 Object.assign(session,{created:1750000000,status:"complete",payment_status:"paid",payment_intent:{status:"succeeded",latest_charge:{amount_refunded:0,paid:true,disputed:false}}});
 assert.equal(session.mode,plan==="Individual"?"subscription":"payment");
 if(plan==="Individual"){
   session.subscription={id:"sub_example",status:"active",current_period_end:Date.now()/1000+4000,latest_invoice:{paid:true,amount_paid:9900,currency:"usd",charge:session.payment_intent.latest_charge}};
   assert.equal((await call("cancel",{},cookie)).code,200);
   session.subscription.status="canceled";
   assert.equal((await call("kit",null,cookie)).code,403);
   session.subscription.status="active";
   session.subscription.cancel_at_period_end=true;
 }else assert.equal((await call("cancel",{},cookie)).code,400);
 const info=(await call("status",null,cookie)).body;
 assert.deepEqual(info.purchase,{amount:session.amount_total,created:session.created});
 assert.equal(info.seat,1);
 assert(!JSON.stringify(info).includes(session.id));
 const issued=await call("agent-token",{},cookie);
 assert.equal(issued.code,200);
 assert(validAgentToken("Bearer "+issued.body.token));
 assert(!issued.body.token.includes(session.id));
 assert.equal((await call("agent-token",{})).code,403);
 assert.equal((await call("agent-token",null,cookie)).code,403);
 const codes=(await call("codes",{},cookie)).body.codes;
 assert.equal(codes.length,plan==="Team"?5:1);
 const seat=await call("restore",{code:codes.at(-1)[1]});
 assert.equal(seat.code,200);
 if(plan==="Team"){
   const member=seat.headers["Set-Cookie"];
   assert.deepEqual((await call("codes",{},member)).body.codes,[codes.at(-1)]);
   const status=(await call("status",null,member)).body;
   assert.equal(status.seat,5);
   assert.equal(status.purchase,undefined);
 }
 for(const action of ["kit","styles","item","builder"])assert.equal((await call(action,null,cookie,"crm-contacts")).code,200);
 assert.equal((await call("item",null,cookie,"../package")).code,404);
 session.payment_intent.latest_charge.amount_refunded=100;
 assert.equal((await call("agent-token",{},cookie)).code,403);
 assert.equal((await call("kit",null,cookie)).code,403);
}
console.log("Mock Stripe checks passed");
