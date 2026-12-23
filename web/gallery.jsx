import {freeItems} from "./access.js";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bookmark, Search, ChevronDown } from "lucide-react";
import { LayoutGroup } from "motion/react";
import { looks } from "./studio";
import catalog from "./inventory.js";

// Width in design pixels. Keep desktop sections wide enough for their container queries.
const sizes = {
  "kpi-drilldown": 680,
  "signup-form": 432,
  "logo-marquee": 840,
  "plan-comparison": 925,
  "command-palette": 484,
  "notification-center": 340,
  "file-upload": 490,
  "otp-input": 380,
  "changelog-feed": 820,
  "sign-in": 432,
  "page-header": 920,
  "empty-states": 650,
  "login-centered": 1000,
  "site-header": 1100,
  "site-footer": 920,
  "hero-section": 1120,
  "faq-section": 700,
  "contact-section": 980,
  "blog-grid": 1040,
  "comparison-table": 960,
  "stats-band": 920,
  "cta-section": 800,
  "newsletter-signup": 790,
  sidebar: 540,
  login: 432,
};
const order = [
  "kpi-drilldown",
  "sign-in",
  "blog-grid",
  "command-palette",
  "stats-band",
  "file-upload",
  "hero-section",
  "plan-comparison",
  "signup-form",
  "page-header",
  "faq-section",
  "logo-marquee",
  "sidebar",
  "newsletter-signup",
  "contact-section",
  "changelog-feed",
  "empty-states",
  "comparison-table",
  "login-centered",
  "notification-center",
  "cta-section",
  "otp-input",
  "site-header",
  "site-footer",
  "login",
];
const blocks = catalog
  .filter((i) => i.section === "Blocks" && !i.concept)
  .sort((a, b) => (order.indexOf(a.name) >>> 0) - (order.indexOf(b.name) >>> 0));
const firstScreens = [
  "metrics-dashboard",
  "project-board",
  "month-calendar",
  "team-directory",
];
const screens = catalog
  .filter((i) => i.screen && !i.concept)
  .sort(
    (a, b) =>
      (firstScreens.indexOf(a.name) >>> 0) -
      (firstScreens.indexOf(b.name) >>> 0),
  );
const featured = ["precision-dial", "line-chart", "switch", "calendar", "button", "elastic-slider",
  "tag-input", "gauge", "rating", "image-compare", "metric-card", "hold-to-confirm"];
const components = catalog.filter(i => i.section === "Components" && !i.concept)
  .sort((a, b) => (featured.indexOf(a.name) >>> 0) - (featured.indexOf(b.name) >>> 0));
const categories = [...new Set(components.map(i => i.category))].sort();
const wide = new Set(["sortable-data-table", "tree-table", "filter-toolbar", "resizable-panels",
  "rich-text-editor", "streamgraph", "treemap", "ridgeline", "activity-heatmap", "slope-chart"]);
function Preview({ item, look, children }) {
  const stage = useRef(null),
    surface = useRef(null);
  const control = item.section === "Components";
  const width = item.premium ? (control ? 370 : 490) : control ? (wide.has(item.name) ? 540 : 350) : item.screen ? 760 : sizes[item.name] || 720;
  useEffect(() => {
    const outer = stage.current,
      inner = surface.current;
    const resize = () => {
      const w = outer.clientWidth,
        h = outer.clientHeight;
      if (!w || !h || !inner.offsetWidth) return;
      const z = Math.min(
        1,
        (w - 34) / inner.offsetWidth,
        (h - 34) / Math.max(1, inner.offsetHeight),
      );
      inner.style.setProperty("--block-scale", z);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(outer);
    observer.observe(inner);
    resize();
    return () => observer.disconnect();
  }, [width]);
  return (
    <div
      className="blockScene pw-stage"
      ref={stage}
      data-ply={look}
      data-kind={item.name}
    >
      <div className={control ? "controlSurface" : "blockSurface"} ref={surface} style={{ width }}>
        <LayoutGroup id={"gallery-" + item.name}>{children}</LayoutGroup>
      </div>
    </div>
  );
}
export function Gallery({ section, demos, look, change, saved, toggle }) {
  const isScreens = section === "Screens";
  const controls = section === "Components";
  const [category, setCategory] = useState("");
  const combined=section==="Pro";
  const [tier,choose]=useState(()=>combined?"Pro":new URLSearchParams(location.search).get("filter")==="pro"?"Pro":"All");
  const [group,selectGroup]=useState("All");
  const items = combined ? [...components,...blocks,...screens].filter(i=>i.pro) : controls ? components : isScreens ? screens : blocks;
  const plural = combined?"patterns":section.toLowerCase(),
    singular = plural.slice(0, -1);
  const [q, query] = useState(""),
    [only, showSaved] = useState(false);
  const current = look || "liquid";
  useEffect(() => {
    if (!look) change("liquid");
  }, [look]);
  const filtered = items.filter(
    (i) =>
      (tier==="All"||(tier==="Free"?freeItems.includes(i.name):i.pro)) &&
      (group==="All"||group===i.section)&&(!only || saved.includes(i.name)) && (!category || category === i.category) &&
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((term) =>
          (i.title + " " + i.desc + " " + i.name + " " + i.category).toLowerCase().includes(term),
        ),
  );
  return (
    <main className="wrap blockPage" data-gallery={plural}>
      <div className="blockHeading">
        <div>
          <h1>
            {section} <span>{items.length}</span>
          </h1>
          <p>
            Try a {singular} in the grid or open it for the full preview and
            code.
          </p>
        </div>
        <div className="blockFilters">
          <label className="field">
            <Search />
            <input
              type="search"
              aria-label={"Search " + plural}
              placeholder={"Search " + plural + "…"}
              value={q}
              onChange={(e) => query(e.target.value)}
            />
          </label>
          {controls && (
            <select className="categoryFilter" value={category} aria-label="Category"
              onChange={e => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          )}
          <button
            className="btn"
            aria-pressed={only}
            onClick={() => showSaved(!only)}
          >
            <Bookmark fill={only ? "currentColor" : "none"} />
            Saved
          </button>
        </div>
      </div>
      <div className="proTabs" role="group" aria-label="Filter library">
          {(combined?["All","Components","Blocks","Screens"]:controls?["All","Free","Pro"]:["All","Pro"]).map(v=>
            <button key={v} aria-pressed={(combined?group:tier)===v} onClick={()=>{
              if(combined)selectGroup(v);else choose(v);
              setCategory("");
              const url=new URL(location.href);
              if(!combined&&v==="Pro")url.searchParams.set("filter","pro");else url.searchParams.delete("filter");
              history.replaceState({}, "", url);
            }}>{v} <small>{items.filter(i=>v==="All"||(combined?i.section===v:v==="Pro"?i.pro:freeItems.includes(i.name))).length}</small></button>)}
          {!combined&&<a href="/pro">All Pro previews <ArrowUpRight size={14}/></a>}
        </div>
      <div className="allStyles">
        <div
          className="lookStrip"
          role="group"
          aria-label={"Style all " + plural}
        >
          {looks.map(([id, name]) => (
            <button
              type="button"
              key={id}
              aria-pressed={current === id}
              onClick={() => change(id)}
            >
              <span data-ply={id} className="pw-stage">
                <i className="pw-primary" />
              </span>
              {name}
            </button>
          ))}
        </div>
        <label className="blockSelect">
          <span className="blockDot pw-stage" data-ply={current} />
          {looks.find(([id]) => id === current)[1]}
          <ChevronDown size={16} />
          <select
            aria-label={"Style all " + plural}
            value={current}
            onChange={(e) => change(e.target.value)}
          >
            {looks.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <span className="totalBlocks" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? singular : plural}
        </span>
      </div>
      <div className="blockGrid">
        {filtered.map((i) => (
          <article className="blockItem" key={i.name} aria-label={i.title}>
            <Preview item={i} look={current}>
              {demos[i.name]||<div className="pw-panel">Hosted preview · {i.title}</div>}
            </Preview>
            <div className="blockCaption">
              <a href={i.path}>
                {i.title} {i.pro?<small className="pwProTag">Pro</small>:freeItems.includes(i.name)?<small>Free</small>:null}
                <ArrowUpRight size={16} />
              </a>
              <button
                aria-label={"Bookmark " + i.title}
                aria-pressed={saved.includes(i.name)}
                onClick={() => toggle(i.name)}
              >
                <Bookmark
                  size={17}
                  fill={saved.includes(i.name) ? "currentColor" : "none"}
                />
              </button>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="noBlocks">
          <h2>
            {only && !q
              ? "No saved " + plural + " yet"
              : "No matching " + plural}
          </h2>
          {controls && (
            <select className="categoryFilter" value={category} aria-label="Category"
              onChange={e => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          )}
          <button
            className="btn"
            onClick={() => {
              query("");
              setCategory("");
              showSaved(false);selectGroup("All");choose(combined?"Pro":"All");
            }}
          >
            Show all {plural}
          </button>
        </div>
      )}
    </main>
  );
}
