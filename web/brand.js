import {looks} from "./looks.js";
export const fonts={
  Default:"",Inter:"Inter, system-ui, sans-serif",Editorial:"Georgia, 'Times New Roman', serif",
  Rounded:"'Trebuchet MS', Verdana, sans-serif",Mono:"'Courier New', monospace",Classic:"Arial, Helvetica, sans-serif"
};
export const emptyBrand={accent:"",surface:"",font:"Default",radius:null};
const color=value=>typeof value==="string"&&/^#[0-9a-f]{6}$/i.test(value)?value:"";
export function cleanBrand(input){
  if(!looks.some(([id])=>id===input?.look))return null;
  const {look,name,accent,surface,font,radius}=input;
  return {look,name:typeof name==="string"?name.trim().slice(0,40):"",accent:color(accent),surface:color(surface),
    font:typeof font==="string"&&Object.hasOwn(fonts,font)?font:"Default",
    radius:Number.isInteger(radius)&&radius>=0&&radius<=36?radius:null};
}
export const activeKey="plywave.brand.active.v1";
export function activeBrand(){
  try{return cleanBrand(JSON.parse(localStorage.getItem(activeKey)))}catch{return null}
}
export function ink(hex){
  const l=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return .2126*l[0]+.7152*l[1]+.0722*l[2]>.179?"#000000":"#ffffff";
}
export function brandTokens(input){
  const b=cleanBrand(input);
  if(!b)return {};
  const vars={};
  if(b.accent)Object.assign(vars,{"--pw-action":b.accent,"--pw-mark":b.accent,"--pw-gradient":b.accent,
    "--pw-contrast":ink(b.accent),"--pw-thumb":ink(b.accent)});
  if(b.surface){
    const fg=ink(b.surface);
    Object.assign(vars,{"--pw-card":b.surface,"--pw-base":b.surface,"--pw-fg":fg,
      "--pw-sub":'color-mix(in srgb, '+fg+' 72%, '+b.surface+')',
      "--pw-field":'color-mix(in srgb, '+fg+' 8%, '+b.surface+')',
      "--pw-line":'color-mix(in srgb, '+fg+' 24%, '+b.surface+')',
      "--pw-light":fg==="#000000"?"light":"dark"});
  }
  if(fonts[b.font])Object.assign(vars,{"--pw-font":fonts[b.font],"--pw-display":fonts[b.font]});
  if(b.radius!==null)Object.assign(vars,{"--pw-round":b.radius+"px","--pw-edge":Math.round(b.radius*.6)+"px","--pw-pill":b.radius+"px"});
  return vars;
}
export function brandCSS(input){
  const b=cleanBrand(input), pairs=Object.entries(brandTokens(b));
  return pairs.length?'\n[data-ply="'+b.look+'"][data-ply] {\n'+pairs.map(([k,v])=>"  "+k+": "+v+";").join("\n")+'\n}\n':"";
}

export function brandBrief(look,input=activeBrand()){
  const b=cleanBrand(input);
  if(!b||b.look!==look)return "";
  const choices=[
    b.accent&&"accent "+b.accent+" with "+ink(b.accent)+" text",
    b.surface&&"surface "+b.surface+" with "+ink(b.surface)+" text",
    fonts[b.font]&&"typeface "+fonts[b.font],
    b.radius!==null&&"panel radius "+b.radius+"px"
  ].filter(Boolean);
  return choices.length?"Apply these custom brand settings — "+choices.join(", ")+".":"";
}
