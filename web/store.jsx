import {Kit,Checkout,License,useAccess} from "./access.jsx";
import {plans as prices} from "./access.js";
import {useState} from "react";
import {ArrowRight,ArrowUpRight,Check,ChevronDown,Download,Maximize2,Minimize2} from "lucide-react";
import {products} from "./products";
import {looks} from "./studio";
import catalog,{totals} from "./inventory.js";
import Workspace from "../starters/Workspace";
const item=id=>catalog.find(i=>i.name===id);
const path=p=>"/templates/"+p.slug;

function Sample({id}){
  return <Workspace view={id} title={item(id).title}/>;
}
export function Collection({home=false}){
  return <section className="collection">
    <div className="between"><h2>Premium previews</h2>
      <a href={home?"/templates":"/pricing"}>{home?"All templates":"Compare plans"} <ArrowRight size={16}/></a>
    </div>
    <div className="storeTiles">
      {products.slice(0,home?3:products.length).map(p=>
        <a className="productTile" key={p.slug} href={path(p)}>
          <div className="pw-stage cover" data-ply={p.style} inert={true} aria-hidden="true"><Sample id={p.views[0]}/></div>
          <div className="tileInfo">
            <div className="between"><h3>{p.name}</h3><ArrowUpRight size={18}/></div>
            <p>{p.intro}</p><small>All paid plans</small>
          </div>
        </a>)}
    </div>
  </section>
}
export function Templates(){
  return <main className="wrap shopPage">
    <h1>Application templates</h1>
    <p>Explore five interactive React starters. Get the editable templates with any paid plan.</p>
    <a className="btn primary" href="/templates/plywave-crm">Preview CRM <ArrowRight/></a>
    <Collection/>
  </main>
}
export function Product({product:p,look,change}){
  const [id,select]=useState(p.views[0]), [wide,expand]=useState(false);
  const style=look||p.style;
  return <main className="wrap shopPage">
    <a className="backStore" href="/templates">← All templates</a>
    <div className="storeTitle"><h1>{p.name}</h1><span>Pro template</span></div>
    <p>{p.intro}</p>
    <div className={'storeLayout'+(wide?' expanded':'')}>
      <div className="tryBox">
        <div className="tryTools">
          <label>Style <select aria-label="Template style" value={style} onChange={e=>change(e.target.value)}>
            {looks.map(([v,n])=><option key={v} value={v}>{n}</option>)}
          </select></label>
          <button aria-pressed={wide} onClick={()=>expand(!wide)}>{wide?<Minimize2 size={16}/>:<Maximize2 size={16}/>}{wide?'Collapse':'Expand'}</button>
        </div>
        <div className="tryStage pw-stage" data-ply={style}><Sample key={id} id={id}/></div>
        <div className="tryTools viewChoices">{p.views.map(v=><button key={v} aria-pressed={id===v} onClick={()=>select(v)}>{item(v).title}</button>)}</div>
        <div className="demoNote">Interactive preview with sample data. <a href={item(id).path}>Explore screen <ArrowUpRight size={15}/></a></div>
      </div>
      <aside className="buyPanel">
        <div className="overline">All paid plans</div><strong>${prices.Individual/100}</strong> per year
        <p>Get all five templates and the complete library.</p>
        <h2>Included views</h2>
        {p.views.map(v=><div className="planFeature" key={v}><span/> {item(v).title}</div>)}
        <Kit premium/>
      </aside>
    </div>
    <div className="storeDetails">
      <div><h2>Inside the kit</h2><p>Editable React and TypeScript source, responsive page layouts, CSS style presets, sample data and setup instructions. Backend services and live integrations are outside the template scope.</p></div>
      <div><h2>Explore another template</h2>{products.filter(v=>v!==p).map(v=><a key={v.slug} href={path(v)}>{v.name} <ArrowUpRight size={16}/></a>)}</div>
    </div>
  </main>
}
const plans=[
  ["Free",0,"Try every design.",["All 30 live previews","Plywave, Minimal and Terminal CSS","Six React controls","Hosted MCP and local kit"]],
  ["Individual",prices.Individual/100,"One developer, billed annually.",["All 30 CSS styles",`${totals.Components} components, ${totals.Blocks} block entries and ${totals.Screens} screens`,"Hosted and local MCP access","Five React starter templates","Builder exports and full source"]],
  ["Lifetime",prices.Lifetime/100,"One developer, lifetime access.",["Everything in Individual","Lifetime downloads","Future library updates","No renewal fees"]],
  ["Team",prices.Team/100,"Lifetime access for five.",["Everything in Lifetime","Five developer seats","Separate access codes","Client projects"]]
];
export function Pricing(){
  const {plan,ready}=useAccess();
  return <main className="wrap shopPage pricePage">
    <h1>Choose your plan.</h1>
    <p>Preview all 30 styles for free. Get the complete library with annual or lifetime access.</p>
    {ready===false&&<p role="status">Paid checkout is currently unavailable. Free downloads and previews are open.</p>}
    {plan&&<License/>}
    <p><a href="/docs/ai">Set up AI &amp; MCP</a> with any plan. Login and Sign in share source. The screens use a shared workspace starter.</p>
    <p><a href="/compare">Compare Plywave with other React UI libraries ↗</a></p>
    <div className="planGrid">
      {plans.map(([name,cost,desc,features])=><section key={name} className="buyPanel">
        <div className="between"><h2>{name}</h2>{(plan||"Free")===name&&<span className="planStatus">Current plan</span>}</div>
        <p>{desc}</p><div><strong>${cost}</strong> {name==="Individual"?"per year":cost?"one time":"forever"}</div>
        <div className="features">{features.map(v=><div className="planFeature" key={v}><Check size={15}/> {v==="Plywave, Minimal and Terminal CSS"?<span translate="no">Plywave, Minimal, Terminal CSS</span>:v}</div>)}</div>
        {cost?<Checkout plan={name}/>:<a href="/plywave-free.zip" className="btn" download>Download free kit <Download/></a>}
      </section>)}
    </div>
    {!plan&&<License/>}
    <section className="storeFAQ"><h2>Before you choose</h2>
      {[
        ["Which components are free?","Button, Input, Checkbox, Switch, Slider and Badge. Choose Free collection to see the source."],
        ["Will I have to renew?","Individual renews automatically at $99 per year until canceled. Cancel on this page and keep access through the paid year. Lifetime and Team are one-time purchases. All prices are in USD."],
        ["How do I restore access?","Save your code on this page after checkout. Enter it here on another device. Team owners receive four additional codes for their team."],
        ["Can I use the library for clients?","Yes. Keep the included MIT copyright and license notices. Seats apply to hosted downloads and exports."]
      ].map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={17}/></summary><p>{a}</p></details>)}
      <a href="/licensing">Licensing</a> · <a href="/refund">Refund policy</a>
    </section>
  </main>
}
