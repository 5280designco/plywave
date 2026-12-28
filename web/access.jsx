import {attribution,remember,event as track} from "./traffic.mjs";
import {localized,langOf} from "./i18n.js";
import {createContext,useContext,useState,useEffect} from "react";
import {LockKeyhole,Download} from "lucide-react";
import {writeClipboard} from "../lib/use-copy-feedback";
const Access=createContext({});
export const useAccess=()=>useContext(Access);
export async function request(action,body){
  const response=await fetch("/api/access?action="+action,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{cache:"no-store"});
  if(!response.ok) throw Error("Access unavailable");
  return response.json();
}
export function AccessProvider({children}){
  const [value,set]=useState({});
  useEffect(()=>{
    let current=true;
    const check=()=>request("status").then(info=>{if(current)set(info)}).catch(()=>{if(current)set({ready:false})});
    const source=attribution();
    const download=e=>{
      const link=e.target.closest?.("a[download]");
      if(!link)return;
      const free=link.pathname==="/plywave-free.zip";
      if(free&&!sessionStorage.pwFree){
        sessionStorage.pwFree=String(Date.now());
        track("download","free");
      }
      const file=link.pathname.split("/").pop();
      remember(free?"Free kit":new URL(link.href).searchParams.get("name")||(file==="access"?"Full kit":file));
    };
    document.addEventListener("click",download);
    const visit=langOf(location.pathname);
    if(sessionStorage["plyVisit."+visit])check();
    else request("status&visit="+visit+"&source="+source).then(info=>{
      sessionStorage["plyVisit."+visit]="1";
      if(current)set(info);
    }).catch(check);
    window.addEventListener("focus",check);
    return ()=>{current=false;document.removeEventListener("click",download);window.removeEventListener("focus",check)};
  },[]);
  return <Access.Provider value={value}>{children}</Access.Provider>;
}
export function Unlock(){
  return <a className="btn primary" href="/pricing"><LockKeyhole size={16}/>View paid plans</a>
}
export function Kit({className="btn",premium=false}){
  const {plan}=useAccess();
  if(premium&&!plan)return <Unlock/>;
  return <a className={className} download href={plan?"/api/access?action=kit":"/plywave-free.zip"}>Download {plan?"full":"free"} kit <Download size={16}/></a>
}
export function Checkout({plan}){
  const {ready,plan:owned}=useAccess();
  const [wait,set]=useState(false),[error,fail]=useState(false);
  if(owned)return <Kit/>;
  async function buy(){
    set(true);fail(false);
    try{const {url}=await request("checkout",{plan,freeAt:Number(sessionStorage.pwFree)||0,source:attribution(),language:langOf(location.pathname)});location.assign(url)}
    catch{set(false);fail(true)}
  }
  return <><button className={plan==="Lifetime"?"btn primary":"btn"} disabled={!ready||wait} onClick={buy}>
    {wait?"Opening Stripe…":ready?"Buy "+plan:ready===false?"Checkout unavailable":"Checking availability…"}
  </button>{error&&<p role="alert">Couldn’t open Stripe. Please try again.</p>}</>
}
export function License({dashboard=false}){
  const {plan,seat}=useAccess();
  return <LicensePanel key={plan+"-"+seat} dashboard={dashboard}/>
}
function LicensePanel({dashboard}){
  const destination=localized(dashboard?"/account":"/pricing",langOf(location.pathname));
  const {plan,seat,ready,periodEnd,canceling}=useAccess();
  const [note,set]=useState(""),[codes,show]=useState([]);
  const returned=typeof location!=="undefined"&&new URLSearchParams(location.search).has("complete");
  async function restore(e){
    e.preventDefault();
    try{await request("restore",{code:e.currentTarget.elements.code.value.trim()});location.replace(destination)}
    catch{set("Couldn’t verify that access code. Check it and try again.")}
  }
  return <section className="storeFAQ">
    <h2>{plan?plan+" access · Seat "+seat:"Already purchased?"}</h2>
    {plan&&!dashboard&&<a className="btn" href="/account">Open dashboard</a>}
    {plan?<><p>Save your access code somewhere private to restore downloads on another device. {(plan==="Team"||plan==="Agency")&&seat===1?"Give each teammate one separate code. Keep seat 1 for yourself.":""}</p>
      {plan==="Individual"&&periodEnd&&<p>{canceling?"Access ends":"Renews for $99 on"} {new Date(periodEnd*1000).toLocaleDateString()}.{" "}
        {!canceling&&<button className="btn" onClick={async()=>{
          if(!window.confirm("Cancel automatic renewal? Access continues through your paid year."))return;
          try{await request("cancel",{});location.replace(destination)}catch{set("Couldn’t cancel renewal. Please try again.")}
        }}>Cancel renewal</button>}</p>}
      <button className="btn" aria-expanded={!!codes.length} onClick={async()=>{set("");if(codes.length)return show([]);try{show((await request("codes",{})).codes)}catch{set("Couldn't load codes. Retry in a moment.")}}}>{codes.length?"Hide":"Show"} access codes</button>{" "}
      <button className="btn" onClick={async()=>{try{await request("logout",{});location.replace(destination)}catch{set("Couldn’t sign out. Try again.")}}}>Sign out</button>
      {codes.map(([n,code])=><p key={n}><button className="btn" onClick={()=>writeClipboard(code).then(()=>set("Copied seat "+n)).catch(()=>set("Select the code to copy it."))}>Copy seat {n}</button> <code style={{overflowWrap:"anywhere"}}>{code}</code></p>)}
    </>:<>
      {returned&&<p role="status">Verifying your order. If access doesn’t appear, refresh this page before attempting another purchase.</p>}
      {ready===false&&<p role="alert">Access verification is unavailable. Reload to retry.</p>}
      <form onSubmit={restore}><input className="btn" type="password" name="code" required aria-label="Access code" placeholder="Enter access code" autoComplete="off"/> <button disabled={!ready} className="btn">Restore access</button></form>
    </>}
    <p role="status">{note}</p>
  </section>
}
