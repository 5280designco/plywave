import {useState} from "react";
import {ArrowLeftRight,ArrowUpRight,Check,ChevronDown,RotateCcw,Bookmark,Trash2} from "lucide-react";
import {looks} from "./looks";
import {freeLooks} from "./access.js";
import {fonts,cleanBrand,brandTokens,emptyBrand,activeKey} from "./brand";
const shelf="plywave.brand.saved.v1";
const label=id=>looks.find(([v])=>id===v)?.[1];
export function readSaved(){
  try{return JSON.parse(localStorage.getItem(shelf)).map(cleanBrand).filter(Boolean).slice(0,24)}catch{return []}
}
function Swatch({name,value,defaultColor,set}){
  const [draft,edit]=useState("");
  return <div className="brandSwatch">
    <label>{name}<span><input type="color" aria-label={name+" color"} value={value||defaultColor} onChange={e=>{edit("");set(e.target.value)}}/>
      <input type="text" aria-label={name+" hex"} placeholder="Preset" maxLength={7} value={draft||value}
        onBlur={()=>edit("")} onChange={e=>{
          const v=e.target.value;
          if(!v){edit("");set("")}
          else if(/^#?[a-f\d]{6}$/i.test(v)){edit("");set("#"+v.replace("#",""))}
          else edit(v);
        }}/>
      </span></label>
    <button title={"Reset "+name} aria-label={"Reset "+name} onClick={()=>{edit("");set("")}}><RotateCcw size={14}/></button>
  </div>
}
const intervals=[
  ["7 days","$12,840","+8.2%",[22,30,25,50,34,61,85]],
  ["30 days","$48,290","+18.6%",[34,46,41,65,53,72,48,63,79,66,78,97]],
  ["90 days","$124,700","+24.1%",[28,42,31,52,74,56,90,72,96]]
];
function Snapshot({range,setRange}){
  const [days,total,growth,bars]=intervals[range];
  return <div className="pw-panel brandReport">
    <div><span>Net revenue</span><button className="pw-field" onClick={()=>setRange((range+1)%3)}>{days}<ChevronDown size={13}/></button></div>
    <div><strong className="pw-title">{total}</strong><small>{growth}</small></div>
    <div className="brandBars" aria-label={"Revenue for "+days}>{bars.map((h,i)=><i key={i} style={{height:h+"%"}}/>)}</div>
    <button className="pw-primary" onClick={()=>setRange((range+1)%3)}>Next period <ArrowUpRight size={16}/></button>
  </div>
}
export function BrandLab({look,change,active,setActive,GetStyle,Controls,Stats}){
  const start=active?.look===look?active:null;
  const [left,A]=useState(look||"liquid"),[right,B]=useState(look==="swiss"?"liquid":"swiss");
  const [selected,pick]=useState(0),[sample,view]=useState(0),[range,period]=useState(1);
  const [draft,update]=useState(start||emptyBrand),[both,link]=useState(true);
  const [name,rename]=useState(start?.name||""),[saved,store]=useState(readSaved),[msg,say]=useState("");
  const id=selected?right:left;
  const brand=cleanBrand({...draft,look:id,name});
  function edit(data){update({...draft,...data});say("")}
  function save(){
    if(!brand.name)return say("Name your design first.");
    const list=[brand,...saved.filter(s=>s.name!==brand.name)];
    if(list.length>24)return say("Remove one saved design to make space.");
    try{localStorage.setItem(shelf,JSON.stringify(list));store(list);say("Saved on this device.")}
    catch{say("Browser storage is unavailable.")}
  }
  function apply(next){
    try{
      if(next)localStorage.setItem(activeKey,JSON.stringify(next));else localStorage.removeItem(activeKey);
      setActive(next);
      if(next)change(next.look);
      say(next?"Applied to "+label(next.look)+" across the library.":"Library defaults restored.");
    }catch{say("Could not save your choice on this device.")}
  }
  return <main className="wrap studio brandLab">
    <div className="studioHead"><div><h1>Compare styles<span>.</span></h1><p>Try your brand on two designs. Pick a side to customize, save or export.</p></div>
      <a className="btn" href="/styles">Style studio <ArrowUpRight size={16}/></a>
    </div>
    <div className="brandTools">
      <div className="sampleTabs">{["Revenue","Controls","Analytics"].map((n,i)=><button key={n} aria-pressed={sample===i} onClick={()=>view(i)}>{n}</button>)}</div>
      <label><input type="checkbox" checked={both} onChange={e=>link(e.target.checked)}/> Apply edits to both</label>
      <button className="btn" onClick={()=>{A(right);B(left);pick(1-selected)}}><ArrowLeftRight size={15}/> Swap</button>
    </div>
    <div className="brandPair">{[left,right].map((v,i)=>{
      const side=i?"B":"A";
      return <section key={i} className="viewBox" aria-label={"Design "+side} data-selected={selected===i}>
        <div className="brandHead">
          <b>{side}</b><select aria-label={"Style "+side} value={v} onChange={e=>{(i?B:A)(e.target.value);pick(i);say("")}}>
            {looks.map(([id,title])=><option key={id} value={id}>{title}</option>)}
          </select>
          <small>{freeLooks.includes(v)?"Free":"Pro"}</small>
          <button className="btn" aria-pressed={selected===i} aria-label={"Select "+side} onClick={()=>{pick(i);say("")}}>
            {selected===i?<><Check size={14}/> Selected</>:"Select"}
          </button>
        </div>
        <div className="pw-stage liveStage" data-ply={v} style={both||selected===i?brandTokens(brand):{}}>
          {sample===0?<Snapshot range={range} setRange={period}/>:sample===1?<Controls/>:<Stats/>}
        </div>
      </section>
    })}</div>
    <section className="brandEditor">
      <div className="brandTop"><h2>Customize {both?"both designs":selected?"B":"A"}</h2>
        <button onClick={()=>{update(emptyBrand);say("Preview reset. Apply to update the library.")}}><RotateCcw size={14}/> Reset preview</button>
      </div>
      <div className="brandFields">
        <Swatch name="Accent" value={draft.accent} defaultColor="#ff7137" set={accent=>edit({accent})}/>
        <Swatch name="Surface" value={draft.surface} defaultColor="#212127" set={surface=>edit({surface})}/>
        <label>Typography<select value={draft.font} onChange={e=>edit({font:e.target.value})}>{Object.keys(fonts).map(f=><option value={f} key={f}>{f==="Default"?"Preset font":f}</option>)}</select></label>
        <label>Corner radius · {draft.radius===null?"Preset":draft.radius+"px"}<input type="range" min="0" max="36" value={draft.radius??16} onChange={e=>edit({radius:+e.target.value})}/></label>
      </div>
      <div className="brandPalette"><span>Try a palette</span>
        {[["Citrus","#c5fa48","#20261b"],["Ocean","#1358ed","#f0f4ff"],["Orchid","#c5a8ff","#241b36"],["Paprika","#bf3d22","#fff6e5"]].map(([n,accent,surface])=>
          <button key={n} onClick={()=>edit({accent,surface})}><i style={{background:accent}}/><i style={{background:surface}}/>{n}</button>)}
      </div>
      <div className="brandSave">
        <input type="text" placeholder="Name this design" aria-label="Design name" maxLength={40} value={name} onChange={e=>{rename(e.target.value);say("")}}/>
        <button className="btn" onClick={save}><Bookmark size={16}/>{saved.some(s=>s.name===name.trim())?"Update saved design":"Save design"}</button>
        <button className="btn primary" onClick={()=>apply(brand)}>Apply {label(id)}</button>
        {active&&<button className="btn" onClick={()=>apply(null)}>Clear active brand</button>}
        <a href="/components" className="btn">View library ↗</a>
      </div>
      <p role="status">{msg||("Saved designs stay in this browser. "+(active?"Active · "+(active.name||label(active.look)):"Apply a design to use it across matching previews."))}</p>
      {saved.length>0&&<div className="brandShelf">{saved.map(s=><div key={s.name}>
        <button onClick={()=>{(selected?B:A)(s.look);rename(s.name);update(s);say("Loaded "+s.name+" into the preview.")}}><i style={{background:s.accent||"var(--secondary)"}}/>{s.name} <small>{label(s.look)}</small></button>
        <button aria-label={"Remove "+s.name} onClick={()=>{const next=saved.filter(b=>b!==s);try{localStorage.setItem(shelf,JSON.stringify(next));store(next);say("Removed "+s.name+" from saved designs.")}catch{say("Storage unavailable.")}}}><Trash2 size={14}/></button>
      </div>)}</div>}
    </section>
    <GetStyle look={id} brand={brand}/>
  </main>
}
