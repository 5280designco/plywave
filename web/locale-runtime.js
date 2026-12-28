import {createContext,useContext} from 'react';
import {jsx as native,jsxs as multi} from 'react/jsx-runtime';
import {localized,known,tr} from './i18n.js';
export {Fragment} from 'react/jsx-runtime';
export const Language=createContext('en');
const attributes=['aria-label','placeholder','title','alt'];
// Translate only exact catalog entries in visible text. Never touch event handlers, input values or source strings.
const match=x=>Array.isArray(x)?x.some(known):known(x);
const tags=new Map();
function translated(tag,render){
  const id=tag+(render===multi?"*":"");
  if(!tags.has(id))tags.set(id,function LocalElement(props){
    const lang=useContext(Language);
    if(lang==='en')return render(tag,{...props});
    const next={...props};
    for(const attr of attributes)if(props[attr])next[attr]=tr(props[attr],lang);
    if(tag==='a'&&props.href&&!props.download)next.href=localized(props.href,lang);
    if(tag==='option'&&props.value==null&&typeof props.children==='string')next.value=props.children;
    const c=props.children;
    if(c!==undefined)next.children=Array.isArray(c)?c.map(x=>tr(x,lang)):tr(c,lang);
    return render(tag,next);
  });
  return tags.get(id);
}
const skip=new Set(['pre','code','style','script','textarea','kbd','samp']);
function wrap(render,tag,props,key){
  if(typeof tag==='string'&&!skip.has(tag)&&props.translate!=='no'&&
    (tag==='a'||match(props.children)||attributes.some(a=>known(props[a]))))
    return render(translated(tag,render),props,key);
  return render(tag,props,key);
}
export const jsx=(tag,props,key)=>wrap(native,tag,props,key);
export const jsxs=(tag,props,key)=>wrap(multi,tag,props,key);
export {createElement} from 'react';
