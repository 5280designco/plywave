import {useState,useEffect} from "react";
import {PlugZap,CheckCircle,KeyRound} from "lucide-react";
import {request,useAccess} from "./access.jsx";

const endpoint="https://plywave.dev/api/mcp";
const destinations={"VS Code":".vscode/mcp.json",Cursor:".cursor/mcp.json",Codex:"~/.codex/config.toml","Claude Code":".mcp.json"};
function configuration(client,paid){
  if(client==="Codex") return '[mcp_servers.plywave]\nurl = "'+endpoint+'"'+(paid?'\nbearer_token_env_var = "PLYWAVE_MCP_TOKEN"':'');
  const server=client==="Cursor"?{url:endpoint}:{type:"http",url:endpoint};
  if(paid)server.headers={Authorization:client==="Claude Code"?'Bearer ${PLYWAVE_MCP_TOKEN}':'Bearer ${env:PLYWAVE_MCP_TOKEN}'};
  return JSON.stringify({[client==="VS Code"?"servers":"mcpServers"]:{plywave:server}},null,2);
}

export function Hosted({Clip,dashboard=false,editor="Cursor",compact=false}){
  const {plan,seat}=useAccess();
  return <Connection key={plan+"-"+seat} Clip={Clip} editor={editor} compact={compact} initialPaid={dashboard&&!!plan}/>
}
function Connection({Clip,initialPaid,editor,compact}){
  const {plan}=useAccess();
  const [client,select]=useState(editor);
  const [credential,setCredential]=useState(null);
  const [status,report]=useState("");
  const [busy,wait]=useState(false);
  const [paid,choose]=useState(initialPaid);
  useEffect(()=>{
    if(!credential)return;
    const timer=setTimeout(()=>{
      setCredential(null);
      report("Token expired. Generate a new one.");
    },Math.max(0,credential.expires*1000-Date.now()));
    return ()=>clearTimeout(timer);
  },[credential]);
  async function issue(){
    wait(true);report("");
    try{setCredential(await request("agent-token",{}))}
    catch{report("Could not verify this seat. Restore access on the pricing page and try again.")}
    finally{wait(false)}
  }
  async function test(){
    wait(true);report("Connecting…");
    try{
      const headers={"Content-Type":"application/json","Accept":"application/json, text/event-stream"};
      if(paid)headers.Authorization="Bearer "+credential.token;
      const rpc=async(id,method,params)=>{
        const result=await fetch("/api/mcp",{method:"POST",headers,credentials:"omit",signal:AbortSignal.timeout(12000),
          body:JSON.stringify({jsonrpc:"2.0",...(id?{id}:{}),method,params})});
        if(result.status===401)throw Error("expired");
        if(!result.ok)throw Error();
        if(id)return (await result.json()).result;
      };
      const init=await rpc(1,"initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"Plywave setup",version:"1"}});
      headers["MCP-Protocol-Version"]=init.protocolVersion;
      await rpc(null,"notifications/initialized",{});
      const list=await rpc(2,"tools/list",{});
      const query=await rpc(3,"tools/call",{name:"search_components",arguments:{}});
      const count=JSON.parse(query.content[0].text).total;
      const source=await rpc(4,"tools/call",{name:"get_component",arguments:{name:paid?"cart-fly":"button",file:0}});
      if(!count||!list.tools.length||!JSON.parse(source.content[0].text).files[0].content)throw Error();
      report("Connected · "+list.tools.length+" tools · "+count+" library entries");
    }catch(e){
      if(e.message==="expired"){setCredential(null);report("Token expired. Generate a new one.")}
      else report("Connection failed. Check your network and try again.");
    }finally{wait(false)}
  }
  return <div className="agentSetup remoteGuide">
    <section className="connectionCard">
      <h2><PlugZap size={21}/> Hosted MCP</h2>
      <p>Connect your editor directly to Plywave. No download or local server needed to search, read source or look up design rules.</p>
      <div className="agentClients" role="group" aria-label="Catalog access">
        {[false,true].map(value=><button key={String(value)} disabled={busy} aria-pressed={paid===value} onClick={()=>{choose(value);report("");setCredential(null)}}>{value?"Paid seat":"Free"}</button>)}
      </div>
      {paid?<><p>Unlock the full catalog with a read-only token. It expires after one hour, at the end of your subscription or on redeployment, whichever comes first. Signing out does not cancel issued tokens.</p>
        {!plan?<a className="btn" href="/pricing">Restore access or choose a plan</a>:credential?
        <><Clip value={credential.token}>Copy private token</Clip> <button className="btn" onClick={()=>{setCredential(null);report("")}}>Clear from page</button>
        <p>Expires by {new Date(credential.expires*1000).toLocaleTimeString()}. Set <code>PLYWAVE_MCP_TOKEN</code> in your editor’s environment. Keep it out of chat and version control.</p></>:
        <button className="btn" disabled={busy} onClick={issue}><KeyRound size={15}/> Generate read-only token</button>}
      </>:<p>Try six controls and three styles without an account.</p>}
      {(!paid||credential)&&<button className="btn primary" disabled={busy} onClick={test}>Test hosted connection</button>}
      <div role="status">{status.startsWith("Connected")&&<CheckCircle size={16}/>}{status}</div>
    </section>
    <h2>Choose your editor</h2>
    <div className="agentClients">{Object.keys(destinations).map(c=><button key={c} aria-pressed={client===c} onClick={()=>select(c)}>{c}</button>)}</div>
    <p>Merge this entry into <code>{destinations[client]}</code>. Restart your editor and enable Plywave.</p>
    <pre>{configuration(client,paid)}</pre>
    <Clip value={configuration(client,paid)}>Copy configuration</Clip>
    {!compact&&<><h2>Try your first prompt</h2>
    <blockquote>{firstPrompt}</blockquote>
    <Clip value={firstPrompt}>Copy prompt</Clip></>}
    <p>Hosted requests send your search terms and item names to Plywave. Keep private project details out of queries. Your agent may share results with its model provider. Review proposed edits before applying them.</p>
  </div>;
}
const firstPrompt="Use Plywave to find button and switch. Inspect their source and the Terminal design rules. Propose a keyboard-accessible preferences form with a Save button. Show me the plan before editing.";
