import {useState} from "react";
import {ArrowUpRight,Bookmark,Palette,Package,ChevronDown,PlugZap} from "lucide-react";
import {useAccess,Kit,License} from "./access.jsx";
import {Hosted} from "./hosted";
import {readSaved} from "./brand-lab";
import {activeKey} from "./brand";
import {looks} from "./looks";

export function Dashboard({saved,active,setActive,look,change,Clip}){
  const {ready,plan,purchase,seat}=useAccess();
  const [designs]=useState(readSaved);
  const [notice,say]=useState("");
  const team=plan==="Team"||plan==="Agency";
  function apply(design){
    try{
      if(design)localStorage.setItem(activeKey,JSON.stringify(design));
      else localStorage.removeItem(activeKey);
      setActive(design);
      if(design)change(design.look);
      say(design?"Applied "+design.name+" to matching library previews.":"Restored library defaults.");
    }catch{say("Unable to save this selection in your browser.")}
  }
  return <main className="wrap dash">
    <h1>Dashboard<span>.</span></h1>
    <div className="dashGrid">
      <section className="dashKit">
        <h2><Package/> {plan|| (ready===undefined?"Checking access…":"Free kit")}</h2>
        {plan?<p>{team?(seat===1?"Team owner · 5 seats":"Team member · Seat "+seat):plan==="Individual"?"Annual license":"Lifetime license"}
          {purchase&&<> · ${purchase.amount/100} USD at checkout {purchase.created&&<>on {new Date(purchase.created*1000).toLocaleDateString()}</>}</>}</p>
          :<p>Six components, three styles and a local MCP server.</p>}
        <Kit className="btn primary"/>{" "}
        {plan?<a className="btn" href="/docs/ai">AI setup guide</a>:<a className="btn" href="/pricing">Compare plans</a>}
        <License dashboard/>
      </section>
      <section>
        <h2><Bookmark/> Saved items · {saved.length}</h2>
        <p>Bookmarks, notes and designs stay in this browser.</p>
        <a className="btn" href="/account/saved">Open my library <ArrowUpRight size={16}/></a>
        <h2 className="dashDesigns"><Palette/> Designs · {designs.length}</h2>
        {designs.map(d=>{
          const selected=look===d.look&&JSON.stringify(active)===JSON.stringify(d);
          return <button className="dashChoice" key={d.name} aria-pressed={selected} onClick={()=>apply(selected?null:d)}>
            <i style={{background:d.accent||"var(--orange)"}}/><span>{d.name} <small>{looks.find(([id])=>id===d.look)?.[1]}</small></span>
            {selected?"Reset":"Apply"}
          </button>
        })}
        <div role="status">{notice}</div>
        <a className="btn" href="/styles/compare">{designs.length?"Manage designs":"Create a design"} <ArrowUpRight size={16}/></a>
      </section>
    </div>
    <details>
      <summary><PlugZap/> AI &amp; MCP connections <ChevronDown/></summary>
      <p>Configure your editor, test the hosted server or generate a temporary token for a paid seat.</p>
      <Hosted dashboard Clip={Clip}/>
    </details>
  </main>
}
