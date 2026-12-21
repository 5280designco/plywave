import assert from "node:assert/strict";
import access from "./api/access.js";
const origin="https://plywave.dev";
async function call(action,body,cookie="",name,host="plywave.dev"){
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v},end(v){this.body=v}};
 await access({headers:{host,origin,"content-type":"application/json",cookie},method:body?"POST":"GET",body,query:{action,name}},res);
 return res;
}
delete process.env.STRIPE_SECRET_KEY;
assert.equal((await call("checkout",{plan:"Pro"})).code,503);
process.env.STRIPE_SECRET_KEY="mock";
for(const action of ["kit","styles","item","builder"])assert.equal((await call(action)).code,403);
assert.equal((await call("checkout",{plan:"Pro"},"",null,"bad.example")).code,403);
assert.equal((await call("checkout",{plan:"bad"})).code,400);
let session;
global.fetch=async(url,opts)=>{
 if(opts.body){
 const data=Object.fromEntries(opts.body);
 session={id:"cs_test_123456789",url:"https://checkout.stripe.com/example",mode:"payment",currency:"usd",amount_total:Number(data["line_items[0][price_data][unit_amount]"]),metadata:Object.fromEntries(Object.entries(data).filter(([k])=>k.startsWith("metadata[")).map(([k,v])=>[k.slice(9,-1),v]))};
 }
 return {ok:true,json:async()=>session}
};
for(const plan of ["Pro","Agency"]){
 const checkout=await call("checkout",{plan,price:1});
 assert.equal(session.amount_total,plan==="Pro"?9900:24900);
 const cookie=checkout.headers["Set-Cookie"].split(";")[0];
 assert.equal((await call("kit",null,cookie)).code,403);
 Object.assign(session,{status:"complete",payment_status:"paid",payment_intent:{status:"succeeded",latest_charge:{amount_refunded:0,paid:true,disputed:false}}});
 const codes=(await call("codes",{},cookie)).body.codes;
 assert.equal(codes.length,plan==="Pro"?1:5);
 const seat=await call("restore",{code:codes.at(-1)[1]});
 assert.equal(seat.code,200);
 if(plan==="Agency")assert.equal((await call("codes",{},seat.headers["Set-Cookie"])).body.codes.length,1);
 for(const action of ["kit","styles","item","builder"])assert.equal((await call(action,null,cookie,"crm-contacts")).code,200);
 assert.equal((await call("item",null,cookie,"../package")).code,404);
 session.payment_intent.latest_charge.amount_refunded=100;
 assert.equal((await call("kit",null,cookie)).code,403);
}
console.log("Mock Stripe checks passed");
