import { readFile } from "node:fs/promises";
export const rawStyles = {
  name: "plywave-materials",
  setup(context) {
    // Prerender and MCP use the complete dictionary. Browsers load one language.
    if(context.initialOptions.platform!=="node")
      context.onLoad({filter:/extended\.json$/},()=>({contents:"export default globalThis.plyCopy || {}",loader:"js"}));
    context.initialOptions.jsxImportSource="ply-local";
    context.onResolve({filter:/^ply-local(\/jsx-runtime)?$/},()=>({path:process.cwd()+"/web/locale-runtime.js"}));
    context.onResolve(
      { filter: /\/(Canvas\.jsx|canvas\.css)\?raw$/ },
      ({ path }) => ({
        path: path.split("/").pop().split("?")[0],
        namespace: "builder-source",
      }),
    );
    context.onLoad(
      { filter: /.*/, namespace: "builder-source" },
      async ({ path }) => ({
        contents: await readFile("web/" + path, "utf8"),
        loader: "text",
      }),
    );
    context.onResolve({ filter: /looks\.css\?raw$/ }, () => ({
      path: "plywave-styles",
      namespace: "raw-css",
    }));
    context.onLoad({ filter: /.*/, namespace: "raw-css" }, async () => ({
      contents: await readFile("registry/looks.css", "utf8"),
      loader: "text",
    }));
  },
};
