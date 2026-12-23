import {useState} from "react";
import {ArrowUpRight,ArrowRight} from "lucide-react";
import {comparisons} from "./comparisons";
import {plans,freeItems,freeLooks} from "./access.js";
import {looks} from "./looks";

function Costs(){
  const [years,setYears]=useState(2);
  const annual=years*plans.Individual/100,lifetime=plans.Lifetime/100;
  return <section className="cmpCost">
    <div><h2>What would Plywave cost?</h2>
      <p>One developer at today’s prices, before taxes. Try six controls and three styles free.</p>
      <div className="agentClients" role="group" aria-label="Years of access">{[1,2,3,5].map(n=>
        <button key={n} aria-pressed={n===years} onClick={()=>setYears(n)}>{n} {n===1?"year":"years"}</button>)}</div>
    </div>
    <div aria-live="polite">
      <div className="between"><span>Individual · ${plans.Individual/100}/year</span><strong>${annual}</strong></div>
      <div className="between"><span>Lifetime · one payment</span><strong>${lifetime}</strong></div>
      <p>{annual<lifetime?"Individual":"Lifetime"} costs ${Math.abs(annual-lifetime)} less over {years} {years===1?"year":"years"}.</p>
      <a className="btn primary" href="/pricing">View plans <ArrowRight size={16}/></a>
    </div>
  </section>
}
function Options({current}){
  return <div className="cmpOptions">{Object.entries(comparisons).filter(([url])=>url!==current).map(([url,c])=>
    <a key={url} href={url}>
      <small>{c.topic}</small>
      <h2>Plywave vs {c.name} <ArrowUpRight size={19}/></h2>
      {!current&&<p>{c.choice}</p>}
    </a>)}</div>
}
export function Comparison({path,demos}){
  const c=comparisons[path];
  const [style,choose]=useState(c?.look);
  if(!c)return <main className="wrap aiGuide cmp">
    <a href="/components" className="guideKicker">React library</a>
    <h1>Compare React UI libraries<span>.</span></h1>
    <p>Choose a project, try a live Plywave example and use the same task to evaluate both libraries.</p>
    <Options/><Costs/>
  </main>
  const free=freeItems.includes(c.demo)&&freeLooks.includes(style);
  return <main className="wrap aiGuide cmp">
    <div className="guideSplit">
      <section><a className="guideKicker" href="/compare">← All comparisons</a>
        <h1>Plywave vs {c.name}<span>.</span></h1>
        <p>{c.choice}</p>
        <a href={"/components/"+c.demo} className="btn primary">Explore {c.demo.replaceAll("-"," ")} <ArrowRight size={16}/></a>{" "}
        <a href="/builder" className="btn">Open Builder</a>
      </section>
      <section className="guideDemo">
        <div className="pw-stage play" data-ply={style}>{demos[c.demo]}</div>
        <label className="cmpSelect">Plywave preview
          <select aria-label="Plywave preview style" value={style} onChange={e=>choose(e.target.value)}>
            {looks.map(([id,label])=><option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <small aria-live="polite">{free?"Included in the free kit":"Free preview · Paid kit for this combination"}</small>
      </section>
    </div>
    <h2 className="cmpTopic">{c.topic}</h2>
    <table><thead><tr><th scope="col">Decision</th><th scope="col">{c.name}</th><th scope="col">Plywave</th></tr></thead>
      <tbody>{c.rows.map(([key,other,ply])=><tr key={key}><th scope="row">{key}</th><td>{other}</td><td>{ply}</td></tr>)}</tbody>
    </table>
    <div className="cmpSources">Official references {Object.entries(c.sources).map(([name,url])=>
      <a key={url} href={url} target="_blank" rel="noopener noreferrer">{name} ↗</a>)}</div>
    <section className="connectionCard">
      <h2>Try the same task in both libraries</h2>
      <p>{c.test}</p>
      <a className="btn" href="/styles/compare">Compare Plywave styles</a>{" "}
      <a className="btn" href="/docs/ai">Connect AI &amp; MCP</a>
    </section>
    <Costs/>
    <h2>More comparisons</h2>
    <Options current={path}/>
  </main>
}
