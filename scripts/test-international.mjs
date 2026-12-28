import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import access from "../api/access.js";
import {call} from "../mcp-tools.mjs";
import {compose} from "../web/compose.js";
import {languages,tr} from "../web/lexicon.mjs";
import {plans} from "../web/access.js";
const dir=mkdtempSync(join(tmpdir(),"ply-checkout-"));
const start=process.cwd();
process.chdir(dir);
mkdirSync("paid");writeFileSync("paid/kit.zip","");
process.env.STRIPE_SECRET_KEY="fixture";
process.env.VERCEL_ENV="test";
const origin="https://plywave.dev",id="cs_test_abcdefghij";
let fields,order,decline=false;
global.fetch=async(url,options)=>{
  if(!options.body)return Response.json(order);
  fields=Object.fromEntries(options.body);
  if(decline&&fields["adaptive_pricing[enabled]"])return Response.json({error:{type:"invalid_request_error",param:"adaptive_pricing"}},{status:400});
  return Response.json({url:"https://checkout.stripe.com/example",id});
};
async function request(body,cookie){
  const res={setHeader(k,v){if(k==="Set-Cookie")this.cookie=v},status(n){this.code=n;return this},json(v){this.value=v}};
  await access({query:{action:body?"checkout":"status"},body,method:body?"POST":"GET",headers:{origin,host:"plywave.dev","content-type":"application/json",cookie}},res);
  assert.equal(res.code,200);
  return res;
}
try{
  for(const language of languages){
    const args={language,query:tr("Button",language)};
    const kit={items:[{name:"button",title:"Button",id:"button"}],styles:[["liquid","Liquid Glass"]]};
    assert.equal(call("search_components",args,kit).items[0].title,args.query);
    const prefix=language==="en"?"":"/"+language;
    assert(call("compose_page",{language,id:"liquid",sections:["hero"]},kit).preview.startsWith(origin+prefix+"/playground#"));
    for(const [plan,amount] of Object.entries(plans)){
      const {cookie}=await request({plan,language});
      assert.equal(fields["adaptive_pricing[enabled]"],"true");
      assert.equal(fields.success_url,origin+prefix+"/pricing?complete=1");
      assert.equal(fields.cancel_url,origin+prefix+"/pricing");
      assert.equal(fields["metadata[language]"],language);
      const charge={paid:true,amount_refunded:0,disputed:false};
      order={id,metadata:{plan,product:"plywave-v1",seat1:fields["metadata[seat1]"]},mode:fields.mode,status:"complete",payment_status:"paid",currency:"usd",amount_total:amount,presentment_details:{presentment_currency:"eur",presentment_amount:amount-100},payment_intent:{status:"succeeded",latest_charge:charge},subscription:{status:"active",current_period_end:Date.now()/1000+3600,latest_invoice:{paid:true,currency:"usd",amount_paid:amount,charge}}};
      const check=async()=> (await request(null,cookie)).value.plan;
      assert.equal(await check(),plan);
      charge.amount_refunded=1;assert.equal(await check(),undefined);
      charge.amount_refunded=0;order.amount_total--;assert.equal(await check(),undefined);
    }
  }
  decline=true;await request({plan:"Lifetime",language:"//other"});
  assert.equal(fields.success_url,origin+"/pricing?complete=1");
  assert.equal(fields["adaptive_pricing[enabled]"],undefined);
  assert(compose("لوحة التحكم مع مهام").selected.includes("tasks"));
  assert(compose("panel de control con gráfico").selected.includes("chart"));
  console.log("16 MCP languages and 48 checkout, access, refund and amount fixtures passed");
}finally{process.chdir(start);rmSync(dir,{recursive:true,force:true})}
