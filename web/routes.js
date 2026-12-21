import { products } from "./products.js";
import pages from "./pages.json" with { type: "json" };
import catalog from "./catalog.json" with { type: "json" };
export const sections = {
  Components: "/components",
  Styles: "/styles",
  Blocks: "/components/blocks",
  Screens: "/components/screens",
  Builder: "/builder",
  Docs: "/docs/introduction",
  Templates: "/templates",
  Pricing: "/pricing",
};
export const routes = {
  "/": "React UI library",
  "/styles": "Style studio",
  "/builder": "Page builder",
  "/components": "Components",
  "/components/blocks": "Blocks",
  "/components/screens": "Screens",
  "/docs": "Documentation",
  "/showcase": "Showcase",
  "/pricing": "Pricing",
  "/pro": "Design briefs",
  "/templates": "Templates",
  "/templates/plywave-crm": "Plywave CRM",
  "/blog": "Journal",
  "/compare": "Compare",
  "/account": "My library",
  "/components/free": "Free collection",
  "/components/pro": "Studio briefs",
};
for (const product of products) routes["/templates/" + product.slug] = product.name;
for (const [path, [title]] of Object.entries(pages)) routes[path] = title;
for (const item of catalog) routes[item.path] = item.title;
export const aliases = {
  "/templates/arc-crm": "/templates/plywave-crm",
  "/blocks": "/components/blocks",
  "/screens": "/components/screens",
  "/docs": "/docs/introduction",
  "/changelog": "/docs/changelog",
  "/ai": "/docs/ai",
  "/showcase/": "/showcase",
};
