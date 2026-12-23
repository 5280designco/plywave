// Declarative edits only. No scripts, arbitrary properties, links or page writes.
export const sections="header hero logos features metrics pricing quote faq cta contact footer sidebar chart table tasks settings dialog".split(" ");
const string=maxLength=>({type:"string",maxLength});
const id={type:"string",pattern:"^section-[0-9]+$",maxLength:40};
const fields={title:string(200),text:string(3000),action:string(80),space:{type:"integer",minimum:0,maximum:100}};
const operations={
  add:{type:{type:"string",enum:sections},before:id,...fields},
  update:{id,...fields},remove:{id},move:{id,before:id}
};
export const planProperties={
  mode:{type:"string",enum:["edit","new"]},name:string(80),style:string(40),
  changes:{type:"array",maxItems:24,items:{type:"object",additionalProperties:false,
    properties:{op:{type:"string",enum:Object.keys(operations)},...operations.add,id},required:["op"]}}
};
function check(value,spec){
  if(spec.type==="string")return typeof value==="string"&&(!spec.maxLength||value.length<=spec.maxLength)&&
    (!spec.pattern||new RegExp(spec.pattern).test(value))&&(!spec.enum||spec.enum.includes(value));
  return Number.isInteger(value)&&value>=0&&value<=100;
}
const record=v=>v&&typeof v==="object"&&!Array.isArray(v);
export function validatePlan(plan){
  if(!record(plan)||!Array.isArray(plan.changes)||plan.changes.length>24||
    !["edit","new"].includes(plan.mode)||!Object.keys(plan).every(k=>Object.hasOwn(planProperties,k)&&
      (k==="changes"||check(plan[k],planProperties[k])))||(!plan.changes.length&&!plan.name&&!plan.style))
    throw Error("Use a page plan with a mode and up to 24 changes.");
  for(const c of plan.changes){
    if(!record(c)||typeof c.op!=="string"||!Object.hasOwn(operations,c.op))throw Error("Unknown section operation.");
    const allowed=operations[c.op];
    if(!(c.op==="add"?c.type:c.id)||!Object.keys(c).every(k=>k==="op"||(Object.hasOwn(allowed,k)&&check(c[k],allowed[k])))||
      (c.op==="update"&&!Object.keys(fields).some(k=>Object.hasOwn(c,k)))||
      (plan.mode==="new"&&(c.op!=="add"||c.before))||(c.id&&c.id===c.before))
      throw Error("Check section IDs, field lengths and spacing. New pages accept additions in order.");
  }
  if(plan.mode==="new"&&!plan.changes.length)throw Error("Add a section to the new page.");
  return plan;
}

export function applyPlan(source,plan,make,looks){
  validatePlan(plan);
  const fresh=plan.mode==="new";
  const items=fresh?[]:[...source.items];
  const look=plan.style??source.look;
  if(!looks.some(([id])=>id===look))throw Error("Choose a style from the library.");
  const changes=fresh?["Replace the current page"]:[], used=new Set(source.items.map(x=>x.id));
  let next=1,focus;
  const index=id=>{
    if(!id)return items.length;
    const i=items.findIndex(s=>s.id===id);
    if(i<0)throw Error("This plan references a missing section. Copy a fresh brief.");
    return i;
  };
  const name=plan.name?.trim()||(fresh?"New page":source.name);
  if(name!==source.name)changes.push("Name → "+name);
  if(look!==source.look)changes.push("Style → "+looks.find(([k])=>k===look)[1]);
  for(const c of plan.changes){
    const {op,id,type,before,...values}=c;
    if(op==="add"){
      while(used.has("section-"+next))next++;
      const key="section-"+next++;
      used.add(key);
      const item={...make(type,key),...values};
      items.splice(index(before),0,item);
      focus??=key;
      changes.push("Add "+item.label);
      continue;
    }
    const i=index(id), item=items[i];
    if(op==="update"){
      items[i]={...item,...values};
      focus??=id;
      changes.push("Update "+item.label+" · "+Object.keys(values).join(", "));
    }else{
      items.splice(i,1);
      if(op==="move"){items.splice(index(before),0,item);focus??=id}
      changes.push((op==="move"?"Move ":"Remove ")+item.label);
    }
  }
  if(items.length>120||items.filter(i=>i.type==="sidebar").length>1)throw Error("A page can have up to 120 sections and one sidebar.");
  if(!items.length&&source.items.length)throw Error("Keep at least one section. Use New page to start blank.");
  if(items.some(i=>i.target?.startsWith("#section-")&&!items.some(t=>"#"+t.id===i.target)))
    throw Error("A button points to a removed section. Update its link first.");
  const project={name,look,items};
  if(JSON.stringify(project)===JSON.stringify(source))throw Error("The page already matches this change.");
  return {project,changes,focus:items.find(i=>i.id===focus)?.id||items[0]?.id};
}
