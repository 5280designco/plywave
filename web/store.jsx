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
            <p>{p.intro}</p><small>Planned price · ${p.price}</small>
          </div>
        </a>)}
    </div>
  </section>
}
export function Templates(){
  return <main className="wrap shopPage">
    <h1>Application templates</h1>
    <p>Try the free CRM starter today. Explore the building blocks for five planned React templates below.</p>
    <a className="btn primary" href="/templates/plywave-crm">Open free CRM <ArrowRight/></a>
    <Collection/>
  </main>
}
export function Product({product:p,look,change}){
  const [id,select]=useState(p.views[0]), [wide,expand]=useState(false);
  const style=look||p.style;
  return <main className="wrap shopPage">
    <a className="backStore" href="/templates">← All templates</a>
    <div className="storeTitle"><h1>{p.name}</h1><span>Planned template</span></div>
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
        <div className="demoNote">These are free screen demos with sample data. The full template is planned. <a href={item(id).path}>View free source <ArrowUpRight size={15}/></a></div>
      </div>
      <aside className="buyPanel">
        <div className="overline">Planned standalone price</div><strong>${p.price}</strong> one time
        <p>For {p.audience.toLowerCase()}. Also planned for Pro and Agency.</p>
        <h2>Planned pages</h2>
        {p.pages.map(v=><div className="planFeature" key={v}><span/> {v}</div>)}
        <a href="/pricing" className="btn primary">Compare plans <ArrowRight/></a>
        <small>Preview only. Sales haven’t opened.</small>
      </aside>
    </div>
    <div className="storeDetails">
      <div><h2>Planned deliverables</h2><p>Editable React and TypeScript source, responsive page layouts, CSS style presets, sample data and setup instructions. Backend services and live integrations are outside the template scope.</p></div>
      <div><h2>Explore another template</h2>{products.filter(v=>v!==p).map(v=><a key={v.slug} href={path(v)}>{v.name} <ArrowUpRight size={16}/></a>)}</div>
    </div>
  </main>
}
const plans=[
  ["Free",0,"Start building today.",["126 React components","25 blocks and 16 screens","All 20 styles and CSS source","Local registry and MIT license"]],
  ["Pro",99,"For individual developers.",["Everything in Free","All five premium templates","New premium blocks and components","Advanced theme and project exports","One developer seat"]],
  ["Agency",249,"For teams building client projects.",["Everything in Pro","Five developer seats","Shared team projects","White-label client previews","Priority support"]]
];
export function Pricing(){
  return <main className="wrap shopPage pricePage">
    <h1>Choose your <span>plan.</span></h1>
    <p>The open-source kit is available now. Pro and Agency show proposed launch prices and features. No payments are being taken.</p>
    <div className="planGrid">
      {plans.map(([name,cost,desc,features])=><section key={name} className="buyPanel">
        <div className="between"><h2>{name}</h2><span className="planStatus">{cost?"Planned":"Available"}</span></div>
        <p>{desc}</p><div><strong>${cost}</strong> {cost?"one time":"forever"}</div>
        <div className="features">{features.map(v=><div className="planFeature" key={v}>{cost?<span/>:<Check size={15}/>} {v}</div>)}</div>
        {cost?<a href={name==="Pro"?"/templates":"/templates/sales-suite"} className={name==="Pro"?"btn primary":"btn"}>{name==="Pro"?"Preview templates":"Preview Sales CRM"} <ArrowRight/></a>:<a href="/plywave-kit.zip" className="btn" download>Download free kit <Download/></a>}
      </section>)}
    </div>
    <section className="storeFAQ"><h2>Before you choose</h2>
      {[
        ["Can I buy a single template?","Individual frontend templates are planned at $69–$89 each. Explore the demos now. Purchases and preorders are closed."],
        ["Will I have to renew?","The proposed paid plans include ongoing use of the purchased version and 12 months of updates. Future updates after that would be optional."],
        ["Can I use the free kit for client work?","Yes. Keep the included MIT copyright and license notices and review the third-party notices. Final premium terms will be published before sales open."],
        ["What can I download today?","The free kit includes the current component, block and screen source, style presets and local registry. The planned premium templates are separate products."]
      ].map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={17}/></summary><p>{a}</p></details>)}
      <a href="/licensing">Licensing</a> · <a href="/refund">Refund policy</a>
    </section>
  </main>
}
