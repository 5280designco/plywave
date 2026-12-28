// Read only. Supply a restricted Stripe key with Checkout Sessions read access.
// node scripts/language-report.mjs 2026-12-01 2027-01-01 [vercel-runtime-log-export]
import {readFileSync} from "node:fs";
import {languages} from "../web/lexicon.mjs";
const [start,end,log]=process.argv.slice(2);
const from=Date.parse(start)/1000,to=Date.parse(end)/1000;
if(!Number.isInteger(from)||!Number.isInteger(to)||from>=to||!process.env.STRIPE_REPORT_KEY)
  throw Error("Set STRIPE_REPORT_KEY and supply a UTC start and exclusive end date.");
const rows=new Map(languages.map(l=>[l,{visits:0,starts:0,orders:0,cents:0}]));
if(log)for(const [,lang] of readFileSync(log,"utf8").matchAll(/plywave\.visit ([a-z-]+)\b/g))
  if(rows.has(lang))rows.get(lang).visits++;
const params=new URLSearchParams({"created[gte]":from,"created[lt]":to,limit:100});
for(;;){
  const response=await fetch("https://api.stripe.com/v1/checkout/sessions?"+params,{
    headers:{Authorization:"Bearer "+process.env.STRIPE_REPORT_KEY,"Stripe-Version":"2025-09-30.clover"}
  });
  if(!response.ok)throw Error("Stripe report unavailable: "+response.status);
  const page=await response.json();
  for(const order of page.data){
    const row=rows.get(order.metadata?.language);
    if(!row||order.metadata.product!=="plywave-v1")continue;
    row.starts++;
    if(order.status==="complete"&&order.payment_status==="paid"&&order.currency==="usd"){
      row.orders++;
      row.cents+=order.amount_total;
    }
  }
  if(!page.has_more)break;
  params.set("starting_after",page.data.at(-1).id);
}
const rate=(n,d)=>d?(100*n/d).toFixed(2):"";
console.log("language,tab_visits,checkout_sessions,paid_orders,checkout_conversion_pct,visit_conversion_pct,gross_initial_usd");
for(const [lang,r] of rows)console.log([lang,log?r.visits:"",r.starts,r.orders,rate(r.orders,r.starts),rate(r.orders,r.visits),(r.cents/100).toFixed(2)].join(","));
