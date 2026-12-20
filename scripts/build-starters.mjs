import fs from "node:fs";
import catalog from "../web/catalog.json" with { type: "json" };
const w = fs.readFileSync("starters/Workspace.tsx", "utf8"),
  css = fs.readFileSync("starters/workspace.css", "utf8");
for (const i of catalog.filter((i) => i.screen || i.name === "sidebar")) {
  const files = ["Workspace.tsx", "workspace.css"].map((name, j) => ({
    path: "starters/" + name,
    type: "registry:component",
    target: "@components/plywave/" + i.name + "/" + name,
    content: j
      ? css
      : w
          .replace(/view\s*=\s*"crm-contacts"/, 'view="' + i.name + '"')
          .replace(
            /title\s*=\s*"Contacts"/,
            "title=" + JSON.stringify(i.title),
          ),
  }));
  fs.writeFileSync(
    "public/r/" + i.name + ".json",
    JSON.stringify({
      name: i.name,
      type: "registry:block",
      title: i.title,
      description: i.desc,
      files,
    }),
  );
}
