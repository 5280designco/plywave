import rows from './translations.json' with {type:'json'};
import {routes,aliases} from './routes.js';
export const locales={en:'English',es:'Español','pt-br':'Português (Brasil)',de:'Deutsch',ja:'日本語',fr:'Français','zh-cn':'简体中文',ko:'한국어'};
export const languages=Object.keys(locales);
export const langOf=path=>languages.find(l=>l!=='en'&&('/'+l===path||path.startsWith('/'+l+'/')))||'en';
export function bare(path){
  const lang=langOf(path);
  const slug=(lang==='en'?path:path.slice(lang.length+1)).replace(/\/$/,'')||'/';
  return aliases[slug]||slug;
}
export function localized(url,lang){
  if(!url?.startsWith('/')||url.startsWith('//'))return url;
  const part=url.split(/[?#]/)[0], slug=bare(part);
  if(!Object.hasOwn(routes,slug))return url;
  return (lang==='en'?slug:'/'+lang+(slug==='/'?'':slug))+url.slice(part.length);
}
const words=new Map(Object.entries(rows));
export const known=x=>typeof x==='string'&&words.has(x.trim());
export function tr(text,lang){
  if(lang==='en'||!known(text))return text;
  const key=text.trim();
  return text.replace(key,()=>words.get(key)[languages.indexOf(lang)-1]||key);
}
export const fold=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const cache=new WeakMap();
export function searchText(i){
  if(!cache.has(i)){
    const parts=[i.title,i.name,i.category,i.section,i.desc];
    const hay=fold(parts.join(' '));
    for(const [key,values] of words)if(parts.includes(key)||(/^[a-z]+$/i.test(key)&&key.length>2&&hay.split(/[^a-z]+/).includes(key.toLowerCase())))parts.push(...values);
    cache.set(i,fold(parts.join(' ')));
  }
  return cache.get(i);
}
// Keep partially translated guides, legal pages and technical references out of localized search results.
export const indexed=new Set(['/','/components','/components/blocks','/components/screens','/pricing','/styles','/templates','/pro','/docs/ai']);
export function localMeta(path,lang,base){
  if(lang==='en')return base;
  const title=tr(routes[path]||'Plywave',lang);
  const info=path==='/pricing'?'Preview all 30 styles for free. Get the complete library with annual or lifetime access.':path==='/docs/ai'?'Connect AI agent':path==='/styles'?'Try the same interface in 30 styles. Your choice follows you through the library.':'Explore React components, blocks and screens in 30 styles. Connect your AI coding agent with MCP.';
  return {title:title+' · Plywave',url:'https://plywave.dev'+localized(path,lang),description:title+' — '+tr(info,lang)};
}
