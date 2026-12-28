import rows from './translations.json' with {type:'json'};
import extended from './extended.json' with {type:'json'};
export const locales={en:'English',es:'Español','pt-br':'Português (Brasil)',de:'Deutsch',ja:'日本語',fr:'Français','zh-cn':'简体中文',ko:'한국어',id:'Bahasa Indonesia',tr:'Türkçe',it:'Italiano',pl:'Polski',nl:'Nederlands',vi:'Tiếng Việt',ar:'العربية',hi:'हिन्दी'};
export const languages=Object.keys(locales);
const words=new Map(Object.entries(rows));
export const known=x=>typeof x==='string'&&(words.has(x.trim())||Object.hasOwn(extended,x.trim()));
export function tr(text,lang){
  if(lang==='en'||!known(text))return text;
  const key=text.trim();
  return text.replace(key,()=>(words.get(key)||extended[key])[languages.indexOf(lang)-1]||key);
}
export const fold=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

const cache=new WeakMap();
const aliases=new Map([...words].filter(([key])=>/^[a-z]{3,}$/i.test(key)).map(([key,v])=>[key.toLowerCase(),v]));
export function searchText(i){
  if(!cache.has(i)){
    const parts=[i.title,i.name,i.id,i.category,i.section,i.desc||i.description];
    const tokens=new Set(fold(parts.join(' ')).split(/[^a-z]+/));
    for(const key of parts.slice())parts.push(...(words.get(key)||extended[key]||[]));
    for(const token of tokens)if(aliases.has(token))parts.push(...aliases.get(token));
    cache.set(i,fold(parts.join(' ')));
  }
  return cache.get(i);
}
