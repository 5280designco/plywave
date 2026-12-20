import { readFile } from "node:fs/promises";
export const rawStyles = {
  name: "plywave-materials",
  setup(context) {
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
