export function readUsage(text,since){
 const counts={};
 for(const m of text.matchAll(/pw\.stats (\d{13}) ([a-zA-Z0-9:.,_-]+)/g)){
   if(Number(m[1])<since*1000||Number(m[1])>Date.now())continue;
   for(const pair of m[2].split(","))if(/^(download|language|country|source|generation|style|component):[a-zA-Z0-9._-]{1,100}$/.test(pair))counts[pair]=(counts[pair]||0)+1;
 }
 return counts;
}
export const breakdown=(usage,kind)=>Object.entries(usage||{}).filter(([k])=>k.startsWith(kind+":")).map(([k,v])=>[k.split(":")[1],v]).sort((a,b)=>b[1]-a[1]);
export const percent=(n,d)=>d?(100*n/d).toFixed(1)+"%":"—";
export const money=cents=>(cents/100).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2,minimumFractionDigits:0});
export function totals(orders){
 const paid=orders.filter(o=>o.paid);
 return {sales:paid.length,gross:paid.reduce((n,o)=>n+o.amount,0),expired:orders.filter(o=>o.status==="expired").length,open:orders.filter(o=>o.status==="open").length};
}
