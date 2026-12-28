import {useState} from "react";
import {FolderPlus,Trash2,ArrowUpRight} from "lucide-react";
import {localized,langOf} from "./i18n.js";
import {looks} from "./looks.js";
const storage="plywave.projects.v1";
export function projects(){
 try{return JSON.parse(localStorage.getItem(storage)||"[]").filter(p=>Array.isArray(p.project?.items))}catch{return []}
}
export function SaveProject({project,compact}){
 const [message,set]=useState("");
 function save(){
   const name=prompt("Save a project copy in this browser",project.name)?.trim().slice(0,80);
   if(!name)return;
   try{
     localStorage.setItem(storage,JSON.stringify([{id:crypto.randomUUID(),at:Date.now(),project:{...project,name}},...projects()]));
     set("Saved");setTimeout(()=>set(""),2400);
   }catch{alert("Could not save. Check available browser storage.")}
 }
 return <button className={compact?"buildAction":"btn"} type="button" onClick={save} title="Save to dashboard" aria-label="Save to dashboard"><FolderPlus size={16}/>{message||(compact?"Save":"Save project")}</button>
}
export function Projects(){
 const [list,set]=useState(projects);
 function open(project){
   try{
     const id=crypto.randomUUID();
     sessionStorage.setItem("plywave.preview."+id,JSON.stringify(project));
     location.assign(localized("/builder?playground="+id,langOf(location.pathname)));
   }catch{alert("Enable session storage to open a copy.")}
 }
 function remove(id){
   if(!confirm("Remove this saved project from this browser?"))return;
   const next=projects().filter(p=>p.id!==id);
   localStorage.setItem(storage,JSON.stringify(next));set(next);
 }
 return <><div className="pwHeading"><h2>Projects</h2><a className="btn" href="/playground">New preview <ArrowUpRight size={15}/></a></div>
 <p>Save from Playground or Builder. Open a copy to edit without replacing the original.</p>
 <div className="pwCards">{list.map(({project:p,id,at})=><article key={id}>
 <div className="pwWire" aria-hidden="true">{p.items.slice(0,6).map((item,i)=><i key={i} data-part={item.type}/>)}</div>
 <h3 translate="no">{p.name}</h3><p>{looks.find(l=>l[0]===p.look)?.[1]} · {p.items.length} sections · {new Date(at).toLocaleDateString()}</p>
 <div className="pwHeading"><button className="btn" onClick={()=>open(p)}>Open in builder</button><button className="btn" aria-label={"Remove "+p.name} onClick={()=>remove(id)}><Trash2 size={14}/></button></div></article>)}</div>
 {!list.length&&<a href="/builder" className="btn">Open page builder</a>}</>
}
