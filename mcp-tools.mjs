import {planProperties,validatePlan,sections} from "./edit-plan.mjs";
import {languages,fold,searchText,tr} from './web/lexicon.mjs';
const language={type:"string",enum:languages,description:"Language for labels, descriptions or the playground preview. Keep IDs in English."};
const string={type:"string"};
const tool=(name,description,properties={},required=[])=>({
  name,description,inputSchema:{type:"object",properties,required,additionalProperties:false},
  annotations:{readOnlyHint:true,openWorldHint:false}
});
export const tools=[
  tool("edit_page","Prepare an edit for review in Plywave Builder. Return the JSON to the user. Use mode edit to preserve existing sections, new to replace the page. Add requires type. Update, move and remove require the section id. Use before for placement or omit it to append. Fields are plain text. Do not include URLs or private data.",planProperties,["mode","changes"]),
  tool("compose_page","Create a shareable Plywave playground preview from ordered section IDs, a style ID from list_styles and an optional short public page title. Use sidebar for dashboards. Keep private data out of the URL.",{
    sections:{type:"array",items:{type:"string",enum:sections},uniqueItems:true,minItems:1,maxItems:12},
    language,id:string,title:{type:"string",maxLength:60}
  },["sections","id"]),
  tool("search_components","Find components, blocks and screens in this kit. Use offset for more results.",{language,query:string,offset:{type:"integer",minimum:0}}),
  tool("get_component","Read a library item by exact name. Returns source, targets and dependencies. Supply file index for a single file.",{language,name:string,file:{type:"integer",minimum:0}},["name"]),
  tool("list_styles","List the style IDs and names included in this kit."),
  tool("get_design_rules","Get project instructions for a style ID.",{id:string},["id"])
];
export function call(name,args,{items,styles},read){
  const lang=args?.language===undefined?"en":args.language;
  if(!languages.includes(lang))throw Error("Unsupported language.");
  const translate=item=>lang==="en"?item:{...item,title:tr(item.title,lang),description:tr(item.description,lang)};
  if(name==="edit_page"){
    if(args?.style&&!styles.some(([id])=>id===args.style))throw Error("Choose a style ID from list_styles.");
    return validatePlan(args);
  }
  if(name==="compose_page"){
    const parts=args?.sections;
    if(!Array.isArray(parts)||!parts.length||parts.length>12||new Set(parts).size!==parts.length||
       !parts.every(s=>sections.includes(s))||!styles.some(([id])=>id===args.id)||
       Object.keys(args).some(k=>!["sections","id","title","language"].includes(k))||
       (args.title!==undefined&&(typeof args.title!=="string"||args.title.length>60)))
      throw Error("Choose one to twelve unique sections and an available style ID.");
    const hash=new URLSearchParams({sections:parts.join(","),style:args.id,title:args.title?.trim()||"My project"});
    return {preview:"https://plywave.dev"+(lang==="en"?"":"/"+lang)+"/playground#"+hash,sections:parts,style:args.id};
  }
  const schema=tools.find(t=>t.name===name).inputSchema;
  if(!args || typeof args!=="object" || Array.isArray(args) ||
    schema.required.some(k=>!Object.hasOwn(args,k)) ||
    Object.entries(args).some(([k,v])=>!Object.hasOwn(schema.properties,k) ||
      (schema.properties[k].type==="integer"? !Number.isSafeInteger(v)||v<0 : typeof v!=="string")))
    throw Error("Check the tool arguments.");
  if(name==="list_styles")return styles.map(([id,title])=>({id,title}));
  if(name==="get_design_rules"){
    const style=styles.find(([id])=>id===args.id);
    if(!style)throw Error("Style unavailable in this kit. Call list_styles.");
    const [id,title,description]=style;
    return {id,title,description,instructions:`Import foundation.css and looks.css once. Wrap the interface in <div className="pw-stage" data-ply="${id}">. Reuse existing tokens, preserve keyboard focus, respect reduced motion and test at phone and desktop widths.`};
  }
  if(name==="search_components"){
    const terms=fold(args.query??"").trim().split(/\s+/);
    const matches=items.filter(item=>terms.every(term=>searchText(item).includes(term)));
    const start=args.offset??0;
    return {total:matches.length,items:matches.slice(start,start+15).map(translate),next:start+15<matches.length?start+15:null};
  }
  const item=items.find(i=>i.name===args.name);
  if(!item || !/^[a-z0-9-]+$/.test(item.id)) throw Error("Unavailable in this kit. Call search_components.");
  const {files,dependencies=[],registryDependencies=[]}=read("./public/r/"+item.id+".json");
  if(args.file!==undefined && !files[args.file])throw Error("Unknown file index.");
  const includeAll=JSON.stringify(files).length<40000;
  return {item:translate(item),install:"node ./plywave-kit/plywave.mjs add "+item.id,dependencies,registryDependencies,
    files:files.map(({target,content},index)=>({index,target,content:(args.file===index || (args.file===undefined && includeAll))?content:undefined})),
    ...(!includeAll?{hint:"Request one file at a time using its numeric file index."}:{})};
}
export const versions=["2025-11-25","2025-06-18","2025-03-26","2024-11-05"];
