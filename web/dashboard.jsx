import {useState} from "react";
import {ArrowUpRight,Bookmark,Palette,Package,PlugZap,LayoutGrid,Folder,Users,Download,Bell,Check,ChevronRight,Trash2} from "lucide-react";
import {useAccess,Kit,License,request} from "./access.jsx";
import {Hosted} from "./hosted";
import {readSaved} from "./brand-lab";
import {activeKey} from "./brand";
import {looks} from "./looks";
import {downloads} from "./traffic.mjs";
import {Projects,projects} from "./projects.jsx";
import catalog from "./inventory.js";
import {langOf} from "./i18n.js";

function Collections({saved}){
 const [groups,set]=useState(()=>{try{return JSON.parse(localStorage.pwGroups||"[]")}catch{return []}});
 const [selected,select]=useState("");
 const group=groups.find(g=>g.id===selected);
 const items=catalog.filter(i=>saved.includes(i.name));
 function commit(data){
   try{localStorage.pwGroups=JSON.stringify(data);set(data)}catch{alert("Unable to save collection.")}
 }
 return <><div className="pwHeading"><h2>My collections</h2><button className="btn" onClick={()=>{
   const name=prompt("Collection name")?.trim().slice(0,50);if(!name)return;
   const id=crypto.randomUUID();commit([...groups,{name,id,ids:[]}]);select(id);
 }}>+ New collection</button></div>
 <p>Bookmark items in the library. Choose a collection to add or remove bookmarks.</p>
 <div className="pwTabs"><button aria-pressed={!group} onClick={()=>select("")}>All saved · {saved.length}</button>
 {groups.map(g=><button key={g.id} translate="no" aria-pressed={g.id===selected} onClick={()=>select(g.id)}>{g.name} · {g.ids.filter(n=>saved.includes(n)).length}</button>)}</div>
 {group&&<button className="btn" onClick={()=>{if(confirm("Delete this collection? Your bookmarks will stay saved.")){commit(groups.filter(g=>g!==group));select("")}}}><Trash2 size={14}/> Delete collection</button>}
 {[...items].sort((a,b)=>group?Number(group.ids.includes(b.name))-Number(group.ids.includes(a.name)):0).map(i=><div className="pwLine" key={i.name}><a href={i.path}>{i.title} <ArrowUpRight size={14}/></a>
 {group?<button className="btn" aria-pressed={group.ids.includes(i.name)} onClick={()=>commit(groups.map(g=>g!==group?g:{...g,ids:g.ids.includes(i.name)?g.ids.filter(n=>n!==i.name):[...g.ids,i.name]}))}>{group.ids.includes(i.name)?"✓ Included":"+ Add"}</button>:<small>{i.section}</small>}</div>)}
 <a href="/account/saved" className="btn">Open my library</a> <a className="btn" href="/components">Browse components</a></>
}

function Team({Clip}){
 const [message,say]=useState(""),[code,reveal]=useState(null),[busy,wait]=useState(false);
 async function seat(n,rotate){
   if(rotate&&!confirm("Replace the access code for seat "+n+"? The previous code stops working. Issued MCP tokens may remain valid for up to an hour."))return;
   wait(true);say("");reveal(null);
   try{
     const value=rotate?(await request("rotate",{seat:n})).code:(await request("codes",{})).codes.find(([id])=>n===id)[1];
     reveal({n,value});
   }catch{say("Could not load this seat. Refresh and check your access codes before retrying.")}
   finally{wait(false)}
 }
 return <><h2>Team seats</h2><p>Seat 1 is yours. Open a draft in your email app, then share the seat code privately. Replace a code before reassigning a seat.</p>
 {[2,3,4,5].map(n=><div key={n} className="pwLine"><strong>Seat {n}</strong><div>
 <a className="btn" href={"mailto:?subject=Join%20Plywave&body="+encodeURIComponent("You have been invited to Plywave as seat "+n+". Visit https://plywave.dev/account and choose Billing to restore access. I will share your access code separately.")}>Draft invite</a>{" "}
 <button className="btn" disabled={busy} onClick={()=>code?.n===n?reveal(null):seat(n,false)}>{code?.n===n?"Hide":"Show code"}</button>{" "}
 <button className="btn" disabled={busy} onClick={()=>seat(n,true)}>Replace code</button></div>
 {code?.n===n&&<div><code>{code.value}</code> <Clip value={code.value}>Copy code</Clip></div>}</div>)}
 <p role="status">{message}</p></>
}
const updates=[
 ["December 2026","Workspace & reporting","Save a project from Builder or Playground, organize bookmarks into collections and manage team seats."],
 ["December 2026","16 languages","Search the catalog in your language and generate localized previews using MCP."]];
const tabs=[["Overview",LayoutGrid],["Projects",Folder],["Library",Bookmark],["Designs",Palette],["Downloads",Download],["AI & MCP",PlugZap],["Billing",Package],["Team",Users],["Updates",Bell]];
export function Dashboard({saved,active,setActive,look,change,Clip}){
 const {ready,plan,purchase,seat,periodEnd,canceling}=useAccess();
 const [designs]=useState(readSaved);
 const [notice,say]=useState(""),[tab,select]=useState("Overview");
 const team=plan==="Team"||plan==="Agency";
 const files=downloads(),list=projects();
 const [unread,mark]=useState(()=>localStorage.pwNews!=="workspace-1");
 function go(name){
   say("");select(name);
   if(name==="Updates"){localStorage.pwNews="workspace-1";mark(false)}
 }
 function apply(d){
   try{
     if(d)localStorage.setItem(activeKey,JSON.stringify(d));else localStorage.removeItem(activeKey);
     setActive(d);if(d)change(d.look);say(d?"Applied "+d.name+" to matching previews.":"Restored default styles.");
   }catch{say("Could not save this design.")}
 }
 const title=plan||(ready===undefined?"Checking access…":ready?"Free kit":"Access unavailable");
 const description=team?(seat===1?"Team owner · 5 seats":"Team member · Seat "+seat):plan==="Individual"?(canceling?"Access ends ":"Annual renewal ")+(periodEnd?new Date(periodEnd*1000).toLocaleDateString():""):plan?"Lifetime license":"Six controls, three styles and the local MCP kit.";
 const membership=<div className="pwMembership"><div><small>YOUR LICENSE</small><h2>{title}</h2><p>{description}</p></div><div><Kit className="btn primary"/> <button className="btn" onClick={()=>go("Billing")}>{plan?"Manage license":"Restore access"}</button></div></div>;
 return <main className="wrap dash pwDesk">
 <div className="pwHeading"><h1>Dashboard<span>.</span></h1><button className="btn" onClick={()=>go("Updates")}><Bell size={16}/>{unread?"New updates":"Updates"}</button></div>
 <nav className="pwTabs" aria-label="Workspace">{tabs.filter(([t])=>t!=="Team"||team&&seat===1).map(([t,Icon])=><button key={t} aria-pressed={tab===t} onClick={()=>go(t)}><Icon size={15}/>{t}</button>)}</nav>
 {tab==="Overview"?<>{membership}<div className="pwCards">{[["Projects",list.length,Folder],["Library",saved.length,Bookmark],["Designs",designs.length,Palette],["Downloads",files.length,Download]].map(([t,n,Icon])=><button key={t} onClick={()=>go(t)}><Icon size={19}/><b>{n}</b>{t}<ChevronRight size={16}/></button>)}</div>
 <div className="dashGrid"><section><h2>Continue building</h2><p>Projects, bookmarks, designs and download history stay in this browser.</p>
 {list.slice(0,3).map(p=><button key={p.id} className="pwLine" onClick={()=>go("Projects")}><span translate="no">{p.project.name}</span><ChevronRight size={15}/></button>)}
 <a className="btn" href="/playground">AI Playground <ArrowUpRight size={15}/></a>{" "}<a className="btn" href="/builder">Page builder</a></section>
 <section><h2><PlugZap/> AI &amp; MCP</h2><p>Connect an editor, test the server or create a temporary token for your paid seat.</p><button className="btn" onClick={()=>go("AI & MCP")}>Manage connections</button></section></div></>:
 <section className="pwModule" key={tab}>
 {tab==="Projects"&&<Projects/>}
 {tab==="Library"&&<Collections saved={saved}/>}
 {tab==="Designs"&&<><h2>Design systems</h2><p>Apply a saved design to matching previews across the library.</p>{designs.map(d=>{
 const selected=look===d.look&&JSON.stringify(active)===JSON.stringify(d);
 return <button className="dashChoice" key={d.name} aria-pressed={selected} onClick={()=>apply(selected?null:d)}><i style={{background:d.accent||"var(--orange)"}}/><span translate="no">{d.name} <small>{looks.find(([id])=>id===d.look)?.[1]}</small></span>{selected?<><Check size={14}/> Reset</>:"Apply"}</button>
 })}<a href="/styles/compare" className="btn">Customize designs</a></>}
 {tab==="Downloads"&&<><div className="pwHeading"><h2>Download history</h2><Kit/></div><p>Last 40 downloads requested in this browser. Your browser controls whether each file is saved.</p>{files.map((f,i)=><div key={i} className="pwLine"><span translate="no">{f.name}</span><small>{new Date(f.at).toLocaleString()}</small></div>)}{!files.length&&<p>No downloads requested yet.</p>}</>}
 {tab==="AI & MCP"&&<Hosted dashboard Clip={Clip}/>}
 {tab==="Billing"&&<><h2>{title}</h2><p>{description}</p>{purchase&&<p>Initial payment · ${purchase.amount/100} USD · {new Date(purchase.created*1000).toLocaleDateString()}</p>}
 {seat===1&&<button className="btn" onClick={async()=>{try{location.assign((await request("portal",{language:langOf(location.pathname)})).url)}catch{say("Stripe billing or receipt unavailable. Contact hello@plywave.dev for help.")}}}>{plan==="Individual"?"Manage Stripe billing":"Open Stripe receipt"} <ArrowUpRight size={15}/></button>}
 {!plan&&<a className="btn" href="/pricing">Compare plans</a>}<License dashboard/></>}
 {tab==="Team"&&team&&seat===1&&<Team Clip={Clip}/>}
 {tab==="Updates"&&<><h2>Product updates</h2>{updates.map(([date,name,body])=><article key={name}><p>{date}</p><h3>{name}</h3><p>{body}</p></article>)}<a href="/docs/changelog" className="btn">Changelog</a></>}
 <div role="status">{notice}</div></section>}
 </main>
}
