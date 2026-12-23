import items from "./catalog.json" with {type:"json"};
import {freeItems} from "./access.js";

// premium identifies the build input, not the license tier.
export const sourceId = name => name === "login" ? "sign-in" : name;
const catalog = items.map(item => ({
  ...item, pro: !freeItems.includes(sourceId(item.name))
}));
export const totals = Object.fromEntries(["Components","Blocks","Screens"].map(section =>
  [section, catalog.filter(i => i.section === section && !i.concept).length]
));
export default catalog;
