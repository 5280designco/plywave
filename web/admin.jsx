import React,{useEffect,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import {LockKeyhole,LogOut,RefreshCw,ArrowUpRight,ShieldCheck} from "lucide-react";
import {readUsage,breakdown,percent,money,totals} from "./reports.mjs";

async function api(action,data={}){
 const r=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...data})});
 if(!r.ok)throw Error(r.status===401?"auth":"server");
 return r.json();
}
function Bars({name,rows}){
 const max=Math.max(1,...rows.map(r=>r[1]));
 return <article><h2>{name}</h2>{!rows.length&&<p>No data in this period.</p>}
 {rows.slice(0,10).map(([label,value])=><div className="reportBar" key={label}><span>{label}</span><div><i style={{width:100*value/max+"%"}}/></div><b>{value.toLocaleString()}</b></div>)}</article>
}
function Table({kind,orders,usage}){
 const visits=new Map(breakdown(usage,kind));
 const names=Array.from(new Set([...orders.map(o=>o[kind]),...visits.keys()]));
 const rows=names.map(name=>{
   const subset=orders.filter(o=>o[kind]===name);
   return {name,visits:visits.get(name),starts:subset.length,...totals(subset)};
 }).sort((a,b)=>b.gross-a.gross||(b.visits||0)-(a.visits||0));
 return <div className="reportScroll"><table><thead><tr><th>{kind==="source"?"Referral / directory":kind}</th><th>Tab visits</th><th>Checkouts</th><th>Paid</th><th>Checkout CVR</th><th>Visit CVR</th><th>Gross USD</th></tr></thead><tbody>
 {rows.map(r=><tr key={r.name}><td>{r.name}</td><td>{r.visits??"—"}</td><td>{r.starts}</td><td>{r.sales}</td><td>{percent(r.sales,r.starts)}</td><td>{percent(r.sales,r.visits)}</td><td>{money(r.gross)}</td></tr>)}</tbody></table>
 {!rows.length&&<p>No attributed activity in this period.</p>}</div>
}
function Revenue({orders,days,since}){
 const series=Array.from({length:days},(_,i)=>{
   const date=since+i*86400;
   return [new Date(date*1000).toISOString().slice(5,10),totals(orders.filter(o=>o.created>=date&&o.created<date+86400)).gross];
 });
 const max=Math.max(1,...series.map(r=>r[1]));
 return <article><div className="pwHeading"><h2>Daily sales</h2><small>USD · UTC</small></div>
 <div className="reportChart">{series.map(([day,value])=><div key={day} tabIndex={0} aria-label={day+" "+money(value)} data-tip={day+" · "+money(value)}><i style={{height:Math.max(1,value*100/max)+"%"}} data-sale={!!value}/></div>)}</div>
 <div className="pwHeading"><small>{series[0][0]}</small><small>{series.at(-1)[0]}</small></div></article>
}

function Admin(){
 const [auth,setAuth]=useState(null),[note,say]=useState(""),[days,range]=useState(30),[tab,select]=useState("Sales"),[result,set]=useState(null),[busy,wait]=useState(false),[query,search]=useState("");
 const [imported,load]=useState(null),seq=useRef(0);
 function lock(){
   seq.current++;set(null);load(null);setAuth(false);search("");say("");wait(false);select("Sales");
 }
 useEffect(()=>{
   api("session").then(()=>setAuth(true)).catch(lock);
   const reset=()=>{if(document.hidden)return;api("session").catch(lock)};
   document.addEventListener("visibilitychange",reset);
   return ()=>document.removeEventListener("visibilitychange",reset);
 },[]);
 useEffect(()=>{
   if(!auth)return;
   report();
   const timer=setInterval(()=>api("session").catch(lock),60000);
   return ()=>{seq.current++;clearInterval(timer)};
 },[auth,days]);
 async function report(){
   const id=++seq.current;wait(true);say("");set(null);
   try{
     let cursor,orders=[],usage,since;
     do{
       const page=await api("report",{days,cursor});
       if(id!==seq.current)return;
       if(!cursor){usage=page.usage;since=page.since}
       orders.push(...page.orders);cursor=page.next;
     }while(cursor);
     set({orders,usage,since});
   }catch(e){if(e.message==="auth")lock();else say("Unable to read Stripe reports. Check the production connection and retry.")}
   finally{if(seq.current===id)wait(false)}
 }
 async function toggle(o){
   const suspend=!o.suspended;
   if(!confirm((suspend?"Suspend":"Restore")+" access for "+o.plan+" order …"+o.id.slice(-10)+"? This affects every seat. Billing stays unchanged. Existing MCP tokens expire within one hour."))return;
   wait(true);say("");
   try{
     await api("access",{id:o.id,suspend});
     set({...result,orders:result.orders.map(r=>r===o?{...r,suspended:suspend}:r)});
   }catch(e){if(e.message==="auth")lock();else say("Could not confirm the change. Refresh the report before retrying.")}
   finally{wait(false)}
 }
 if(!auth)return <main className="pwLogin"><form onSubmit={async e=>{
   e.preventDefault();const f=e.currentTarget;wait(true);say("");
   try{await api("login",{key:f.elements.owner.value.trim()});f.reset();setAuth(true)}
   catch(e){say(e.message==="auth"?"Incorrect owner key.":"Use the secure sign-in at plywave.dev/admin.")}
   finally{wait(false)}
 }}><img width="40" alt="Plywave" src="/mark.svg"/><h1>Owner access</h1><p>Private sales, usage and license reports.</p>
 <label>Admin key<input autoComplete="current-password" name="owner" required type="password" maxLength={128}/></label>
 <button className="btn primary" disabled={busy||auth===null}><LockKeyhole size={15}/> {auth===null?"Checking session…":"Open dashboard"}</button><p role="alert">{note}</p><a href="/">Return to Plywave</a></form></main>;
 const orders=result?.orders||[],usage=imported||result?.usage;
 const {gross,sales,expired,open}=totals(orders);
 const visits=breakdown(usage,"language").reduce((sum,r)=>sum+r[1],0);
 const generations=breakdown(usage,"generation").reduce((sum,r)=>sum+r[1],0);
 const upgrades=orders.filter(o=>o.paid&&o.freeAt>=result.since*1000).length;
 const free=usage?.["download:free"]||0;
 const matches=orders.filter(o=>[o.id,o.plan,o.status,o.language,o.source,o.country,o.suspended?"suspended":""].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <main className="wrap dash pwDesk pwAdmin"><div className="pwHeading"><strong><ShieldCheck size={16}/> Plywave / Owner</strong><button className="btn" onClick={async()=>{try{await api("logout");lock()}catch{say("Sign-out failed. Retry before leaving this browser.")}}}><LogOut size={15}/> Sign out</button></div>
 <div className="pwHeading"><h1>Business overview<span>.</span></h1><div className="pwTabs">{[7,30,90].map(d=><button key={d} disabled={busy} aria-pressed={days===d} onClick={()=>{load(null);range(d)}}>{d} days</button>)}<button aria-label="Refresh report" disabled={busy} onClick={report}><RefreshCw size={15}/></button></div></div>
 <nav className="pwTabs">{["Sales","Acquisition","Usage","Licenses"].map(t=><button key={t} aria-pressed={t===tab} onClick={()=>select(t)}>{t}</button>)}</nav>
 <div role="status">{busy?"Updating from Stripe…":note}</div>
 {result&&<>
 <div className="pwCards">{[["Gross sales",money(gross)],["Paid orders",sales],["Checkout conversion",percent(sales,orders.length)],["Expired checkouts",expired],["Tab visits",usage?visits:"—"],["Visit to paid",percent(sales,visits)],["Generations",usage?generations:"—"],["Open checkouts",open]].map(([label,value])=><article key={label}><small>{label}</small><b>{value}</b></article>)}</div>
 {tab==="Sales"&&<><div className="reportDuo"><Revenue orders={orders} days={days} since={result.since}/><Bars name="Paid orders by plan" rows={["Individual","Lifetime","Team","Pro","Agency"].map(k=>[k,orders.filter(o=>o.paid&&o.plan===k).length])}/></div>
 <article><h2>Checkout outcomes</h2><p>Free kit to paid · {percent(upgrades,free)} · {upgrades} paid orders after a free kit request in the same tab{usage?" / "+free+" requesting tabs":""}</p><p>{orders.length} started · {sales} paid · {expired} expired · {open} open · {orders.length-sales-expired-open} other unpaid</p><p>Abandonment among paid and expired sessions · {percent(expired,sales+expired)}</p></article></>}
 {tab==="Acquisition"&&["source","language","country"].map(k=><article key={k}><h2>{{source:"Directory & referral sales",language:"Languages",country:"Countries"}[k]}</h2><Table kind={k} orders={orders} usage={usage}/></article>)}
 {tab==="Usage"&&<div className="reportDuo">{[["component","Top component views"],["style","Style selections"],["generation","Preview generations"],["source","Traffic sources"],["country","Visitor countries"],["language","Visitor languages"]].map(([key,name])=><Bars key={key} name={name} rows={breakdown(usage,key)}/>)}</div>}
 {tab==="Licenses"&&<article><div className="pwHeading"><h2>Orders & access</h2><input type="search" placeholder="Order ID, plan or status" aria-label="Filter orders" value={query} onChange={e=>search(e.target.value)}/></div>
 <p>Access controls apply to all seats on the order. They don’t affect billing. Stripe verification still checks refunds, disputes and subscription expiry.</p>
 <div className="reportScroll"><table><thead><tr><th>Created</th><th>Stripe session</th><th>Plan</th><th>Value</th><th>Checkout</th><th>Access control</th></tr></thead><tbody>{matches.map(o=><tr key={o.id}><td>{new Date(o.created*1000).toISOString().slice(0,10)}</td><td><button onClick={()=>navigator.clipboard.writeText(o.id).then(()=>say("Order reference copied.")).catch(()=>say(o.id))}>…{o.id.slice(-10)} ↗</button></td><td>{o.plan}</td><td>{money(o.amount)}</td><td>{o.issue||o.status}</td><td>{o.paid?<button disabled={busy} className="btn" onClick={()=>toggle(o)}>{o.suspended?"Restore access":"Suspend access"}</button>:"—"}</td></tr>)}</tbody></table></div>
 {!matches.length&&<p>No matching orders in this period.</p>}</article>}
 <article><h2>Data coverage</h2><p>Initial USD sales grouped by checkout creation day in UTC. Gross excludes renewals and is before fees, disputes and refunds. Open sessions can still convert. Older orders may lack referral or language data.</p>
 <p>{imported?"Using imported events for this period.":usage?"Live traffic counters connected.":"Traffic counters are offline. Import a Vercel runtime log export containing pw.stats events to populate usage and visit conversion."} Visits count once per browser tab per language. Traffic is approximate and may include bots. Free kit conversion uses first requests per tab and same-tab orders in the period. These counts are approximate.</p>
 <label className="btn">Import activity log<input hidden type="file" accept=".log,.txt,.csv,.json,.jsonl,.ndjson" onChange={async e=>{
   const f=e.target.files[0];if(!f)return;e.target.value="";
   if(f.size>30000000)return say("Choose an export under 30 MB.");
   try{const data=readUsage(await f.text(),result.since);if(!Object.keys(data).length)return say("No Plywave events found for the selected dates.");load(data);say("Activity imported locally.")}catch{say("Could not open this file.")}}}/></label>{" "}
 {imported&&<button className="btn" onClick={()=>load(null)}>Clear imported data</button>} <a className="btn" href="https://dashboard.stripe.com/" rel="noreferrer" target="_blank">Stripe <ArrowUpRight size={15}/></a></article>
 </>}
 </main>
}
createRoot(document.getElementById("root")).render(<Admin/>);
