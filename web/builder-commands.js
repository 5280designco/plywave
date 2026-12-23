import {sections} from "../edit-plan.mjs";
import {compose,projectFor} from "./compose.js";
import {looks} from "./looks.js";
const words={
  header:"header|navigation|navbar",sidebar:"sidebar|side nav",hero:"hero|banner",logos:"logos?|logo row",
  features:"features?|services?",metrics:"metrics?|statistics|kpis?|stats",pricing:"pricing|plans?",
  quote:"testimonials?|quote",faq:"faqs?|questions",cta:"cta|call to action",contact:"contact( form)?",
  footer:"footer",chart:"(bar )?chart|graph",table:"(data )?table|orders",tasks:"task( list|s)?|checklist",
  settings:"settings|preferences",dialog:"dialog|modal"
};
function typeOf(s){
  const type=sections.find(k=>new RegExp("\\b("+words[k]+")\\b","i").test(s));
  if(!type)throw Error("Name a section, such as hero, pricing or FAQ.");
  return type;
}
export function quickPlan(request,source,selected,make){
  const q=request.trim();
  const plan={mode:"edit",changes:[]};
  function find(s){
    if(/^(this|it|selected)( section)?$/i.test(s.trim())&&selected)return selected;
    const type=typeOf(s);
    const matches=source.items.filter(i=>i.type===type);
    if(matches.length===1)return matches[0];
    if(matches.length&&selected?.type===type)return selected;
    throw Error(matches.length?"Select a specific "+type+" first.":"There is no "+type+" on this page.");
  }
  if(/^(?:create|build|generate|start|replace|design|make)\b/i.test(q)&&/\b(page|dashboard|website|site|portfolio|crm|workspace|homepage)\b/i.test(q)){
    const spec=compose(q,source.look);
    const service=/\b(insulation|roofing|plumbing|landscaping|cleaning|construction|photography|electrical|remodeling|painting|hvac)\b/i.exec(q)?.[0];
    if(service&&spec.selected.includes("hero")){
      if(spec.title==="Orbit")spec.title=service.toUpperCase()==="HVAC"?"HVAC":service[0].toUpperCase()+service.slice(1).toLowerCase();
      if(!spec.selected.includes("contact")&&!/without|omit|no contact/i.test(q))
        spec.selected.splice(spec.selected.includes("footer")?-1:spec.selected.length,0,"contact");
    }
    const page=projectFor(spec,make);
    if(service&&spec.selected.includes("hero")){
      const copy={
        header:{action:"Request a quote"},
        hero:{title:service.toLowerCase()==="insulation"?"A more comfortable home, season after season.":spec.title+" for your home.",text:"Tell us about your "+service.toLowerCase()+" project and get a clear plan for the work ahead.",action:"Request a quote"},
        features:{title:"How it works",text:"Talk to us|Describe your space and goals.\nReview your estimate|Compare the scope, cost and timeline.\nSchedule the work|Pick a time that suits you."},
        cta:{title:"Ready to get started?",text:"Share a few details about your project.",action:"Request a quote"},
        contact:{title:"Tell us about your project",text:"What work do you need and where?"}
      };
      page.items=page.items.map(i=>({...i,...copy[i.type]}));
    }
    return {mode:"new",style:page.look,name:page.name,changes:page.items.map(({type,title,text,action})=>({op:"add",type,title,text,action}))};
  }
  for(const input of q.split(/\n+|\s+(?:and then|then|and)\s+(?=add|insert|move|remove|switch|change|rename|set|use|delete)/i)){
    const cmd=input.trim().replace(/[.]$/,"");
    if(!cmd)continue;
    const quoted=cmd.match(/["“]([^"”]+)["”]/);
    const msg=cmd.split(/["“]/)[0].trim();
    const style=looks.find(([,name])=>msg.toLowerCase().endsWith(name.toLowerCase()));
    if(style&&!quoted&&/^(switch|use|apply|style|change|set|make)\b/i.test(msg)){
      plan.style=style[0];continue;
    }
    if(/^(add|insert|move|append|generate|create)\b/i.test(msg)){
      const [subject,position,anchor]=msg.split(/\s+(before|after|above|below)\s+/i);
      const move=/^move/i.test(msg);
      const type=typeOf(subject);
      const target=move?find(subject):null;
      let before;
      if(position){
        const ref=find(anchor);
        if(ref===target)throw Error("Choose a different destination.");
        const list=source.items.filter(i=>i!==target);
        before=list[list.indexOf(ref)+(/after|below/i.test(position)?1:0)]?.id;
      }else if(/\b(top|first)\b/i.test(subject))before=source.items.find(i=>i!==target)?.id;
      else if(!move&&type!=="footer"&&!/\b(end|last|bottom)\b/i.test(subject))
        before=source.items.find(i=>i.type==="footer")?.id;
      const part=move?{op:"move",id:target.id}:{op:"add",type};
      if(before)part.before=before;
      if(!move&&quoted)part.title=quoted[1];
      plan.changes.push(part);
    }else if(/^(remove|delete|drop)\b/i.test(msg)){
      plan.changes.push({op:"remove",id:find(msg.replace(/^(remove|delete|drop)\s+/i,"")).id});
    }else if(quoted&&/^(rename|set|change|rewrite|update|make)\b/i.test(msg)){
      if(/\bpage (name|title)\b|rename (the )?page/i.test(msg)){plan.name=quoted[1];continue}
      const field=/button|action label/i.test(msg)?"action":/subtitle|body|description|paragraph/i.test(msg)?"text":"title";
      const target=/\b(this|selected)\b/i.test(msg)&&selected?selected:find(msg);
      plan.changes.push({op:"update",id:target.id,[field]:quoted[1]});
    }else if(/spacing|padding/i.test(msg)&&/\d+/.test(msg)){
      const target=/\b(this|selected)\b/i.test(msg)&&selected?selected:find(msg);
      plan.changes.push({op:"update",id:target.id,space:Number(msg.match(/\d+/)[0])});
    }else throw Error("Try one of the examples or copy your request to an AI agent for a custom edit.");
  }
  return plan;
}
export function instructions(request,source,selected,hints){
  return [
    "Prepare a Plywave Builder plan for this request. Use the edit_page MCP tool if connected. Return only its JSON plan. Never execute code.",
    "Request "+JSON.stringify(request),
    "Style "+source.look+" · Selected ID "+(selected?.id||"none"),
    "Current order "+JSON.stringify(source.items.map(({id,type})=>({id,type}))),
    'Use {"mode":"edit","changes":[{"op":"add","type":"faq"}]}. Optional top-level name and style. Use mode new with only add operations for a whole replacement. Up to 24 operations.',
    'Add takes type. Update, move and remove take id. Add and move optionally take before (existing section ID). Add and update can set title, text, action and space (0-100). No links. Use original sample copy where details are unknown.',
    "Section types "+sections.join(", "),"Style IDs "+looks.map(([id])=>id).join(", "),"Text formats "+JSON.stringify(hints)
  ].join("\n");
}
