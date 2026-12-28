import fs from 'node:fs';
import {languages,localMeta,localized,indexed} from '../web/i18n.js';
import {routes,aliases} from '../web/routes.js';
import {metadata} from '../web/guides.js';
import extended from '../web/extended.json' with {type:'json'};
import rows from '../web/translations.json' with {type:'json'};
import assert from 'node:assert/strict';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const origin='https://plywave.dev';
export function localPages(render){
  for(const [k,v] of Object.entries(rows))assert(v.length===languages.length-1&&v.every(Boolean),k);
  fs.mkdirSync('dist/lang',{recursive:true});
  languages.slice(1).forEach((lang,n)=>{
    const dict=Object.fromEntries(Object.entries(extended).filter(([,v])=>v[n]).map(([k,v])=>[k,Array(n).fill(null).concat(v[n])]));
    fs.writeFileSync('dist/lang/'+lang+'.js','globalThis.plyCopy='+JSON.stringify(dict)+';');
  });
  const urls=[];
  const template=fs.readFileSync('web/index.html','utf8');
  for(const [path,title] of Object.entries(routes)){
    if(aliases[path])continue;
    const file='dist'+(path==='/'?'':path)+'/index.html';
    const english=fs.readFileSync(file,'utf8');
    const index=indexed.has(path);
    const links=index?[...languages,'x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+origin+localized(path,l==='x-default'?'en':l)+'">').join('\n'):'';
    if(index)fs.writeFileSync(file,english.replace('</head>',links+'\n</head>'));
    for(const lang of languages.slice(1)){
      const url=localized(path,lang),meta=localMeta(path,lang,metadata(path,title));
      const tags=['<title>'+esc(meta.title)+'</title>','<meta name="description" content="'+esc(meta.description)+'">','<link rel="canonical" href="'+meta.url+'">',
        ...Object.entries(meta).map(([key,value])=>'<meta property="og:'+key+'" content="'+esc(value)+'">'),
        index?links:'<meta data-language name="robots" content="noindex,follow">'];
      const body=render(url);
      assert(body.includes('<main')&&!body.includes('Page not found'),url);
      if(index){
        urls.push('<url><loc>'+meta.url+'</loc></url>');
        assert(body.includes('href="/'+lang+'/components"'),url);
      }
      fs.mkdirSync('dist'+url,{recursive:true});
      const output=template.replace('lang="en"','lang="'+lang+'"'+(lang==='ar'?' dir="rtl"':''))
        .replace('<!-- page metadata -->',()=>tags.join('\n')+'<script src="lang/'+lang+'.js?v=19"></script>')
        .replace('<div id="root"></div>',()=>'<div id="root">'+body+'</div>');
      fs.writeFileSync('dist'+url+'/index.html',output);
    }
  }
  const file='dist/sitemap.xml';
  fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace('</urlset>',urls.join('\n')+'\n</urlset>'));
  console.log(urls.length,'localized sitemap entries');
}
