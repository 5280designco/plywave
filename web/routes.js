import {comparisonMeta} from "./comparisons.js";
import {guides} from "./guides.js";
import { products } from "./products.js";
import pages from "./pages.json" with { type: "json" };
import catalog from "./inventory.js";
export const sections = {
  Components: "/components",
  Styles: "/styles",
  Blocks: "/components/blocks",
  Screens: "/components/screens",
  Builder: "/builder",
  "AI & MCP": "/docs/ai",
  Docs: "/docs/introduction",
  Templates: "/templates",
  Pricing: "/pricing",
};
export const routes = {
  "/": "React UI library",
  "/styles": "Style studio",
  "/styles/compare": "Compare styles",
  "/builder": "Page builder",
  "/playground": "AI Playground",
  "/components": "Components",
  "/components/blocks": "Blocks",
  "/components/screens": "Screens",
  "/docs": "Documentation",
  "/showcase": "Showcase",
  "/pricing": "Pricing",
  "/pro": "Pro",
  "/templates": "Templates",
  "/templates/plywave-crm": "Plywave CRM",
  "/blog": "Journal",
  "/account": "Dashboard",
  "/account/saved": "My library",
  "/components/free": "Free collection",
  "/components/pro": "Pro",
};
for(const [url,guide] of Object.entries({...guides,...comparisonMeta}))routes[url]=guide.title;
for (const product of products) routes["/templates/" + product.slug] = product.name;
for (const [path, [title]] of Object.entries(pages)) routes[path] = title;
for (const item of catalog) routes[item.path] = item.title;
export const aliases = {
  "/templates/arc-crm": "/templates/plywave-crm",
  "/blocks": "/components/blocks",
  "/screens": "/components/screens",
  "/docs": "/docs/introduction",
  "/changelog": "/docs/changelog",
  "/mcp": "/docs/ai",
  "/ai": "/docs/ai",
  "/showcase/": "/showcase",
};
