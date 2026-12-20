"use client";
import { useState } from "react";
import "./workspace.css";

const datasets: Record<string, string[][]> = {
  "team-directory": [
    ["Maya Chen", "Design", "Seattle"],
    ["Leo Rivera", "Engineering", "Denver"],
    ["Jo Harper", "Marketing", "London"],
    ["Owen Reed", "Design", "Denver"],
  ],
  "crm-contacts": [
    ["Northwind", "Proposal", "$14,800"],
    ["Forma", "Won", "$6,200"],
    ["Fjord Labs", "Discovery", "$21,000"],
    ["Hatch", "Proposal", "$9,450"],
    ["Kite", "Won", "$8,910"],
  ],
  "inbox-triage": [
    [
      "Trial feedback",
      "Unread",
      "The export was easy. Can we also save a preset?",
    ],
    ["Pricing question", "Unread", "Can we add seats next month?"],
    ["Welcome", "Read", "Your workspace is ready."],
  ],
  "support-conversation": [
    ["Sam · Export", "Open", "How do I download the report?"],
    ["Tess · Billing", "Open", "Where can I change the billing address?"],
    ["Jo · Setup", "Closed", "Thanks for the quick reply!"],
  ],
  "docs-site": [
    [
      "Quickstart",
      "Core",
      "Add the foundation stylesheet to your root layout. Import a component from your local installation.",
    ],
    [
      "Color",
      "Design",
      "Set data-accent on the root element to share the same accent across controls.",
    ],
    [
      "Typography",
      "Design",
      "Choose a readable body face and test the smallest labels at 200% zoom.",
    ],
  ],
  "help-center": [
    [
      "Change your theme",
      "Appearance",
      "Open the theme menu and select Light or Dark.",
    ],
    [
      "Download source",
      "Library",
      "Open a component and choose Source to copy one file at a time.",
    ],
    [
      "Save a favorite",
      "Library",
      "Click the bookmark beside a component. Your choices stay in this browser.",
    ],
  ],
  "market-terminal": [
    ["WAV", "Energy", "41.05"],
    ["PLY", "Technology", "87.21"],
    ["MTR", "Energy", "64.48"],
    ["STN", "Materials", "119.15"],
  ],
  "product-listing": [
    ["Studio lamp", "Lighting", "$149"],
    ["Grid shelf", "Storage", "$245"],
    ["Orbit light", "Lighting", "$128"],
    ["Desk tray", "Storage", "$64"],
  ],
  "product-detail": [
    ["Studio lamp", "Clay", "$149"],
    ["Studio lamp", "Linen", "$139"],
    ["Studio lamp", "Slate", "$159"],
  ],
  sidebar: [
    ["Overview", "Workspace", "12 active projects"],
    ["Work queue", "Workspace", "4 items need review"],
    ["Archive", "History", "16 completed projects"],
  ],
};
const seed = [
  "Interview customers",
  "Prototype checkout",
  "Review accessibility",
  "Publish release notes",
  "Finalize tokens",
];
const stages = ["Queue", "In progress", "Done"];
export default function Workspace({
  view = "crm-contacts",
  title = "Contacts",
}: {
  view?: string;
  title?: string;
}) {
  const [input, set] = useState(""),
    [filter, select] = useState("All"),
    [focus, pick] = useState(0),
    [tasks, move] = useState([0, 1, 1, 2, 0]),
    [qty, count] = useState(1),
    [rate, price] = useState(150),
    [added, add] = useState(false),
    [notes, note] = useState<Record<number, string>>({});
  const rows = datasets[view] || [],
    key = rows[focus] || [],
    visible = rows.filter(
      (r) =>
        r.join(" ").toLowerCase().includes(input.toLowerCase()) &&
        (filter === "All" || r[1] === filter),
    );
  const calendar = view.includes("calendar"),
    board = ["project-board", "kanban-board", "gantt-timeline"].includes(view);
  const metrics = view === "metrics-dashboard",
    invoice = view === "invoice-studio",
    shop = view.startsWith("product-");
  return (
    <div className="pw">
      <div className="pw-top">
        <strong>{title}</strong>
        <small>Sample workspace</small>
      </div>
      {board ? (
        <>
          <p>
            {tasks.filter((s) => s === 2).length} of {tasks.length} tasks
            complete
          </p>
          <div className={view === "gantt-timeline" ? "pw-time" : "pw-cols"}>
            {stages.map((s, i) => (
              <div key={s}>
                <b>{s}</b>
                {seed.map((t, j) =>
                  tasks[j] === i ? (
                    <button
                      key={t}
                      onClick={() =>
                        move(tasks.map((k, m) => (m === j ? (k + 1) % 3 : k)))
                      }
                    >
                      {t} <small>Move to {stages[(i + 1) % 3]} →</small>
                    </button>
                  ) : null,
                )}
              </div>
            ))}
          </div>
        </>
      ) : calendar ? (
        <>
          <p>June 2026</p>
          <div className="pw-days">
            {"MTWTFSS".split("").map((s, i) => (
              <small key={i}>{s}</small>
            ))}
            {Array.from(
              { length: view === "week-calendar" ? 7 : 30 },
              (_, i) => (
                <button
                  key={i}
                  aria-pressed={focus === i}
                  onClick={() => pick(i)}
                >
                  {i + 1}
                  {notes[i] ? " •" : ""}
                </button>
              ),
            )}
          </div>
          <label>
            Agenda for June {focus + 1}
            <input
              placeholder="Add an event"
              value={notes[focus] || ""}
              onChange={(e) => note({ ...notes, [focus]: e.target.value })}
            />
          </label>
        </>
      ) : invoice ? (
        <>
          <p>Invoice #1042 · Northwind</p>
          <label>
            Design hours
            <input
              type="number"
              min="0"
              value={qty}
              onChange={(e) => count(Math.max(0, +e.target.value))}
            />
          </label>
          <label>
            Hourly rate in USD
            <input
              type="number"
              min="0"
              value={rate}
              onChange={(e) => price(Math.max(0, +e.target.value))}
            />
          </label>
          <h2>Total due · ${(qty * rate).toFixed(2)}</h2>
        </>
      ) : metrics ? (
        <>
          <div className="pw-top">
            <b>Active users · {focus ? "8,546" : "2,408"}</b>
            <button onClick={() => pick(1 - focus)}>
              {focus ? "Last 30 days" : "Last 7 days"} ↔
            </button>
          </div>
          <div className="pw-bars">
            {Array.from({ length: focus ? 30 : 7 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    25 +
                    Math.sin(i * 5) * 14 +
                    (52 * i) / (focus ? 30 : 7) +
                    "%",
                }}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="pw-top">
            <input
              aria-label="Search records"
              placeholder="Search…"
              value={input}
              onChange={(e) => set(e.target.value)}
            />
            <select
              aria-label="Filter records"
              value={filter}
              onChange={(e) => select(e.target.value)}
            >
              {["All", ...new Set(rows.map((r) => r[1]!))].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </div>
          <div className="pw-layout">
            <div>
              {visible.map((r) => (
                <button
                  key={r.join()}
                  aria-pressed={r === key}
                  onClick={() => {
                    pick(rows.indexOf(r));
                    add(false);
                  }}
                >
                  {r[0]} <small>{r[1]}</small>
                </button>
              ))}
              {!visible.length && <p>No results</p>}
            </div>
            {visible.includes(key) && (
              <section>
                <small>{key[1]}</small>
                <h3>{key[0]}</h3>
                <p>{key[2]}</p>
                {shop ? (
                  <button onClick={() => add(!added)}>
                    {added ? "Remove from bag" : "Add to bag"}
                  </button>
                ) : (
                  <label>
                    Personal notes
                    <input
                      value={notes[focus] || ""}
                      onChange={(e) =>
                        note({ ...notes, [focus]: e.target.value })
                      }
                    />
                  </label>
                )}
              </section>
            )}
          </div>
        </>
      )}
    </div>
  );
}
