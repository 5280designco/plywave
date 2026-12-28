import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bare,langOf,localized,languages,locales,fold,searchText,tr,indexed} from '../web/i18n.js';
import {routes,aliases} from '../web/routes.js';
import catalog from '../web/inventory.js';
const map=readFileSync('dist/sitemap.xml','utf8');
let count=0;
for(const l of languages){
  if(l!=="en")for(const item of catalog)assert.notEqual(tr(item.desc,l),item.desc,l+" "+item.name);
  for(const p of Object.keys(routes)){
    if(aliases[p])continue;
    const url=localized(p,l);
    assert.equal(bare(url),p);
    assert.equal(langOf(url),l);
    const file=readFileSync('dist'+url+'/index.html','utf8');
    assert(file.includes('lang="'+l+'"'));
    assert(file.includes('rel="canonical" href="https://plywave.dev'+url+'"'),url);
    assert(file.includes('src="app.js'));
    assert(file.includes('href="style.css'));
    if(indexed.has(p)){
      for(const alt of [...languages,'x-default'])assert(file.includes('hreflang="'+alt+'"'),url);
      assert(map.includes('<loc>https://plywave.dev'+url+'</loc>'));
    }else if(l!=='en')assert(file.includes('noindex,follow'));
    if(p==='/'){
      assert(file.includes(tr('One library.',l)));
      const menus=[...file.matchAll(/<label class="languagePicker"[^>]*>(.*?)<\/label>/gs)];
      assert.equal(menus.length,2,url);
      for(const [,menu] of menus){
        const options=[...menu.matchAll(/<option [^>]*value="([^"]+)"[^>]*>([^<]+)<\/option>/g)];
        assert.equal(options[0][2],"English",url);
        assert.deepEqual(options.map(([,value,text])=>[value,text]),Object.entries(locales),url);
      }
    }
    if(p==='/pricing')assert(file.includes(tr('per year',l)));
    if(p==='/components/screens')assert(file.includes(tr('Project board',l)));
    count++;
  }
  assert(searchText(catalog.find(i=>i.name==='button')).includes(fold(tr('Button',l))));
  assert.equal(localized('/api/mcp',l),'/api/mcp');
  assert.equal(localized('/plywave-free.zip',l),'/plywave-free.zip');
  assert.equal(localized('/builder?style=liquid#editor',l),localized('/builder',l)+'?style=liquid#editor');
}
console.log(count,'canonical pages and locale routing verified');
