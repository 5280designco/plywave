import {Language} from "./locale-runtime";
import {LanguagePicker,Suggest} from "./language";
import {bare,langOf,localMeta,localized,languages,indexed,fold,searchText} from "./i18n.js";
import {Comparison} from "./compare";
import {comparisonMeta} from "./comparisons";
import {Guide} from "./guide";
import {guides,metadata} from "./guides.js";
import {Dashboard} from "./dashboard";
import {UserRound} from "lucide-react";
import {activeBrand,brandCSS} from "./brand";
import {CompareStudio} from "./studio";
import {AgentSetup,ItemPrompt} from "./agents";
import {AccessProvider,Kit,Unlock,useAccess} from "./access.jsx";
import {freeItems} from "./access.js";
import {Playground} from "./playground";
import { Builder } from "./builder";
import { Collection, Templates, Pricing, Product } from "./store";
import { products } from "./products";
import { Gallery } from "./gallery";
import "../registry/foundation.css";
import { createRoot } from "react-dom/client";
import { useState as state, useEffect as effect, useRef } from "react";
import {
  Search,
  Sun,
  Moon,
  ArrowRight,
  ArrowUpRight,
  Copy,
  Check,
  Terminal,
  X,
  Menu,
  Bookmark,
  Code2,
  Layers,
  Boxes,
  Monitor,
  BookOpen,
  Command,
  SlidersHorizontal,
  ChartSpline,
  MousePointer2,
  AudioLines,
  PanelsTopLeft,
  TextCursor,
  RotateCcw,
} from "lucide-react";
import { KpiDrilldown } from "../registry/blocks/kpi-drilldown/kpi-drilldown";
import { Studio, Picker, Strip, GetStyle, useLook, looks } from "./studio";
import catalog from "./inventory.js";
import { Showroom } from "./showroom";
import { demos } from "./demos";
import { writeClipboard } from "../lib/use-copy-feedback";

import Workspace from "../starters/Workspace";
import pages from "./pages.json";
import { sections, routes, aliases } from "./routes";
import { extras } from "./extras";
import patterns,{style as patternStyle} from "../paid/previews.jsx";
Object.assign(demos, extras);
for(const [name,Demo] of Object.entries(patterns)) demos[name]=<Demo/>;
demos["kpi-drilldown"] = <KpiDrilldown />;
for (const item of catalog)
  if (item.screen || item.name === "sidebar")
    demos[item.name] = <Workspace view={item.name} title={item.title} />;
demos.login = demos["sign-in"];

const install = (name) =>
  "node ./plywave-kit/plywave.mjs add " + name;
function Logo() {
  return (
    <a className="logo" href="/">
      <img src="/mark.svg" width="39" alt="" />
      Plywave
    </a>
  );
}
function DashboardLink() {
  return (
    <a aria-label="Dashboard" title="Dashboard and saved items" href="/account">
      <UserRound size={19} />
    </a>
  );
}
const icons = {
  Components: Boxes,
  Blocks: Layers,
  Screens: Monitor,
  Actions: MousePointer2,
  Inputs: SlidersHorizontal,
  Disclosure: PanelsTopLeft,
  Data: ChartSpline,
  Feedback: AudioLines,
  Text: TextCursor,
};
const find = (n) => catalog.find((i) => i.name === n);
const featured = [
  "line-chart",
  "precision-dial",
  "switch",
  "elastic-slider",
  "wave-text",
  "rating",
];
function Clip({ value, children }) {
  const [status, set] = state("");
  return (
    <button
      className="btn clip"
      onClick={async () => {
        try {
          await writeClipboard(value);
          set("Copied");
        } catch {
          set("Copy failed");
        }
        setTimeout(() => set(""), 1800);
      }}
    >
      {status || children}
      {status === "Copied" ? <Check /> : <Copy />}
    </button>
  );
}
function Modal({ close, children }) {
  const el = useRef();
  effect(() => {
    let d = el.current;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={el}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
    >
      <div className="modal">
        {children}
        <button aria-label="Close" className="close" onClick={close}>
          <X />
        </button>
      </div>
    </dialog>
  );
}
function Results({ items, choose, saved, toggle }) {
  return (
    <div>
      {items.map((i) => {
        let Icon = icons[i.category] || Boxes;
        return (
          <div className="entry" key={i.name}>
            <a
              className="result"
              href={i.path}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey) {
                  e.preventDefault();
                  choose(i);
                }
              }}
            >
              <Icon />
              <span>
                <b>{i.title}</b>
                <small>{i.desc}</small>
              </span>
              <em>{i.pro ? "Pro" : freeItems.includes(i.name) ? "Free" : "Kit"}</em>
            </a>
            {toggle && (
              <button
                className="save"
                aria-label={"Bookmark " + i.title}
                aria-pressed={saved.includes(i.name)}
                onClick={() => toggle(i.name)}
              >
                <Bookmark
                  size={17}
                  fill={saved.includes(i.name) ? "currentColor" : "none"}
                />
              </button>
            )}
          </div>
        );
      })}
      {!items.length && <p>No matches. Try a different search or filter.</p>}
    </div>
  );
}
const filter = (i, q) =>
  fold(q)
    .trim()
    .split(/\s+/)
    .every((w) =>
      searchText(i)
        .includes(w),
    );
function Lookup({ close, choose }) {
  const [q, set] = state("");
  const setup = q.trim() && filter({
    title:"AI & MCP",name:"Connect your coding agent",category:"Setup",
    desc:"Plywave MCP server configuration Cursor VS Code Claude Code Codex installation"
  },q);
  const items = (
    q ? catalog.filter((i) => !i.concept && filter(i, q)) : featured.map(find)
  ).sort(
    (a, b) =>
      Number(b.title.toLowerCase().startsWith(q.toLowerCase())) -
      Number(a.title.toLowerCase().startsWith(q.toLowerCase())),
  );
  return (
    <Modal close={close}>
      <label className="field lookup">
        <Search />
        <input
          autoFocus
          placeholder="Search the entire library…"
          value={q}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (setup || items.length)) choose(setup?{path:"/docs/ai"}:items[0]);
          }}
        />
      </label>
      {/playground/i.test(q)&&<a className="btn" href="/playground" onClick={close}>AI Playground →</a>}
      {setup && <a className="btn" href="/docs/ai" onClick={close}>AI &amp; MCP · Connect your coding agent →</a>}
      {(!setup || items.length>0) && <Results items={items} choose={choose} />}
    </Modal>
  );
}
function Library({ page, choose, saved, toggle }) {
  const [q, set] = state(""),
    [kind, select] = state("All"),
    [cat, category] = state("All categories");
  const items = catalog
    .filter((i) =>
      page === "Design briefs"
        ? i.concept
        : page === "Free collection"
          ? freeItems.includes(i.name)
          : page === "My library"
            ? saved.includes(i.name)
            : !i.concept && i.section === page,
    )
    .sort(
      (a, b) =>
        Number(!!a.concept) - Number(!!b.concept) ||
        Number(!!demos[b.name]) - Number(!!demos[a.name]),
    );
  const list = items.filter(
    (i) =>
      filter(i, q) &&
      (cat === "All categories" || cat === i.category) &&
      (kind === "All" ||
        (kind === "Saved"
          ? saved.includes(i.name)
          : kind === "Live"
            ? demos[i.name]
            : kind === "Briefs"
              ? i.concept
              : !i.concept)),
  );
  return (
    <main className="wrap library">
      {page==="My library"&&<a href="/account">← Dashboard</a>}
      <h1>{page}</h1>
      <p>
        {
          {
            "Design briefs":
              "Design briefs for future work. Save a brief and sketch your requirements before building.",
            Components:
              "Choose a control to try it, inspect the source or save a favorite.",
            Blocks:
              "Ready-made sections for forms, navigation and product pages.",
            Screens:
              "Sixteen interactive starter layouts. Try the sample data and unlock the source with a paid plan.",
            "My library":
              "Your bookmarked items and notes are stored in this browser.",
            "Free collection":
              "Six controls with free source and three styles.",
          }[page]
        }
      </p>
      <div className="tools">
        <label className="field">
          <Search />
          <input
            placeholder={"Search " + page.toLowerCase()}
            value={q}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        {page === "Components" && (
          <select
            value={cat}
            onChange={(e) => category(e.target.value)}
            aria-label="Category"
          >
            {["All categories", ...new Set(items.map((i) => i.category))].map(
              (c) => (
                <option key={c}>{c}</option>
              ),
            )}
          </select>
        )}
      </div>
      <div className="tabs">
        {(page === "Design briefs"
          ? ["All"]
          : page === "Screens"
            ? ["All", "Saved"]
            : ["All", "Saved"]
        ).map((k) => (
          <button key={k} aria-pressed={kind === k} onClick={() => select(k)}>
            {k}
          </button>
        ))}
        <span>{list.length} results</span>
      </div>
      <Results items={list} {...{ choose, saved, toggle }} />
    </main>
  );
}
function Home({ choose, look, change }) {
  // A rotating preview stays local until someone chooses a style.
  const [preview, setPreview] = state(look || looks[0][0]);
  const timer = useRef(null);
  effect(() => {
    timer.current = window.setInterval(() => {
      if (document.hidden) return;
      setPreview((id) => {
        const index = looks.findIndex(([key]) => key === id);
        return looks[(index + 1) % looks.length][0];
      });
    }, 2000);
    return () => window.clearInterval(timer.current);
  }, []);
  function selectStyle(id) {
    window.clearInterval(timer.current);
    setPreview(null);
    change(id);
  }
  const current = preview ?? look;
  return (
    <main>
      <Showroom look={current} change={selectStyle} />
      <div className="wrap">
        <Collection home />
      </div>
      <section className="wrap featured">
        <div className="between">
          <h2>Featured components</h2>
          <a href="/components">
            View all <ArrowRight />
          </a>
        </div>
        <Strip look={current} change={selectStyle} />
        <div className="grid">
          {featured.map((n) => (
            <article className="tile" key={n}>
              <div className="demo pw-stage" data-ply={current}>
                {demos[n]}
              </div>
              <button onClick={() => choose(find(n))}>
                {find(n).title}
                <ArrowUpRight />
              </button>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap more">
        <div className="between">
          <h2>Start with a screen</h2>
          <a href="/components/screens">
            All screens <ArrowRight size={16} />
          </a>
        </div>
        <div className="screen-grid">
          {["crm-contacts", "project-board", "metrics-dashboard"].map((n) => (
            <Mini key={n} item={find(n)} look={current} />
          ))}
        </div>
      </section>
    </main>
  );
}
function Mini({ item, look }) {
  return (
    <a className="mini" href={item.path}>
      <div
        inert={true}
        className={look ? "pw-stage" : undefined}
        data-ply={look}
      >
        <Workspace view={item.name} title={item.title} />
      </div>
      <span className="between">
        {item.title}
        <ArrowUpRight size={16} />
      </span>
    </a>
  );
}
function Cards({ paths }) {
  return (
    <div className="links">
      {paths.map((path) => (
        <a key={path} href={path}>
          <span>
            <b>{routes[path]}</b>
            <small>
              {pages[path]?.[1] || catalog.find((i) => i.path === path)?.desc}
            </small>
          </span>
          <ArrowUpRight size={18} />
        </a>
      ))}
    </div>
  );
}
function Accent() {
  const [value, set] = state(
    typeof document === "undefined"
      ? "orange"
      : document.documentElement.dataset.accent,
  );
  return (
    <>
      <div className="tabs">
        {["orange", "blue", "green", "violet", "rose"].map((t) => (
          <button
            key={t}
            aria-pressed={t === value}
            onClick={() => {
              set(t);
              document.documentElement.dataset.accent = t;
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="play">{demos.switch}</div>
      <pre>{'<html data-theme="dark" data-accent="' + value + '">'}</pre>
    </>
  );
}
function Detail({ item: i, saved, toggle, look, change }) {
  const {plan}=useAccess();
  const key=i.name==="login"?"sign-in":i.name;
  const free=freeItems.includes(key);
  const allowed=free||!!plan;
  const url=free?"/r/"+key+".json":"/api/access?action=item&name="+key;
  const live = demos[i.name],
    brief = i.premium && !live,
    starter = i.screen || i.name === "sidebar";
  const [tab, set] = state(live ? "Preview" : "Source"),
    [data, load] = state(),
    [file, pick] = state(0),
    [tick, reset] = state(0),
    [note, edit] = state(localStorage["note-" + i.name] || "");
  const peer = catalog
    .filter((j) => j.section === i.section && !j.concept && j !== i)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
  function score(j) {
    return (
      (j.category === i.category ? 1 : 0) +
      i.name.split("-").filter((w) => j.name.includes(w)).length * 3 +
      (demos[j.name] ? 1 : 0)
    );
  }
  effect(() => {
    if(brief||!allowed||tab==="Preview"||tab==="Use with AI")return;
    const controller=new AbortController();
    fetch(url,{signal:controller.signal,cache:"no-store"})
      .then(r=>{if(!r.ok) throw Error();return r.json()})
      .then(load).catch(()=>{if(!controller.signal.aborted)load(false)});
    return ()=>controller.abort();
  },[url,allowed,brief,tab]);
  return (
    <main className="wrap focusPage">
      <a className="crumb" href={sections[i.section]}>
        ← {i.section}
      </a>
      <div className="between">
        <h1>{i.title} <small className="pwProTag">{i.pro?"Pro":"Free"}</small></h1>
        <button className="btn" onClick={() => toggle(i.name)}>
          <Bookmark fill={saved.includes(i.name) ? "currentColor" : "none"} />
          {saved.includes(i.name) ? "Saved" : "Save"}
        </button>
      </div>
      <p>{i.desc}</p>
      {["sidebar","login"].includes(i.name)&&<div className="tabs" style={{flexWrap:"wrap"}}>
        {(i.name==="sidebar"?["workspace-sidebar","sidebar-rail","docs-sidebar","inbox-sidebar"]:["login-centered","login-immersive","login-split","glass-split-signin","sign-in"]).map(id=><a className="btn" key={id} href={find(id).path}>{find(id).title}</a>)}
      </div>}
      {brief ? (
        <section className="brief">
          <h2>Hosted preview</h2>
          <p>
            This preview is available on the hosted version of Plywave.
          </p>
          <label>
            What should this {i.section.slice(0, -1).toLowerCase()} do in your
            project?
            <textarea
              placeholder="Describe the interaction, data and edge cases…"
              value={note}
              onChange={(e) => {
                edit(e.target.value);
                localStorage["note-" + i.name] = e.target.value;
                if (e.target.value && !saved.includes(i.name)) toggle(i.name);
              }}
            />
          </label>
          <Clip value={[i.title, i.desc, note].join("\n")}>Copy brief</Clip>{" "}
          <a className="btn" href="/account/saved">
            Saved items
          </a>
        </section>
      ) : (
        <>
          <div className="tabs">
            {[...(live ? ["Preview"] : []), "Source", "Install", "Use with AI"].map((t) => (
              <button key={t} aria-pressed={tab === t} onClick={() => set(t)}>
                {t}
              </button>
            ))}
            {tab === "Preview" && (
              <button className="reset" onClick={() => reset(tick + 1)}>
                <RotateCcw size={15} />
                Reset
              </button>
            )}
          </div>
          {tab === "Preview" ? (
            <>
              <Picker {...{ look, change }} />
              <div
                data-ply={look || undefined}
                className={
                  "pw-stage play large " +
                  (starter
                    ? "showScreen"
                    : i.section === "Blocks"
                      ? "blockPreview"
                      : "")
                }
                key={tick}
              >
                {live}
              </div>
              {i.section !== "Components" && (
                <p>
                  Interactive sample. Use fictional data. Changes reset when you
                  leave the page.
                </p>
              )}
            </>
          ) : tab==="Use with AI" ? (
            <ItemPrompt item={i} {...{look,change,Clip}}/>
          ) : !allowed ? (
            <div className="buyPanel"><h2>{i.title} source</h2>
              <p>Get the React files, installation instructions and all 30 styles with any paid plan.</p>
              <Unlock/> <a className="btn" href="/components/free">Browse free controls</a>
            </div>
          ) : tab === "Source" ? (
            data ? (
              <>
                <div className="between">
                  <select
                    aria-label="Source file"
                    value={file}
                    onChange={(e) => pick(+e.target.value)}
                  >
                    {data.files.map((f, k) => (
                      <option key={k} value={k}>
                        {f.path.split("/").pop()}
                      </option>
                    ))}
                  </select>
                  <Clip value={data.files[file].content}>Copy source</Clip>
                </div>
                <pre>{data.files[file].content}</pre>
              </>
            ) : data === false ? (
              "Source unavailable"
            ) : (
              "Loading source…"
            )
          ) : (
            <>
              <h2>Use in your project</h2>
              <p>
                Extract the kit into <code>plywave-kit</code> at the root of your React project.
                Run the command below, then install any packages it lists.
              </p>
              <Kit className="btn primary"/>{" "}
              <a className="btn" href="/docs/installation">
                Setup guide
              </a>
              <Commands name={i.name === "login" ? "sign-in" : i.name} />
              {look && <GetStyle look={look} />}
              {starter && (
                <pre>
                  {'<Workspace view="' +
                    i.name +
                    '" title="' +
                    i.title +
                    '" />'}
                </pre>
              )}
              <a
                className="out"
                href={url}
                download
              >
                Download registry JSON ↓
              </a>
            </>
          )}
        </>
      )}
      <h2 className="next">Explore related source</h2>
      <Cards paths={peer.map((p) => p.path)} />
    </main>
  );
}
function Commands({ name }) {
  return (
    <div className="commands">
      <Clip value={install(name)}>{install(name)}</Clip>
    </div>
  );
}
function Content({ path }) {
  const docs = path.startsWith("/docs/"),
    content = pages[path],
    group = path.split("/")[1];
  const peers = Object.keys(pages).filter((p) =>
    p.startsWith("/" + group + "/"),
  );
  return (
    <main className={"wrap reading " + (docs ? "withNav" : "")}>
      {docs && (
        <aside>
          {peers.map((p) => (
            <a key={p} className={p === path ? "current" : ""} href={p}>
              {routes[p]}
            </a>
          ))}
        </aside>
      )}
      <div>
        {peers.length > 0 && !docs && (
          <a className="crumb" href={"/" + group}>
            ← {routes["/" + group]}
          </a>
        )}
        <h1>{content[0]}</h1>
        <p>{content[1]}</p>
        {content
          .slice(2)
          .map((s, i) => (i % 2 ? <p key={i}>{s}</p> : <h2 key={i}>{s}</h2>))}
        {path === "/docs/installation" && (
          <>
            <Kit className="btn primary"/>
            <Commands name="button" />
            <pre>
              {
                'import "@/components/plywave/foundation.css"\nimport { Button } from "@/components/plywave/button/button"\n\nexport function Save(){ return <Button>Save</Button> }'
              }
            </pre>
          </>
        )}
        {path === "/docs/ai" && (
          <AgentSetup Clip={Clip}/>
        )}
        {path === "/docs/motion" && (
          <div className="play">{demos["elastic-slider"]}</div>
        )}
        {path === "/docs/theming" && (
          <>
            <Accent />
            <a className="btn" href="/styles">
              Open style studio <ArrowRight />
            </a>
          </>
        )}
        {path === "/license" && <a className="btn" href="/license.txt">Read the full MIT license and copyright notice</a>}
        {docs ? (
          <a
            className="out"
            href={peers[(peers.indexOf(path) + 1) % peers.length]}
          >
            Next · {routes[peers[(peers.indexOf(path) + 1) % peers.length]]}
            <ArrowRight />
          </a>
        ) : (
          <Cards
            paths={
              group === "blog"
                ? peers.filter((p) => p !== path)
                : path === "/roadmap"
                    ? ["/pro", "/docs/changelog"]
                    : ["/license", "/privacy", "/terms"].filter(
                        (p) => p !== path,
                      )
            }
          />
        )}
      </div>
    </main>
  );
}
function Hub({ path }) {
  const isCRM = path === "/templates/plywave-crm",
    show = path === "/showcase";
  return (
    <main className="wrap focusPage">
      <h1>{routes[path]}</h1>
      {show ? (
        <>
          <p>
            A selection of editable workspaces for sales, project planning and
            analytics.
          </p>
          <div className="screen-grid">
            {catalog
              .filter((i) => i.screen)
              .map((i) => (
                <Mini key={i.name} item={i} />
              ))}
          </div>
        </>
      ) : isCRM ? (
        <>
          <p>
            Search contacts, filter deals by stage and keep notes on the active
            account.
          </p>
          <Workspace />
          <div className="actions">
            <a className="btn primary" href={find("crm-contacts").path}>
              Explore screen <ArrowRight />
            </a>
            <Kit premium/>
          </div>
        </>
      ) : (
        <>
          <p>
            {path === "/blog"
              ? "Field notes on motion, source ownership and practical React development."
              : "Evaluate UI libraries with the same implementation task."}
          </p>
          <Cards
            paths={Object.keys(pages).filter((p) => p.startsWith(path + "/"))}
          />
        </>
      )}
    </main>
  );
}
function App(){
  const [lang,setLang]=state(()=>langOf(location.pathname));
  effect(()=>{
    const sync=()=>setLang(langOf(location.pathname));
    window.addEventListener("ply-language",sync);
    window.addEventListener("popstate",sync);
    return ()=>{window.removeEventListener("ply-language",sync);window.removeEventListener("popstate",sync)};
  },[]);
  return <Language.Provider value={lang}><AccessProvider><style>{patternStyle}</style><Site lang={lang}/></AccessProvider></Language.Provider>
}
import {event as track} from "./traffic.mjs";
function Site({lang}) {
  const [look, change] = useLook();
  const [active,setActive]=state(activeBrand);
  effect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches
    )
      return;
    function reflect(e) {
      const panel = e.target.closest(
        '[data-ply="liquid"] .pw-panel, [data-ply="liquid"] .pw, [data-ply="liquid"] .alerts, [data-ply="liquid"] [data-ply-panel]',
      );
      if (!panel) return;
      const r = panel.getBoundingClientRect();
      panel.style.setProperty(
        "--gleam-x",
        ((e.clientX - r.left) / r.width) * 100 + "%",
      );
      panel.style.setProperty(
        "--gleam-y",
        ((e.clientY - r.top) / r.height) * 100 + "%",
      );
    }
    document.addEventListener("pointermove", reflect);
    return () => document.removeEventListener("pointermove", reflect);
  }, [look]);
  const route = () => {
    const path = bare(location.pathname);
    return aliases[path] || path;
  };
  const [page, go] = state(route),
    [modal, open] = state(null),
    [menu, show] = state(false),
    [theme, set] = state(localStorage.theme || "dark"),
    [saved, save] = state(JSON.parse(localStorage.plywaveSaved || "[]"));
  const close = () => open(null),
    choose = (i) => navigate(i.path),
    toggle = (n) =>
      save(saved.includes(n) ? saved.filter((v) => v !== n) : [...saved, n]);
  const product = products.find((p) => "/templates/" + p.slug === page);
  const item = catalog.find((i) => i.path === page);
  effect(()=>{if(item)track("component",item.name)},[item]);
  const index = Object.keys(sections).find((s) => sections[s] === page);
  function navigate(path) {
    history.pushState({}, "", localized(path,langOf(location.pathname)));
    dispatchEvent(new Event("popstate"));
  }
  effect(() => {
    const meta=localMeta(page,lang,metadata(page,routes[page]||"Page not found"));
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    document.querySelectorAll('link[hreflang],meta[data-language]').forEach(el=>el.remove());
    if(indexed.has(page)){
      for(const l of [...languages,'x-default']){
        const link=document.createElement('link');
        link.rel='alternate';link.hreflang=l;
        link.href='https://plywave.dev'+localized(page,l==='x-default'?'en':l);
        document.head.append(link);
      }
    }else if(lang!=='en'||page.startsWith('/account')){
      const tag=document.createElement('meta');
      tag.name='robots';tag.content='noindex,follow';tag.dataset.language='';document.head.append(tag)
    }
    document.title=meta.title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href",meta.url);
    document.querySelector('meta[name="description"]')?.setAttribute("content",meta.description);
    for(const key of ["url","title","description"])
      document.querySelector('meta[property="og:'+key+'"]')?.setAttribute("content",meta[key]);
  }, [page,lang]);
  effect(() => {
    document.documentElement.dataset.theme = localStorage.theme = theme;
  }, [theme]);
  effect(() => {
    localStorage.plywaveSaved = JSON.stringify(saved);
  }, [saved]);
  effect(() => {
    function key(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("search");
      }
      if (e.key === "Escape") show(false);
    }
    function nav() {
      go(route());
      close();
      show(false);
      scrollTo(0, 0);
    }
    function click(e) {
      const a = e.target.closest("a");
      if (
        !a ||
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        a.target ||
        a.getAttribute("href")?.startsWith("#") ||
        a.hasAttribute("download") ||
        a.origin !== location.origin ||
        !routes[bare(a.pathname)]
      )
        return;
      e.preventDefault();
      navigate(a.pathname+a.search+a.hash);
    }
    document.addEventListener("click", click);
    window.addEventListener("popstate", nav);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      removeEventListener("popstate", nav);
      removeEventListener("keydown", key);
    };
  }, []);
  return (
    <>
      {active&&page!=="/styles/compare"&&<style>{brandCSS(active)}</style>}
      <header className="top">
        <div className="wrap">
          <Logo />
          <nav className={menu ? "shown" : ""}>
            {Object.keys(sections).map((s) => (
              <a
                key={s}
                className={
                  index === s || (s==="AI & MCP"&&guides[page]) || (s==="Styles"&&page==="/styles/compare") ||
                  (s === "Templates" && page.startsWith("/templates/")) ||
                  item?.section === s ||
                  (s === "Docs" && page!=="/docs/ai" && page.startsWith("/docs/"))
                    ? "active"
                    : ""
                }
                href={sections[s]}
                onClick={() => show(false)}
              >
                {s}
              </a>
            ))}
          </nav>
          <div className="utilities">
            <button
              aria-label="Search library"
              className="search"
              onClick={() => open("search")}
            >
              <Search size={16} />
              <span>Search library…</span>
              <kbd>
                {/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"}
              </kbd>
            </button>
            <LanguagePicker lang={lang}/>
            <DashboardLink />
            <button
              aria-label="Toggle theme"
              onClick={() => set(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun /> : <Moon />}
            </button>
            <button
              className="burger"
              aria-label="Menu"
              onClick={() => show(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <Suggest lang={lang}/>

      {page === "/" ? (
        <Home {...{ choose, look, change }} />
      ) : comparisonMeta[page] ? (
        <Comparison key={page} path={page} demos={demos}/>
      ) : guides[page] ? (
        <Guide key={page} path={page} Clip={Clip} demos={demos}/>
      ) : page === "/playground" ? (
        <Playground {...{look,change,Clip}}/>
      ) : page === "/builder" ? (
        <Builder {...{ look, change }} />
      ) : page === "/pricing" ? (
        <Pricing />
      ) : page === "/templates" ? (
        <Templates />
      ) : product ? (
        <Product key={page} {...{ product, look, change }} />
      ) : page === "/styles/compare" ? (
        <CompareStudio {...{look,change,active,setActive}}/>
      ) : page === "/styles" ? (
        <Studio {...{ look, change }} />
      ) : ["/components", "/components/blocks", "/components/screens","/pro","/components/pro"].includes(
          page,
        ) ? (
        <Gallery
          key={page}
          section={page==="/pro"||page==="/components/pro"?"Pro":routes[page]}
          {...{ demos, look, change, saved, toggle }}
        />
      ) : item ? (
        <Detail key={page} {...{ item, saved, toggle, look, change }} />
      ) : pages[page] ? (
        <Content key={page} path={page} />
      ) : page === "/account" ? (
        <Dashboard {...{saved,active,setActive,change,look,Clip}}/>
      ) : ["/account/saved", "/pro", "/components/free", "/components/pro"].includes(
          page,
        ) ? (
        <Library
          key={page}
          page={page === "/components/pro" ? "Design briefs" : routes[page]}
          {...{ choose, saved, toggle }}
        />
      ) : routes[page] ? (
        <Hub key={page} path={page} />
      ) : (
        <main className="wrap library">
          <h1>Page not found</h1>
          <a href="/">Return home</a>
        </main>
      )}
      <footer className="wrap bottom">
        <div>
          <Logo />
          <p>React UI library</p>
          <LanguagePicker lang={lang}/>
          <a href="mailto:hello@plywave.dev">hello@plywave.dev</a>
          <Kit className="out"/>
        </div>
        {Object.entries({
          Library: [
            "/styles",
            "/styles/compare",
            "/components",
            "/components/blocks",
            "/components/screens",
            "/templates",
            "/account",
          ],
          Resources: [
            "/playground",
            "/docs/introduction",
            "/docs/installation",
            "/docs/ai",
            "/ai-ready-react-ui-library",
            "/blog",
            "/compare",
          ],
          Product: [
            "/showcase",
            "/pricing",
            "/pro",
            "/roadmap",
            "/docs/changelog",
          ],
          Company: [
            "/licensing",
            "/license",
            "/terms",
            "/privacy",
            "/refund",
            "/imprint",
          ],
        }).map(([title, links]) => (
          <div key={title}>
            <b>{title}</b>
            {links.map((p) => (
              <a key={p} href={p}>
                {routes[p]}
              </a>
            ))}
          </div>
        ))}
      </footer>
      {modal === "search" && <Lookup close={close} choose={choose} />}
    </>
  );
}
if(typeof document!=="undefined" && location.pathname==="/" && languages.includes(localStorage.plyLanguage) && localStorage.plyLanguage!=="en") location.replace(localized("/",localStorage.plyLanguage)+location.search+location.hash);
createRoot(document.getElementById("root")).render(<App />);
