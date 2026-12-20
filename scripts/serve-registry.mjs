import http from "node:http";
import fs from "node:fs";
const origin = "http://127.0.0.1:4512";
const catalog = JSON.parse(fs.readFileSync("web/catalog.json"));
const items = new Set(
  JSON.parse(fs.readFileSync("registry.json")).items.map(
    (i) => "/r/" + i.name + ".json",
  ),
);
http
  .createServer((request, response) => {
    const path = new URL(request.url, origin).pathname;
    if (path === "/r/registry.json" || path === "/r/catalog.json") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(
        path.includes("catalog")
          ? JSON.stringify(catalog)
          : fs.readFileSync("registry.json"),
      );
      return;
    }
    if (path === "/" || path === "/llms.txt") {
      response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(fs.readFileSync("llms.txt"));
      return;
    }
    if (path.startsWith("/components/")) {
      const slug = path
        .replace(/\/markdown$/, "")
        .split("/")
        .pop();
      const entry = catalog.find((i) => i.name === slug);
      if (entry) {
        response.writeHead(200, {
          "Content-Type": "text/plain; charset=utf-8",
        });
        response.end(
          entry.title +
            "\n\n" +
            entry.desc +
            "\n\n" +
            (entry.concept
              ? "Design brief"
              : origin +
                "/r/" +
                (slug === "login" ? "sign-in" : slug) +
                ".json"),
        );
        return;
      }
    }
    if (
      !items.has(path) &&
      !(/^\/r\/[a-z0-9-]+\.json$/.test(path) && fs.existsSync("public" + path))
    ) {
      response.writeHead(404);
      response.end();
      return;
    }
    const item = JSON.parse(fs.readFileSync("public" + path));
    item.registryDependencies = item.registryDependencies?.map((dep) =>
      dep.replace("http://127.0.0.1:4512/r/", origin + "/r/"),
    );
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify(item));
  })
  .listen(4512, "127.0.0.1", () => {
    console.log("Local registry running. In your React project run:");
    console.log(
      "npx shadcn@latest add " +
        origin +
        "/r/plywave-foundation.json " +
        origin +
        "/r/precision-dial.json",
    );
  });
