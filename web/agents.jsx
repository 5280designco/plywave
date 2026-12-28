import {GuideLinks} from "./guide";
import {brandBrief} from "./brand";
import {Hosted} from "./hosted";
import {Language} from "./locale-runtime";
import {locales,tr} from "./i18n.js";
import {useContext,useState} from "react";
import {Kit} from "./access.jsx";
import {freeLooks} from "./access.js";
import {looks} from "./looks.js";
import {totals} from "./inventory.js";

const sample="Use Plywave’s list_styles and search_components tools. Find button and switch, inspect both with get_component, then use get_design_rules for terminal. Build a keyboard-accessible preferences form with a Save button. Show me the planned changes first.";

export function AgentSetup({Clip}){
  const [local,setLocal]=useState(false);
  return <>
    <a className="btn" href="/playground">Try the AI Playground ↗</a>{" "}<a className="btn" href="/builder">Open AI builder ↗</a>
    <GuideLinks/>
    <div className="agentClients connectMode" role="group" aria-label="Connection method">
      <button aria-pressed={!local} onClick={()=>setLocal(false)}>Hosted</button>
      <button aria-pressed={local} onClick={()=>setLocal(true)}>Local kit</button>
    </div>
    {local?<LocalSetup Clip={Clip}/>:<Hosted Clip={Clip}/>}
  </>;
}

function LocalSetup({Clip}){
  const [client,setClient]=useState("Cursor");
  const [folder,setFolder]=useState("");
  const path=folder.trim().replaceAll("\\","/").replace(/\/+$/,"");
  const valid=/^(?:[a-z]:)?\/.+/i.test(path);
  const file=(valid?path:"/absolute/path/to/plywave-kit")+"/plywave-mcp.mjs";
  const vscode=client==="VS Code";
  const config=client==="Codex"
    ? '[mcp_servers.plywave]\ncommand = "node"\nargs = ['+JSON.stringify(file)+']'
    : JSON.stringify({[vscode?"servers":"mcpServers"]:{plywave:{...(vscode?{type:"stdio"}:{}),command:"node",args:[file]}}},null,2);
  const destination={"VS Code":".vscode/mcp.json",Cursor:".cursor/mcp.json",Codex:"~/.codex/config.toml","Claude Code":".mcp.json"};
  return <div className="agentSetup">
    <h2>1. Get your kit</h2>
    <p>Extract the ZIP into a folder named <code>plywave-kit</code> in your project. Use Node.js 22 or later. The free kit includes six controls and three styles. Paid kits include {totals.Components} components, {totals.Blocks} block entries and {totals.Screens} screens across 30 styles.</p>
    <Kit className="btn primary"/> <a className="btn" href="/pricing">Compare plans</a>
    <h2>2. Configure your editor</h2>
    <div className="agentClients">{Object.keys(destination).map(c=><button key={c} aria-pressed={client===c} onClick={()=>setClient(c)}>{c}</button>)}</div>
    <p>Generate the configuration locally from your project root or enter the folder path below.</p>
    <pre>node ./plywave-kit/plywave-mcp.mjs --config {client==="VS Code"?"vscode":client==="Codex"?"codex":"json"}</pre>
    <label>Absolute path to the extracted kit folder
      <input placeholder="C:\Projects\my-app\plywave-kit" value={folder} onChange={e=>setFolder(e.target.value)} spellCheck={false}/>
    </label>
    <p>Merge this entry into <code>{destination[client]}</code>. Keep any existing servers. Restart the client and enable Plywave when prompted.</p>
    <pre>{config}</pre>
    {valid?<Clip value={config}>Copy configuration</Clip>:<p role="status">Enter the full folder path to enable copying. On macOS or Linux, start with /.</p>}
    <h2>3. Try your first prompt</h2>
    <blockquote>{sample}</blockquote>
    <Clip value={sample}>Copy prompt</Clip>
    <p>Look for six tools in your client. If none appear, confirm that Node is on your PATH and that <code>agent-index.json</code> is beside <code>plywave-mcp.mjs</code>.</p>
    <h2>What your agent can read</h2>
    <p>The local server reads the kit you downloaded. It cannot edit your project or call a hosted Plywave service. Your agent may send tool results to its model provider. Keep licensed source private and review edits before applying them.</p>
    <a className="btn" href="/llms.txt" download>Download catalog instead</a>
  </div>
}

export function ItemPrompt({item,look,change,Clip}){
  const [id,title,description]=looks.find(([v])=>v===look)??looks.find(([v])=>v==="original");
  const lang=useContext(Language);
  const instruction=lang==="en"?"":`Use language="${lang}" in search_components and get_component. Write all visible UI text in ${locales[lang]} with dir="${lang==="ar"?"rtl":"ltr"}". `;
  const prompt=instruction+`Use Plywave’s ${item.title} (${item.name}) in my React app. ${tr(item.desc,lang)} Use the ${title} style (${id}). ${description} ${brandBrief(id)} Find it with search_components, inspect get_component and get_design_rules before editing, and preserve keyboard access and responsive behavior. If the kit lacks this item or style, stop and suggest available alternatives. Show a plan first.`;
  return <section className="agentSetup">
    <h2>Build with {item.title}</h2>
    <label>Style for this prompt<select value={id} onChange={e=>change(e.target.value)}>{looks.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
    <blockquote>{prompt}</blockquote>
    <Clip value={prompt}>Copy AI prompt</Clip> <a href="/docs/ai" className="btn">Connect via MCP</a>
    <p>{item.pro||!freeLooks.includes(id)?"This selection needs the paid kit. The prompt contains no licensed source.":"This selection works with the free kit."}</p>
  </section>
}
