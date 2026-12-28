import {source} from "../web/traffic.mjs";
const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN;
async function pipeline(commands){
 const r=await fetch(url+"/pipeline",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(commands),signal:AbortSignal.timeout(3000)});
 if(!r.ok)throw Error();
 const results=await r.json();
 if(results.some(r=>r.error))throw Error();
 return results.map(r=>r.result);
}
export async function metric(req,kind,value,origin){
 const raw=req.headers["x-vercel-ip-country"];
 const country=/^[A-Z]{2}$/.test(raw)?raw:"unknown";
 const at=Date.now(),key="ply:events:"+new Date(at).toISOString().slice(0,10);
 const parts=kind==="visit"?["language:"+value,"country:"+country,"source:"+source(origin)]:[kind+":"+value];
 // Only approved names, never raw URLs, IP addresses, user text or user IDs.
 console.info("pw.stats "+at+" "+parts.join(","));
 if(url&&token)try{await pipeline([...parts.map(p=>["HINCRBY",key,p,1]),["EXPIRE",key,86400*95]])}catch{console.warn("Event storage unavailable")}
}
export async function metrics(days){
 if(!url||!token)return null;
 const data=await pipeline(Array.from({length:days},(_,i)=>["HGETALL","ply:events:"+new Date(Date.now()-i*86400000).toISOString().slice(0,10)]));
 const out={};
 for(const row of data)for(let i=0;i<row.length;i+=2)out[row[i]]=(out[row[i]]||0)+Number(row[i+1]);
 return out;
}
