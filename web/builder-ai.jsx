import {useState,useEffect,useRef} from "react";
import {Sparkles,ArrowLeft,Check,Copy} from "lucide-react";
import {Canvas} from "./Canvas";
import {looks} from "./looks";
import {writeClipboard} from "../lib/use-copy-feedback";
import {applyPlan} from "../edit-plan.mjs";
import {quickPlan,instructions} from "./builder-commands";

const examples=['Build a CRM dashboard in Blueprint','Add FAQ before footer','Move pricing above features','Change hero title to "Start something new"','Switch to Liquid Glass'];
export function BuilderAI({source,selected,make,hints,commit}){
  const [text,write]=useState(""),[mode,choose]=useState("Quick edit");
  const [raw,paste]=useState(""),[ready,available]=useState(false),[busy,wait]=useState(false);
  const [preview,show]=useState(null),[error,report]=useState(""),[copied,mark]=useState(false);
  const controller=useRef();
  useEffect(()=>{
    let active=true;
    globalThis.LanguageModel?.availability?.().then(status=>{if(active)available(status==="available")}).catch(()=>{});
    return ()=>{active=false;controller.current?.abort()};
  },[]);
  const brief=instructions(text,source,selected,hints);
  async function review(){
    report("");wait(true);
    let model;
    const abort=new AbortController();
    controller.current=abort;
    const timer=setTimeout(()=>abort.abort(),45000);
    try{
      let plan;
      if(mode==="Quick edit")plan=quickPlan(text,source,selected,make);
      else{
        let result=raw;
        if(mode==="On device"){
          model=await globalThis.LanguageModel.create({signal:abort.signal});
          result=await model.prompt(brief,{signal:abort.signal});
        }
        plan=JSON.parse(result.trim().replace(/^```(?:json)?\s*|\s*```$/gi,""));
      }
      show(applyPlan(source,plan,make,looks));
    }catch(e){
      report(e instanceof SyntaxError?"Paste the JSON plan returned by edit_page.":e.name==="AbortError"?"Request stopped. Try a shorter edit.":e.message);
    }finally{clearTimeout(timer);model?.destroy();wait(false)}
  }
  if(preview)return <>
    <p>Review the changes below. Apply them together or go back to revise your request.</p>
    <ul className="assistChanges">{preview.changes.map((v,i)=><li key={i}>{v}</li>)}</ul>
    <div className="assistPreview"><Canvas project={preview.project}/></div>
    <div className="assistActions">
      <button className="btn" onClick={()=>show(null)}><ArrowLeft size={15}/> Revise</button>
      <button className="btn primary" onClick={()=>commit(preview)}><Check size={16}/> Apply changes</button>
    </div>
  </>;
  return <div className="assistForm">
    <div className="agentClients">{["Quick edit","AI agent",...(ready?["On device"]:[])].map(m=>
      <button key={m} disabled={busy} aria-pressed={mode===m} onClick={()=>{choose(m);report("")}}>{m}</button>)}</div>
    <p>{mode==="Quick edit"?"Use a built-in command to add, move or remove sections, edit copy or change styles. No model required.":mode==="AI agent"?"Copy your brief to a connected coding agent, then paste its edit_page result below. The brief includes your request, style, section types and IDs.":"Your browser’s built-in AI will turn the request into a plan on this device."}</p>
    <label>Describe a change {selected&&<small> · Selected section — {selected.label}</small>}
      <textarea autoFocus disabled={busy} maxLength={1400} rows={3} value={text} placeholder="Add pricing before FAQ and switch to Aurora" onChange={e=>{write(e.target.value);report("");mark(false)}}/>
    </label>
    {mode==="Quick edit"?<div className="assistExamples">{examples.map(q=><button key={q} onClick={()=>{write(q);report("")}}>{q}</button>)}</div>:mode==="AI agent"?<>
      <div className="assistActions">
        <button className="btn" disabled={!text.trim()} onClick={async()=>{try{await writeClipboard(brief);mark(true)}catch{report("Allow clipboard access to copy the brief.")}}}><Copy size={14}/>{copied?"Copied":"Copy agent brief"}</button>
        <a href="/docs/ai" target="_blank" rel="noreferrer">Set up MCP ↗</a>
      </div>
      <label>Agent plan<textarea rows={4} value={raw} maxLength={16000} placeholder='{"mode":"edit","changes":[{"op":"add","type":"faq"}]}' onChange={e=>{paste(e.target.value);report("")}}/></label>
    </>:null}
    {error&&<p role="alert">{error}</p>}
    <div className="assistActions">
      <button className="btn primary" disabled={busy||!(mode==="AI agent"?raw:text).trim()} onClick={review}><Sparkles size={16}/>{busy?"Preparing preview…":"Review changes"}</button>
      {busy?<button className="btn" onClick={()=>controller.current?.abort()}>Stop</button>:<small>Apply as one undoable edit</small>}
    </div>
  </div>;
}
