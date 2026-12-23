import {useState} from "react";
import {ArrowUpRight} from "lucide-react";
import {guides} from "./guides.js";
import {Hosted} from "./hosted";
import {looks} from "./looks.js";
import {freeLooks} from "./access.js";

export function GuideLinks({current}){
  return <div role="navigation" className="guideLinks" aria-label="AI implementation guides">
    {Object.entries(guides).filter(([path])=>path!==current).map(([path,g])=>
      <a href={path} key={path}>{g.title}<ArrowUpRight size={16}/></a>)}
  </div>
}
export function Guide({path,Clip,demos}){
  const g=guides[path];
  const [style,set]=useState(g.style);
  const prompt="Use Plywave MCP. Find "+g.demo+" with search_components, inspect its source with get_component and retrieve get_design_rules for "+style+". "+g.task;
  return <main className="wrap aiGuide">
    <div className="guideSplit">
      <section>
        <a className="guideKicker" href="/docs/ai">AI &amp; MCP / {g.label}</a>
        <h1>{g.title}<span>.</span></h1>
        <p>{g.intro}</p>
        <button className="btn primary" onClick={()=>document.getElementById("connect").focus()}>Connect {g.client||"your editor"}</button>{" "}
        <a className="btn" href={g.demo==="button"?"/playground":"/components/"+g.demo}>{g.demo==="button"?"Try AI Playground":"Explore the "+g.demo}</a>
      </section>
      <section className="guideDemo" aria-label="Interactive React preview">
        <div data-ply={style} className="pw-stage play">{demos[g.demo]}</div>
        <div className="agentClients" role="group" aria-label="Preview style">
          {looks.filter(([id])=>freeLooks.includes(id)).map(([id,label])=>
            <button key={id} aria-pressed={style===id} onClick={()=>set(id)}>{label}</button>)}
        </div>
      </section>
    </div>
    <section id="connect" tabIndex={-1}>
      <h2>{g.client?"Set up "+g.client+" with Plywave":"From preview to project"}</h2>
      <div className="guideSteps">{g.steps.map(([title,body],i)=>
        <article key={title}><h3><span>0{i+1}</span> {title}</h3><p>{body}</p></article>)}</div>
    </section>
    <div className="guideSplit guideBody">
      <Hosted Clip={Clip} editor={g.client} compact/>
      <aside className="connectionCard">
        <h2>Try this prompt</h2>
        <p aria-live="polite">{prompt}</p>
        <Clip value={prompt}>Copy prompt</Clip>
        <p>Start free with six components and three styles. Paid plans include all 30 styles.</p>
        <a className="btn" href="/pricing">Compare plans</a>{" "}
        <a className="btn" href="/account">Manage access</a>
      </aside>
    </div>
    <h2>More AI guides</h2>
    <GuideLinks current={path}/>
  </main>
}
