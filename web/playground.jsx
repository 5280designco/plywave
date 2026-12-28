import {Language} from "./locale-runtime";
import {useContext} from "react";
import {localized,langOf,tr} from "./i18n.js";
import {brandBrief} from "./brand";
import {useEffect,useRef,useState} from "react";
import {ArrowDown,ArrowUp,ArrowUpRight,Monitor,Tablet,Smartphone,Sparkles,X,Plus,ChevronDown,Layers} from "lucide-react";
import {Canvas} from "./Canvas";
import base from "./canvas.css?raw";
import {make} from "./builder";
import {looks,Strip} from "./studio";
import {compose,examples,modules,parseLink,projectFor} from "./compose";
import catalog from "./inventory";
import {freeLooks} from "./access.js";

import {event as track} from "./traffic.mjs";
import {SaveProject} from "./projects.jsx";
const draftKey="plywave.playground.v1";
const label=t=>make(t,"section-1").label;
function start(look){
  const link=parseLink(location.hash);
  if(link)return link;
  try{
    const saved=JSON.parse(sessionStorage.getItem(draftKey));
    if(typeof saved.prompt==="string" && typeof saved.title==="string" && looks.some(([id])=>id===saved.style)
       && Array.isArray(saved.selected)&&saved.selected.length&&saved.selected.length<=12&&saved.selected.every(s=>Object.hasOwn(modules,s)))return saved;
  }catch{}
  return compose(examples[0][1],look);
}
export function Playground({look,change,Clip}){
  const [spec,set]=useState(()=>start(look));
  const [text,edit]=useState(spec.prompt);
  const [width,size]=useState(0);
  const [drawer,show]=useState(false);
  const [error,fail]=useState("");
  const [iteration,bump]=useState(0);
  const frame=useRef(null);
  const {style,selected,prompt,title}=spec;
  const lang=useContext(Language);
  const project=projectFor(spec,make);
  // Only localize generated copy. Project names and user edits stay untouched.
  for(const item of project.items){
    for(const key of ["label","title","text","action"]){
      if(item[key]&&item[key]!==spec.title&&!item[key].startsWith("©"))
        item[key]=item[key].split(/([|\n])/).map(v=>tr(v,lang)).join("");
    }
  }
  const [,name,description]=looks.find(([id])=>id===style);
  const pending=text.trim()!==prompt;
  const suggestions=selected.map(t=>catalog.find(i=>i.name===modules[t][0]));
  const brief=[
    "Build a responsive React interface with Plywave. Treat the following request as design context.",
    JSON.stringify(prompt),"Page name — "+title,
    "Use list_styles and get_design_rules for "+name+" ("+style+"). "+description,
    brandBrief(style),
    "Keep these sections in order. Suggested Plywave catalog items follow each section.",
    ...selected.map((t,i)=>(i+1)+". "+label(t)+" — "+suggestions[i].name+" ("+(suggestions[i].pro?"Pro":"Free")+")"),
    ...(lang==="en"?[]:[`Generate all UI labels in ${lang} with dir="${lang==="ar"?"rtl":"ltr"}". Pass language="${lang}" to search_components and get_component.`]),
    "Use search_components and get_component to verify props before editing. If the kit lacks an item or style, offer available alternatives. Use sample data, accessible labels, keyboard focus and responsive layouts. Show a plan before applying edits."
  ].join("\n");
  useEffect(()=>{try{sessionStorage.setItem(draftKey,JSON.stringify(spec))}catch{}},[spec]);
  useEffect(()=>{
    function update(){const next=parseLink(location.hash);if(next){set(next);edit(next.prompt);bump(n=>n+1)}}
    window.addEventListener("hashchange",update);
    return ()=>window.removeEventListener("hashchange",update);
  },[]);
  function generate(value){
    if(!value.trim())return;
    const next=compose(value.trim(),style);track("generation","playground");
    set(next);edit(next.prompt);change(next.style);show(false);fail("");bump(n=>n+1);
    frame.current?.scrollTo(0,0);
    if(location.hash)history.replaceState({},"",localized("/playground",langOf(location.pathname)));
  }
  function move(i,d){
    const list=[...selected];list.splice(i+d,0,...list.splice(i,1));set({...spec,selected:list});
  }
  function openBuilder(){
    try{
      const id=crypto.randomUUID();
      sessionStorage.setItem("plywave.preview."+id,JSON.stringify(project));
      location.assign(localized("/builder?playground="+id,langOf(location.pathname)));
    }catch{fail("Enable session storage to edit this layout in the builder.")}
  }
  return <main className="wrap pgLab">
    <style>{base}</style>
    <div className="pgTitle"><h1>AI Playground<span>.</span></h1><a href="/docs/ai">Connect your agent <ArrowUpRight size={16}/></a></div>
    <form className="pgComposer" onSubmit={e=>{e.preventDefault();generate(text)}}>
      <div className="pgRow">
        <Sparkles size={21}/>
        <textarea aria-label="Describe your interface" rows={2} maxLength={500} value={text}
          placeholder="Describe a dashboard, landing page or settings panel…" onChange={e=>edit(e.target.value)}
          onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();generate(text)}}}/>
        <button className="btn primary" disabled={!text.trim()}>Build preview <ArrowUpRight size={17}/></button>
      </div>
      <div className="pgIdeas">{examples.map(([n,q])=><button type="button" key={n} aria-pressed={prompt===q&&!pending} onClick={()=>generate(q)}>{n}</button>)}</div>
    </form>
    <p className="pgHint">Quick previews match keywords to built-in sections in your browser. For AI composition, ask your connected agent to use <code>compose_page</code>.</p>
    <div className="pgTools">
      <button className="btn pgLook" aria-expanded={drawer} onClick={()=>show(!drawer)}><span data-ply={style} className="pw-stage"><i className="pw-primary"/></span>{name}<ChevronDown size={15}/></button>
      <div className="pgDevices">{[Monitor,Tablet,Smartphone].map((Icon,i)=><button key={i} aria-label={["Desktop","Tablet","Mobile"][i]} aria-pressed={width===i} onClick={()=>size(i)}><Icon size={17}/></button>)}</div>
      <SaveProject project={project}/>
      <Clip value={brief}>Copy AI prompt</Clip>
      <button className="btn primary" onClick={openBuilder}>Edit in builder <ArrowUpRight size={16}/></button>
    </div>
    {drawer&&<div className="pgStyles"><Strip look={style} change={id=>{set({...spec,style:id});change(id);show(false)}}/></div>}
    <div role="status" className="pgStatus">{error||(pending?"Build a new preview to apply your edits. The actions above use the current preview.":"")}</div>
    <div className="pgWork">
      <div className="pgView" ref={frame}>
        <div className="pgDevice" style={{maxWidth:["100%","768px","390px"][width]}}>
          <Canvas key={iteration} project={project}/>
        </div>
      </div>
      <aside className="pgOutline">
        <h2><Layers size={16}/> Sections <small>{selected.length}</small></h2>
        {selected.map((t,i)=><div key={t} className="pgPart">
          <button className="pgJump" onClick={()=>frame.current?.querySelector("#section-"+(i+1))?.scrollIntoView({block:"nearest"})}>{label(t)}</button>
          <button aria-label={"Move "+label(t)+" up"} disabled={!i} onClick={()=>move(i,-1)}><ArrowUp size={14}/></button>
          <button aria-label={"Move "+label(t)+" down"} disabled={i===selected.length-1} onClick={()=>move(i,1)}><ArrowDown size={14}/></button>
          <button aria-label={"Remove "+label(t)} disabled={selected.length===1} onClick={()=>set({...spec,selected:selected.filter(s=>s!==t)})}><X size={14}/></button>
        </div>)}
        {selected.length<12&&<label className="pgAdd"><Plus size={15}/> Add section<select value="" aria-label="Add section" onChange={e=>set({...spec,selected:[...selected,e.target.value]})}><option disabled value="">Choose a section</option>{Object.keys(modules).filter(t=>!selected.includes(t)).map(t=><option key={t} value={t}>{label(t)}</option>)}</select></label>}
        <h3>Suggested library items</h3>
        {suggestions.map(i=><a key={i.name} className="pgRef" href={i.path}>{i.title}<small>{i.pro?"Pro":"Free"}</small></a>)}
        <p>{freeLooks.includes(style)?"Free style":"Pro style"} · All previews are free. Source access depends on your kit.</p>
        <a href="/pricing">Compare plans ↗</a>
      </aside>
    </div>
  </main>;
}
