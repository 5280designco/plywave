import {activeBrand,brandCSS} from "./brand";
import {BuilderAI} from "./builder-ai";
import {Sparkles} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import {
  PanelTop,
  Type,
  Shapes,
  Columns3,
  ChartColumn,
  MessageSquareQuote,
  Mail,
  CircleHelp,
  PanelBottom,
  MousePointer,
  PanelLeft,
  Table2,
  ListChecks,
  Settings,
  AppWindow,
  ChartSpline,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  GripVertical,
  Plus,
  Undo2,
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  Code2,
  X,
  Download,
  ArrowLeft,
  Search,
  Layers,
} from "lucide-react";
import { Canvas } from "./Canvas";
import base from "./canvas.css?raw";
import {request,useAccess,Unlock} from "./access.jsx";
import { looks } from "./studio";
import { writeClipboard } from "../lib/use-copy-feedback";
const types = {
  header: ["Navigation", PanelTop, "Orbit", "", "Get started"],
  hero: [
    "Hero",
    Type,
    "A better space\nfor your team.",
    "Bring projects, conversations and decisions together in a workspace built for focus.",
    "Start a project",
  ],
  logos: [
    "Logo row",
    Shapes,
    "",
    "Forma\nFieldwork\nNorthstar\nCapsule\nAtelier",
  ],
  features: [
    "Features",
    Columns3,
    "Work in sync",
    "Plan together|Organize your next sprint on one shared board.\nStay focused|Keep decisions alongside the work they affect.\nSee progress|Track deadlines and celebrate milestones.",
  ],
  metrics: [
    "Metrics",
    ChartSpline,
    "",
    "$48,290|Revenue|+18.6% this month\n1,284|Orders|+12.4% this month\n3.8%|Conversion|+0.4 points",
  ],
  pricing: [
    "Pricing",
    Columns3,
    "Choose your plan",
    "$0|Starter|For personal projects\n$29|Studio|For small teams\n$89|Agency|For client work",
    "Contact us",
  ],
  quote: [
    "Testimonial",
    MessageSquareQuote,
    "Our entire team finally has one place to plan the week.",
    "Jamie · Studio lead",
  ],
  faq: [
    "FAQ",
    CircleHelp,
    "Common questions",
    "Can I invite my team?|Yes. Add teammates from your workspace settings.\nCan I change plans?|You can change your plan at any time.",
  ],
  cta: [
    "Call to action",
    MousePointer,
    "Make space for your best work.",
    "Talk to us about your next project.",
    "Get in touch",
  ],
  contact: [
    "Contact form",
    Mail,
    "Let's talk",
    "Tell us about your project",
    "Open email app",
  ],
  footer: ["Footer", PanelBottom, "Orbit", "© 2026 Orbit Studio"],
  sidebar: ["Sidebar", PanelLeft, "Orbit", "", ""],
  chart: [
    "Bar chart",
    ChartColumn,
    "Monthly orders",
    "24,35,28,40,59,47,66,54,78,82,63,98",
  ],
  table: [
    "Data table",
    Table2,
    "Recent orders",
    "Customer|Status|Amount\nForma|Paid|$840\nStudio North|Pending|$320\nAtelier|Paid|$1,060\nFieldwork|Refunded|$150",
  ],
  tasks: [
    "Task list",
    ListChecks,
    "Today's tasks",
    "Confirm shipments\nCheck inventory\nSend the sales report",
  ],
  settings: [
    "Settings",
    Settings,
    "Notifications",
    "Weekly email digest\nNew order alerts\nInventory updates",
  ],
  dialog: [
    "Dialog",
    AppWindow,
    "Order details",
    "Your most recent order is ready to ship.",
    "View order",
  ],
};
const keys = Object.keys(types);
const starters = {
  Website: "header hero logos features pricing faq contact footer",
  Dashboard: "sidebar metrics chart table tasks settings dialog",
  Blank: "",
};
export const make = (type, id) => {
  const [label, , title, text = "", action = ""] = types[type];
  return {
    id,
    type,
    label,
    title,
    text,
    action,
    target: "",
    space: type === "hero" ? 50 : 14,
  };
};
function starter(name, look) {
  return {
    name: name === "Blank" ? "Untitled" : name,
    look,
    items: starters[name]
      .split(" ")
      .filter(Boolean)
      .map((t, i) => make(t, "section-" + (i + 1))),
  };
}
const STORAGE = "plywave.builder.v1";
const validTarget = (type, s) =>
  !s ||
  (type === "contact"
    ? /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(s)
    : /^(https?:\/\/[^\s]+|#[\w-]+|\/(?![\/\\])\S*|mailto:[^\s]+)$/i.test(s));
function validate(p) {
  if (
    !p ||
    typeof p.name !== "string" ||
    !looks.some(([k]) => k === p.look) ||
    !Array.isArray(p.items) ||
    p.items.length > 120
  )
    throw Error();
  const seen = new Set();
  return {
    name: p.name,
    look: p.look,
    items: p.items.map((s) => {
      if (
        !keys.includes(s.type) ||
        !/^section-\d+$/.test(s.id) ||
        seen.has(s.id) ||
        typeof s.space !== "number" ||
        s.space < 0 ||
        s.space > 100 ||
        !["id", "label", "title", "text", "action", "target"].every(
          (k) => typeof s[k] === "string",
        ) ||
        !validTarget(s.type, s.target)
      )
        throw Error();
      seen.add(s.id);
      return s;
    }),
  };
}
function initial(look, sandbox) {
  if(sandbox){
    try{return validate(JSON.parse(sessionStorage.getItem("plywave.preview."+sandbox)))}
    catch{return starter("Blank",look||"liquid")}
  }
  try {
    const draft = validate(JSON.parse(localStorage[STORAGE]));
    return { ...draft, look: look || draft.look };
  } catch {
    return starter("Website", look || "liquid");
  }
}
import {remember} from "./traffic.mjs";
import {SaveProject} from "./projects.jsx";
function saveFile(name, content) {
  remember(name);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export async function pageCode(project) {
  const {source,styles}=await request("builder");
  const brand=activeBrand();
  return (
    '"use client";\n' +
    source +
    "\nconst project = " +
    JSON.stringify(project, null, 2).replace(/</g, "\\u003c") +
    ";\nconst css = " +
    JSON.stringify(styles + "\n" + base + (brand?.look===project.look?brandCSS(brand):"")) +
    ";\nexport default function PlywavePage(){return <><style>{css}</style><Canvas project={project}/></>}\n"
  );
}
function Sheet({ close, children, title }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog className={title==="AI builder"?"buildSheet assistSheet":"buildSheet"} aria-label={title} ref={ref} onCancel={close}>
      <div className="between">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
const hints = {
  chart: "Values separated by commas",
  features: "One card per line · title | description",
  metrics: "One per line · value | label | change",
  pricing: "One per line · price | plan | details",
  faq: "One per line · question | answer",
  table: "First line is the header. Separate columns with |",
  logos: "One name per line",
  tasks: "One task per line",
  settings: "One option per line",
  contact: "Message placeholder",
};
const iconBtn = (Icon, label, fn, disabled = false, active) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    disabled={disabled}
    aria-pressed={active}
    onClick={fn}
  >
    <Icon size={16} />
  </button>
);
export function Builder({ look, change }) {
  const {plan}=useAccess();
  const sandbox=new URLSearchParams(location.search).get("playground");
  const [p, set] = useState(() => initial(look,sandbox)),
    [selected, select] = useState(
      () => p.items.find((s) => s.type === "hero")?.id || p.items[0]?.id,
    );
  const [past, back] = useState([]),
    [future, forward] = useState([]),
    [device, screen] = useState(0),
    [modal, open] = useState(""),
    [preview, view] = useState(false),
    [q, search] = useState(""),
    [panel, tab] = useState("add"),
    [hint, notice] = useState(""),
    [over, mark] = useState(null),
    [saved, status] = useState(true);
  const stage = useRef(),
    drag = useRef(),
    file = useRef(),
    seq = useRef(Date.now()),
    last = useRef({}),
    target = useRef(null);
  const items = p.items,
    index = items.findIndex((s) => s.id === selected),
    s = items[index];
  const bad = items.find((i) => !validTarget(i.type, i.target));
  useEffect(() => {
    try {
      if(sandbox)sessionStorage.setItem("plywave.preview."+sandbox,JSON.stringify(p));
      else localStorage.setItem(STORAGE, JSON.stringify(p));
      status(true);
    } catch {
      status(false);
    }
  }, [p]);
  useEffect(() => {
    if (hint) {
      const t = setTimeout(() => notice(""), 3000);
      return () => clearTimeout(t);
    }
  }, [hint]);
  useEffect(() => {
    if (target.current) {
      stage.current
        ?.querySelector('[data-section="' + target.current + '"]')
        ?.scrollIntoView({ block: "nearest" });
      target.current = null;
    }
  }, [items, selected]);
  function apply(next, field) {
    if (next.items.length > 120) {
      notice("Limit reached · 120 sections");
      return;
    }
    const now = Date.now();
    if (!field || last.current.key !== field || now - last.current.at > 700)
      back([...past.slice(-49), p]);
    last.current = { key: field, at: now };
    forward([]);
    set(next);
    if (next.look !== p.look) change(next.look);
  }
  function restore(undo) {
    const next = undo ? past.at(-1) : future[0];
    if (!next) return;
    back(undo ? past.slice(0, -1) : [...past, p]);
    forward(undo ? [p, ...future] : future.slice(1));
    set(next);
    last.current = {};
    if (p.look !== next.look) change(next.look);
    if (!next.items.some((i) => i.id === selected)) select(next.items[0]?.id);
  }
  function update(key, value) {
    apply(
      { ...p, items: items.map((i) => (i === s ? { ...i, [key]: value } : i)) },
      s.id + key,
    );
  }
  function choose(id, scroll = true) {
    select(id);
    if (scroll && selected !== id) target.current = id;
    else if (scroll)
      stage.current
        ?.querySelector('[data-section="' + id + '"]')
        ?.scrollIntoView({ block: "nearest" });
    tab("edit");
  }
  function insert(type, pos = items.length, copy) {
    let id;
    do {
      id = "section-" + ++seq.current;
    } while (items.some((i) => i.id === id));
    if (type === "sidebar" && items.some((i) => i.type === "sidebar")) {
      notice("Only one sidebar fits on a page");
      return;
    }
    const parts = [...items];
    parts.splice(pos, 0, copy ? { ...copy, id } : make(type, id));
    apply({ ...p, items: parts });
    choose(id);
  }
  function move(from, to) {
    const parts = [...items];
    if (from < 0 || to < 0 || to >= items.length || from === to) return;
    parts.splice(to, 0, ...parts.splice(from, 1));
    apply({ ...p, items: parts });
    choose(items[from].id);
  }
  function remove() {
    apply({ ...p, items: items.filter((i) => i !== s) });
    select((items[index + 1] || items[index - 1])?.id);
  }
  function dragging(value) {
    return {
      draggable: true,
      onDragStart: (e) => {
        drag.current = value;
        e.dataTransfer.setData("text/plain", String(value));
        e.dataTransfer.effectAllowed =
          typeof value === "number" ? "move" : "copy";
      },
      onDragEnd: () => {
        mark(null);
        drag.current = null;
      },
    };
  }
  function dropAt(pos) {
    return {
      onDragOver: (e) => {
        if (drag.current == null) return;
        e.preventDefault();
        e.stopPropagation();
        let n = pos;
        if (n < items.length) {
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientY > r.top + r.height / 2) n++;
        }
        mark(n);
      },
      onDrop: (e) => {
        if (drag.current == null) return;
        e.preventDefault();
        e.stopPropagation();
        const v = drag.current,
          n = over ?? pos;
        if (typeof v === "number") move(v, n > v ? n - 1 : n);
        else insert(v, n);
        drag.current = null;
        mark(null);
      },
    };
  }
  function wrap(part, child) {
    const n = items.indexOf(part);
    return (
      <div
        key={part.id}
        data-section={part.id}
        className={
          "editUnit " +
          (part.type === "sidebar" ? "px-side-editor " : "") +
          (selected === part.id ? "picked " : "") +
          (n === over ? "dropHere" : "")
        }
        {...dropAt(n)}
        onClick={() => choose(part.id, false)}
      >
        <div inert={true}>{child}</div>
        <button
          className="unitTag"
          {...dragging(n)}
          aria-label={"Edit " + part.label}
        >
          <GripVertical size={14} />
          {part.label}
        </button>
      </div>
    );
  }
  function start(next) {
    apply(next);
    select(next.items[0]?.id);
    open("");
    tab("add");
    stage.current?.scrollTo(0, 0);
  }
  const filter = keys.filter((k) =>
    types[k][0].toLowerCase().includes(q.toLowerCase()),
  );
  const prop = (name, label, multi = false) => (
    <label>
      {label}
      {multi ? (
        <textarea
          rows={5}
          value={s[name]}
          onChange={(e) => update(name, e.target.value)}
        />
      ) : (
        <input value={s[name]} onChange={(e) => update(name, e.target.value)} />
      )}
    </label>
  );
  const filename = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "page";
  return (
    <main className={"builder " + (preview ? "testing" : "")} data-pane={panel}>
      <style>{base}</style>
      {sandbox&&<div className="pgNotice"><a href="/playground">← Playground</a> · Editing a copy in this tab. Save to keep a new version.</div>}
      <div className="buildBar">
        <div>
          <h1>Page builder</h1>
          <SaveProject project={p} compact/>
          <small>{saved ? "Saved locally" : "Unsaved"}</small>
        </div>
        <div>
          {iconBtn(Undo2, "Undo", () => restore(true), !past.length)}
          {iconBtn(Redo2, "Redo", () => restore(false), !future.length)}
        </div>
        <div className="sizes">
          {[Monitor, Tablet, Smartphone].map((I, i) => (
            <span key={i}>
              {iconBtn(
                I,
                ["Desktop", "Tablet", "Phone"][i],
                () => screen(i),
                false,
                device === i,
              )}
            </span>
          ))}
        </div>
        <select
          aria-label="Page style"
          value={p.look}
          onChange={(e) => apply({ ...p, look: e.target.value })}
        >
          {looks.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <div>
          <button
            className="buildAction"
            onClick={() => {
              view(!preview);
              stage.current?.scrollTo(0, 0);
            }}
          >
            {preview ? <ArrowLeft /> : <Eye />}
            {preview ? "Edit" : "Preview"}
          </button>
          <button
            className="buildAction accentBuild"
            disabled={!items.length}
            onClick={() => {
              if (bad) {
                choose(bad.id);
                view(false);
                notice("Fix the highlighted link before export");
              } else open("export");
            }}
          >
            <Code2 />
            Export
          </button>
        </div>
      </div>
      {!preview && (
        <div className="smallPanes">
          {["add", "edit", "page"].map((v, i) => (
            <button key={v} aria-pressed={panel === v} onClick={() => tab(v)}>
              {["Sections", "Properties", "Canvas"][i]}
            </button>
          ))}
        </div>
      )}
      <div className="buildBody">
        {!preview && (
          <aside className="palette">
            <button className="buildAction assistOpen" onClick={()=>open("assist")}><Sparkles/> AI builder</button>
            <button className="buildAction" onClick={() => open("new")}>
              <Plus /> New page
            </button>
            <div className="buildSearch">
              <Search size={16} />
              <input
                type="search"
                aria-label="Search sections"
                placeholder="Find a section"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
            </div>
            <small>Drag onto the page or click to add.</small>
            {!filter.length && <p>No matching sections</p>}
            {filter.map((k) => {
              const [label, I] = types[k];
              return (
                <div key={k}>
                  {(k === "header" || k === "sidebar") && !q && (
                    <h3>{k === "header" ? "Website" : "Application"}</h3>
                  )}
                  <button
                    className="addPart"
                    {...dragging(k)}
                    onClick={() => insert(k)}
                  >
                    <I size={17} />
                    {label}
                    <Plus size={14} />
                  </button>
                </div>
              );
            })}
          </aside>
        )}
        <div className="workArea" ref={stage}>
          <div
            className="pageFrame"
            style={{ maxWidth: [1400, 768, 390][device] }}
            {...(!preview ? dropAt(items.length) : {})}
          >
            <Canvas project={p} wrap={preview ? null : wrap} />
            {!preview && (
              <button
                className={
                  "dropEnd " + (over === items.length ? "dropHere" : "")
                }
                onClick={() => {
                  tab("add");
                  open("add");
                }}
              >
                <Plus size={18} />
                {items.length ? "Add section" : "Add your first section"}
              </button>
            )}
          </div>
        </div>
        {!preview && (
          <aside className="inspector">
            <label>
              Page name
              <input
                value={p.name}
                onChange={(e) =>
                  apply({ ...p, name: e.target.value }, "pageName")
                }
              />
            </label>
            <h3>
              <Layers size={14} /> Layers · {items.length}
            </h3>
            <div className="layerList">
              {items.map((part, i) => (
                <button
                  key={part.id}
                  {...dragging(i)}
                  {...dropAt(i)}
                  className={over === i ? "dropHere" : ""}
                  aria-pressed={part === s}
                  onClick={() => choose(part.id)}
                >
                  <GripVertical size={14} />
                  {part.label || types[part.type][0]}
                </button>
              ))}
            </div>
            {s && (
              <>
                <div className="propTools">
                  {iconBtn(Sparkles,"Edit with AI",()=>open("assist"))}
                  {iconBtn(
                    ArrowUp,
                    "Move up",
                    () => move(index, index - 1),
                    !index,
                  )}
                  {iconBtn(
                    ArrowDown,
                    "Move down",
                    () => move(index, index + 1),
                    index === items.length - 1,
                  )}
                  {iconBtn(Copy, "Duplicate", () =>
                    insert(s.type, index + 1, s),
                  )}
                  {iconBtn(Trash2, "Remove section", remove)}
                </div>
                {prop("label", "Section label")}
                {s.type !== "logos" &&
                  prop("title", "Heading", s.type === "hero")}
                {!["header", "sidebar"].includes(s.type) &&
                  prop("text", hints[s.type] || "Content", true)}
                {[
                  "header",
                  "hero",
                  "cta",
                  "pricing",
                  "contact",
                  "dialog",
                ].includes(s.type) && prop("action", "Button text")}
                {["header", "hero", "cta", "pricing", "contact"].includes(
                  s.type,
                ) && (
                  <>
                    {prop(
                      "target",
                      s.type === "contact" ? "Recipient email" : "Button link",
                    )}
                    <small>
                      {bad === s
                        ? "Enter a valid destination."
                        : s.type === "contact"
                          ? "Opens the visitor’s email app."
                          : "Use https:// or #section-id. Blank links to the contact section or last section."}
                    </small>
                  </>
                )}
                <label>
                  Vertical spacing · {s.space}px
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={s.space}
                    onChange={(e) => update("space", +e.target.value)}
                  />
                </label>
                <small>Section ID · #{s.id}</small>
              </>
            )}
          </aside>
        )}
      </div>
      {modal==="assist"&&(
        <Sheet title="AI builder" close={()=>open("")}>
          <BuilderAI source={p} selected={s} make={make} hints={hints} commit={({project,focus})=>{
            apply(project);
            select(focus);
            target.current=focus;
            tab("page");
            open("");
            notice("Changes applied · Use Undo to revert");
          }}/>
        </Sheet>
      )}
      {modal === "new" && (
        <Sheet title="New page" close={() => open("")}>
          <p>
            Replace this canvas with a starter or a saved project. You can undo
            the change.
          </p>
          {Object.keys(starters).map((k) => (
            <button
              className="newChoice"
              key={k}
              onClick={() => start(starter(k, p.look))}
            >
              {k}
              <span>
                {starters[k]
                  ? starters[k].split(" ").length + " sections"
                  : "Empty canvas"}
              </span>
            </button>
          ))}
          <input
            hidden
            type="file"
            accept=".json"
            ref={file}
            onChange={async (e) => {
              try {
                start(validate(JSON.parse(await e.target.files[0].text())));
              } catch {
                notice("Choose a valid Plywave project JSON");
              }
            }}
          />
          <button className="newChoice" onClick={() => file.current.click()}>
            Open project file <span>JSON</span>
          </button>
          <small>{hint}</small>
        </Sheet>
      )}
      {modal === "add" && (
        <Sheet title="Add section" close={() => open("")}>
          {keys.map((k) => (
            <button
              key={k}
              className="newChoice"
              onClick={() => {
                insert(k);
                open("");
              }}
            >
              {types[k][0]}
              <Plus size={14} />
            </button>
          ))}
        </Sheet>
      )}
      {modal === "export" && (
        <Sheet title="Export page" close={() => open("")}>
          {!plan?<><p>Export React code and editable projects with any paid plan.</p><Unlock/></>:<>
          <p>
            Drop the JSX file into a React project. It includes the page layout,
            interactions and styles. Replace sample data before launch.
          </p>
          <button
            className="newChoice"
            onClick={async () => {try{saveFile(filename + ".jsx", await pageCode(p))}catch{notice("Check your access on Pricing.")}}}
          >
            Download React page <Download size={16} />
          </button>
          <button
            className="newChoice"
            onClick={async () => {
              try {
                await writeClipboard(await pageCode(p));
                notice("React code copied");
              } catch {
                notice("Use Download React page");
              }
            }}
          >
            Copy React code <Copy size={16} />
          </button>
          <button
            className="newChoice"
            onClick={() =>
              saveFile(filename + ".json", JSON.stringify(p, null, 2))
            }
          >
            Save editable project <span>JSON</span>
          </button>
          <small>{hint || "Reopen a saved project from New page."}</small></>}
        </Sheet>
      )}
      {hint && !modal && (
        <div role="status" className="buildToast">
          {hint}
        </div>
      )}
    </main>
  );
}
