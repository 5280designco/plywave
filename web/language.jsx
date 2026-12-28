import {useEffect,useState} from 'react';
import {Globe,X} from 'lucide-react';
import {locales,localized,languages,tr} from './i18n.js';
export function switchTo(lang){
  const {pathname,search,hash}=location;
  localStorage.plyLanguage=lang;
  location.assign(localized(pathname,lang)+search+hash);
}
export function LanguagePicker({lang}){
  return <label className="languagePicker" translate="no" title={locales[lang]}>
    <Globe size={16}/><span translate="no">{lang.split('-')[0].toUpperCase()}</span>
    <select aria-label="Language" value={lang} onChange={e=>switchTo(e.target.value)}>
      {languages.map(l=><option key={l} translate="no" dir="auto" lang={l} value={l}>{locales[l]}</option>)}
    </select>
  </label>
}
export function Suggest({lang}){
  const [offer,set]=useState('');
  useEffect(()=>{
    if(lang!=='en'||localStorage.plyLanguage||sessionStorage.noSuggest)return set('');
    const pref=(navigator.language||'en').toLowerCase();
    if(/^zh-(tw|hk|hant)/.test(pref))return;
    set(languages.find(l=>l!=='en'&&l.split('-')[0]===pref.split('-')[0])||'');
  },[lang]);
  return offer?<aside className="suggestLang" lang={offer}>
    <button onClick={()=>switchTo(offer)}>{tr('Switch language',offer)} · <bdi lang={offer} translate="no">{locales[offer]}</bdi></button>
    <button aria-label="Close" onClick={()=>{sessionStorage.noSuggest='1';set('')}}><X size={15}/></button>
  </aside>:null;
}
