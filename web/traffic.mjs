const sources=["saashub","peerpush","shipped","uicentral","uikits","producthunt","github","sourceforge","softwaresuggest","techimply","launchingnext","selecthub","google","bing","reddit","chatgpt","youtube","x","linkedin","facebook"];
export function source(raw){
 const name=String(raw||"").toLowerCase().replace(/^www\./,"");
 if(!name||name==="direct")return "direct";
 return sources.find(k=>name===k||name.split(".").slice(0,-1).includes(k))||"other";
}
export function attribution(){
 try{
  if(!sessionStorage.pwOrigin){
    const ref=document.referrer?new URL(document.referrer):null;
    sessionStorage.pwOrigin=source(new URLSearchParams(location.search).get("utm_source")||(ref&&ref.origin!==location.origin?ref.hostname:""));
  }
  return source(sessionStorage.pwOrigin);
 }catch{return "direct"}
}
export function event(kind,value){
 fetch("/api/events",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,value,source:attribution()}),keepalive:true}).catch(()=>{});
}
export function downloads(){
 try{return JSON.parse(localStorage.getItem("pw.files")||"[]").slice(0,40)}catch{return []}
}
export function remember(name){
 try{localStorage.setItem("pw.files",JSON.stringify([{name,at:Date.now()},...downloads()].slice(0,40)))}catch{}
}
