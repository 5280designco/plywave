import fs from "node:fs";
import catalog, {sourceId} from "../web/inventory.js";
import {freeLooks} from "../web/access.js";
import {looks} from "../web/looks.js";

export function packageAgent(directory, full) {
  const items = catalog.filter(i=>!i.concept && (full || !i.pro)).map(i=>{
    const id = sourceId(i.name);
    const file = "public/r/"+id+".json";
    const source = full && !i.premium ? file : directory+"/"+file;
    const record = JSON.parse(fs.readFileSync(source,"utf8"));
    if (!record.files?.length || record.files.some(f=>!f.content?.trim() || !f.target))
      throw Error("Missing source for "+id);
    return {name:i.name,title:i.title,section:i.section,category:i.category,description:i.desc,id};
  });
  const styles=looks.filter(([id])=>full || freeLooks.includes(id));
  fs.mkdirSync(directory+"/web",{recursive:true});
  for(const name of ["lexicon.mjs","translations.json","extended.json"])fs.copyFileSync("web/"+name,directory+"/web/"+name);
  fs.copyFileSync("edit-plan.mjs",directory+"/edit-plan.mjs");
  fs.copyFileSync("mcp-tools.mjs",directory+"/mcp-tools.mjs");
  fs.copyFileSync("MCP.md",directory+"/MCP.md");
  fs.copyFileSync("plywave-mcp.mjs",directory+"/plywave-mcp.mjs");
  fs.writeFileSync(directory+"/agent-index.json",JSON.stringify({items,styles}));
}
