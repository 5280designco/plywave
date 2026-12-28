import {source} from "../web/traffic.mjs";
import {metric} from "../server/metrics.mjs";
import {issueAgentToken} from "../server/agent-token.js";
import {randomBytes} from "node:crypto";
import {readFileSync,existsSync} from "node:fs";
import {plans} from "../web/access.js";

const checkoutLocales={en:"en",es:"es","pt-br":"pt-BR",de:"de",ja:"ja",fr:"fr","zh-cn":"zh",ko:"ko",id:"id",tr:"tr",it:"it",pl:"pl",nl:"nl",vi:"vi",ar:"auto",hi:"auto"};
const supported=l=>typeof l==="string"&&Object.hasOwn(checkoutLocales,l);
const origins=new Set(["https://plywave.dev","https://www.plywave.dev"]);
const token=()=>randomBytes(24).toString("hex");
const cookie=(value,age)=>"__Host-ply="+value+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
export async function stripe(path,data,resource="checkout/sessions"){
  const response=await fetch("https://api.stripe.com/v1/"+resource+path,{
    method:data?"POST":"GET",headers:{"Stripe-Version":data&&data.mode?"2025-09-30.clover":"2024-06-20",Authorization:"Bearer "+process.env.STRIPE_SECRET_KEY},
    body:data?new URLSearchParams(data):undefined,signal:AbortSignal.timeout(9000)
  });
  if(!response.ok){
    // Only retry a rejected optional field, never a timeout or ambiguous response.
    if(response.status===400&&data?.mode){
      const {error}=await response.json();
      if(error?.type==="invalid_request_error"){
        if(error.param==="locale"&&data.locale!=="auto")return stripe(path,{...data,locale:"auto"});
        if(/^adaptive_pricing(?:\[enabled\])?$/.test(error.param)&&data["adaptive_pricing[enabled]"]){
          const fallback={...data};
          delete fallback["adaptive_pricing[enabled]"];
          return stripe(path,fallback);
        }
      }
    }
    throw Error("Stripe unavailable");
  }
  return response.json();
}
async function verify(code){
  if(typeof code!=="string"||!/^cs_(live|test)_[A-Za-z0-9]{8,200}\.[a-f0-9]{48}$/.test(code))return;
  const [id,key]=code.split(".");
  const order=await stripe("/"+id+"?expand[]=payment_intent.latest_charge&expand[]=subscription.latest_invoice.charge");
  const meta=order.metadata||{}, plan=meta.plan, annual=plan==="Individual";
  const sub=order.subscription, invoice=sub?.latest_invoice;
  const charge=annual?invoice?.charge:order.payment_intent?.latest_charge;
  const prices={...plans,Pro:9900,Agency:24900}; // Honor previous one-time orders only.
  if(annual){
    if(sub?.status!=="active"||!(sub.current_period_end>Date.now()/1000)||
       !invoice?.paid||invoice.currency!=="usd"||invoice.amount_paid!==prices.Individual)return;
  }else if(order.payment_intent?.status!=="succeeded")return;
  if(meta.plySuspended==="yes"||!Object.hasOwn(prices,plan)||meta.product!=="plywave-v1"||order.id!==id||
     order.mode!==(annual?"subscription":"payment")||order.status!=="complete"||order.payment_status!=="paid"||
     order.currency!=="usd"||order.amount_total!==prices[plan]||
     charge?.paid!==true||
     charge.amount_refunded!==0||charge.disputed!==false||
     (process.env.VERCEL_ENV==="production"&&!order.livemode))return;
  const codes=Array.from({length:(plan==="Team"||plan==="Agency")?5:1},(_,i)=>[i+1,id+"."+meta["seat"+(i+1)]]);
  const seat=codes.find(([n])=>meta["seat"+n]===key)?.[0];
  if(seat)return {plan,seat,id,customer:order.customer,charge,purchase:seat===1?{amount:order.amount_total,created:order.created}:undefined,sub:annual?sub:null,codes:seat===1?codes:[codes[seat-1]]};
}
export default async function access(req,res){
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Cross-Origin-Resource-Policy","same-origin");
  const send=(status,data)=>res.status(status).json(data);
  const {action,name}=req.query;
  const post=["portal","rotate","agent-token","cancel","checkout","restore","logout","codes"].includes(action);
  const origin=req.headers.origin;
  if(post?(req.method!=="POST"||!origins.has(origin)||origin!=="https://"+req.headers.host||
    req.headers["content-type"]!=="application/json"):req.method!=="GET")return send(403,{error:"Invalid request"});
  const ready=!!process.env.STRIPE_SECRET_KEY&&existsSync("paid/kit.zip")&&
    (process.env.VERCEL_ENV!=="production"||/^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY));
  try{
    if(action==="logout"){
      res.setHeader("Set-Cookie",cookie("",0));return send(200,{ok:true});
    }
    if(action==="status"&&supported(req.query.visit)){console.info("plywave.visit "+req.query.visit);await metric(req,"visit",req.query.visit,req.query.source)}
    if(!ready)return action==="status"?send(200,{ready:false}):send(503,{error:"Checkout unavailable"});
    if(action==="checkout"){
      const plan=req.body?.plan;
      if(typeof plan!=="string"||!Object.hasOwn(plans,plan))return send(400,{error:"Invalid plan"});
      const language=supported(req.body?.language)?req.body.language:"en";
      const pricing=origin+(language==="en"?"":"/"+language)+"/pricing";
      const data={
        locale:checkoutLocales[language],"adaptive_pricing[enabled]":"true",
        "metadata[language]":language,"metadata[referral]":source(req.body.source),
        [(plan==="Individual"?"subscription_data":"payment_intent_data")+"[metadata][language]"]:language,
        mode:plan==="Individual"?"subscription":"payment",success_url:pricing+"?complete=1",cancel_url:pricing,
        "payment_method_types[0]":"card","metadata[product]":"plywave-v1","metadata[plan]":plan,
        "line_items[0][price_data][currency]":"usd",
        "line_items[0][price_data][unit_amount]":plans[plan],
        "line_items[0][price_data][product_data][name]":"Plywave "+plan,
        "line_items[0][quantity]":1
      };
      const freeAt=req.body.freeAt;
      if(Number.isSafeInteger(freeAt)&&freeAt>0&&freeAt<=Date.now())data["metadata[freeAt]"]=String(freeAt);
      if(plan==="Individual")data["line_items[0][price_data][recurring][interval]"]="year";
      for(let i=1;i<=((plan==="Team"||plan==="Agency")?5:1);i++)data["metadata[seat"+i+"]"]=token();
      const checkout=await stripe("",data);
      if(new URL(checkout.url).origin!=="https://checkout.stripe.com")throw Error();
      res.setHeader("Set-Cookie",cookie(checkout.id+"."+data["metadata[seat1]"],31536000));
      return send(200,{url:checkout.url});
    }
    const code=action==="restore"?req.body?.code:req.headers.cookie?.match(/(?:^|; *)__Host-ply=([^;]+)/)?.[1];
    const license=await verify(code);
    if(action==="status")return send(200,{ready,purchase:license?.purchase,plan:license?.plan,seat:license?.seat,periodEnd:license?.sub?.current_period_end,canceling:license?.sub?.cancel_at_period_end});
    if(!license)return send(403,{error:"Paid access required"});
    if(action==="rotate"){
      const n=req.body?.seat;
      if(license.seat!==1||license.codes.length!==5||!Number.isInteger(n)||n<2||n>5)return send(403,{error:"Team owner required"});
      const key=token();
      const order=await stripe("/"+license.id,{["metadata[seat"+n+"]"]:key});
      if(order.metadata?.["seat"+n]!==key)throw Error();
      return send(200,{code:license.id+"."+key});
    }
    if(action==="portal"){
      if(license.seat!==1)return send(403,{error:"Owner required"});
      if(!license.sub){
        const url=license.charge?.receipt_url;
        if(url&&new URL(url).origin==="https://pay.stripe.com")return send(200,{url});
        return send(404,{error:"Receipt unavailable"});
      }
      const l=req.body?.language;
      if(!license.customer)throw Error();
      const session=await stripe("",{customer:license.customer,return_url:origin+(supported(l)&&l!=="en"?"/"+l:"")+"/account"},"billing_portal/sessions");
      if(new URL(session.url).origin!=="https://billing.stripe.com")throw Error();
      return send(200,{url:session.url});
    }
    if(action==="agent-token")return send(200,issueAgentToken(license.sub?.current_period_end));
    if(action==="cancel"){
      if(!license.sub?.id)return send(400,{error:"No annual subscription"});
      const result=await stripe("/"+license.sub.id,{cancel_at_period_end:"true"},"subscriptions");
      return send(result.cancel_at_period_end?200:503,{canceling:result.cancel_at_period_end});
    }
    if(action==="restore"){
      res.setHeader("Set-Cookie",cookie(code,31536000));return send(200,{ok:true});
    }
    if(action==="codes")return send(200,{codes:license.codes});
    if(action==="builder")return send(200,{source:readFileSync("web/Canvas.jsx","utf8"),styles:readFileSync("registry/looks.css","utf8")});
    function file(path,type,filename){
      const content=readFileSync(path);
      res.setHeader("Content-Type",type);
      res.setHeader("Content-Disposition",'attachment; filename="'+filename+'"');
      return res.status(200).end(content);
    }
    if(action==="kit")return file("paid/kit.zip","application/zip","plywave-kit.zip");
    if(action==="styles")return file("registry/looks.css","text/css","looks.css");
    if(action==="item"&&typeof name==="string"&&/^[a-z0-9-]{1,90}$/.test(name)){
      const path="public/r/"+name+".json";
      if(existsSync("paid/"+path))return file("paid/"+path,"application/json",name+".json");
      if(existsSync(path))return file(path,"application/json",name+".json");
    }
    return send(404,{error:"Not found"});
  }catch{return send(503,{error:"Verification unavailable"});}
}
