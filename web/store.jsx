import {Kit,Checkout,License,useAccess} from "./access.jsx";
import {plans as prices} from "./access.js";
import {useState} from "react";
import {ArrowRight,ArrowUpRight,Check,ChevronDown,Download,Maximize2,Minimize2} from "lucide-react";
import {products} from "./products";
import {looks} from "./studio";
import catalog from "./catalog.json";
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
            <p>{p.intro}</p><small>Included with Pro</small>
          </div>
        </a>)}
    </div>
  </section>
}
export function Templates(){
  return <main className="wrap shopPage">
    <h1>Application templates</h1>
    <p>Explore five interactive React starters. Get the editable templates with Pro or Agency.</p>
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
        <div className="overline">Included with Pro</div><strong>$99</strong> one time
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
  ["Free",0,"Try every design.",["All 30 live previews","Plywave, Minimal and Terminal CSS","Six React controls","Local installer"]],
  ["Pro",prices.Pro/100,"For one developer.",["All 30 CSS styles","271 components, 142 blocks and 16 screens","Five React starter templates","Builder exports and full source"]],
  ["Agency",prices.Agency/100,"For teams.",["Everything in Pro","Five developer seats","Individual access codes","Client projects"]]
];
export function Pricing(){
  const {plan,ready}=useAccess();
  return <main className="wrap shopPage pricePage">
    <h1>Choose your <span>plan.</span></h1>
    <p>Preview everything for free. Pay once to download the complete library.</p>
    {ready===false&&<p role="status">Paid checkout is currently unavailable. Free downloads and previews are open.</p>}
    {plan&&<License/>}
    <div className="planGrid">
      {plans.map(([name,cost,desc,features])=><section key={name} className="buyPanel">
        <div className="between"><h2>{name}</h2>{(plan||"Free")===name&&<span className="planStatus">Current plan</span>}</div>
        <p>{desc}</p><div><strong>${cost}</strong> {cost?"one time":"forever"}</div>
        <div className="features">{features.map(v=><div className="planFeature" key={v}><Check size={15}/> {v}</div>)}</div>
        {cost?<Checkout plan={name}/>:<a href="/plywave-free.zip" className="btn" download>Download free kit <Download/></a>}
      </section>)}
    </div>
    {!plan&&<License/>}
    <section className="storeFAQ"><h2>Before you choose</h2>
      {[
        ["Which components are free?","Button, Input, Checkbox, Switch, Slider and Badge. Choose Free collection to see the source."],
        ["Will I have to renew?","No. Both plans are one-time purchases in US dollars."],
        ["How do I restore access?","Save your code on this page after checkout. Enter it here on another device. Agency owners receive four additional codes for their team."],
        ["Can I use the library for clients?","Yes. Keep the included MIT copyright and license notices. Seats apply to hosted downloads and exports."]
      ].map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={17}/></summary><p>{a}</p></details>)}
      <a href="/licensing">Licensing</a> · <a href="/refund">Refund policy</a>
    </section>
  </main>
}
