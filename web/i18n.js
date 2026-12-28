import {routes,aliases} from './routes.js';
import {languages,tr} from './lexicon.mjs';
import catalog from './inventory.js';
export * from './lexicon.mjs';
const items=new Map(catalog.map(i=>[i.path,i]));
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
// Keep partially translated guides, legal pages and technical references out of localized search results.
export const indexed=new Set(['/','/components','/components/blocks','/components/screens','/pricing','/styles','/templates','/pro','/docs/ai',...['button','input','checkbox','switch','slider','badge'].map(id=>'/components/'+id)]);
export function localMeta(path,lang,base){
  if(lang==='en')return base;
  const title=tr(routes[path]||'Plywave',lang);
  const info=items.get(path)?.desc || (path==='/pricing'?'Preview all 30 styles for free. Get the complete library with annual or lifetime access.':path==='/docs/ai'?'Connect AI agent':path==='/styles'?'Try the same interface in 30 styles. Your choice follows you through the library.':'Explore React components, blocks and screens in 30 styles. Connect your AI coding agent with MCP.');
  return {title:title+' · Plywave',url:'https://plywave.dev'+localized(path,lang),description:title+' — '+tr(info,lang)};
}
