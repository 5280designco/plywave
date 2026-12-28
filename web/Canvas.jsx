/** @jsxImportSource react */
import React, { useState } from "react";

function Records({ text }) {
  const [q, search] = useState("");
  const rows = text
    .split("\n")
    .filter(Boolean)
    .map((x) => x.split("|"));
  const results = rows
    .slice(1)
    .filter((row) => row.join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <input
        type="search"
        aria-label="Filter records"
        placeholder="Filter records…"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div className="px-scroll">
        <table>
          <thead>
            <tr>
              {rows[0]?.map((x, i) => (
                <th key={i}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {results.map((row, i) => (
              <tr key={i}>
                {row.map((x, j) => (
                  <td key={j}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!results.length && <p>No matching records</p>}
    </>
  );
}
function Plot({ text }) {
  const points = text
    .split(",")
    .map(Number)
    .filter(Number.isFinite)
    .slice(0, 80);
  const max = Math.max(...points, 1);
  return (
    <div className="px-plot">
      {points.map((v, i) => (
        <span
          key={i}
          title={String(v)}
          style={{ height: Math.max(2, (v / max) * 100) + "%" }}
        >
          <small>{v}</small>
        </span>
      ))}
    </div>
  );
}
function Part({ part, items }) {
  const { type, title, text, action, target } = part;
  const rows = text.split("\n").filter(Boolean);
  const button = action && (
    <a
      className="pw-primary"
      href={
        target ||
        "#" + (items.find((i) => i.type === "contact") || items.at(-1)).id
      }
    >
      {action} <span>→</span>
    </a>
  );
  if (type === "header" || type === "sidebar")
    return (
      <div className="px-head">
        <b>
          <i />
          {title}
        </b>
        <div>
          {items
            .filter(
              (s) =>
                s.id !== part.id &&
                ![
                  "header",
                  "sidebar",
                  "footer",
                  "hero",
                  "logos",
                  "quote",
                ].includes(s.type),
            )
            .slice(0, type === "sidebar" ? 8 : 3)
            .map((s) => (
              <a key={s.id} href={"#" + s.id}>
                {s.label || s.title}
              </a>
            ))}
        </div>
        {button}
      </div>
    );
  if (type === "footer")
    return (
      <div className="px-head">
        <b>{title}</b>
        <small>{text}</small>
        <a href={"#" + items[0].id}>Back to top ↑</a>
      </div>
    );
  if (type === "logos")
    return (
      <div className="px-logos">
        {rows.map((s, i) => (
          <b key={i}>{s}</b>
        ))}
      </div>
    );
  if (type === "hero" || type === "cta")
    return (
      <div className="px-center">
        <h2 className="pw-title">{title}</h2>
        <p>{text}</p>
        {button}
      </div>
    );
  if (type === "quote")
    return (
      <div className="pw-panel px-center">
        <h2>“{title}”</h2>
        <p>{text}</p>
      </div>
    );
  if (type === "contact")
    return (
      <div className="pw-panel">
        <h2>{title}</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            window.location.href =
              "mailto:" +
              encodeURIComponent(target) +
              "?subject=Website%20inquiry&body=" +
              encodeURIComponent(f.get("email") + "\n" + f.get("message"));
          }}
        >
          <input
            name="email"
            placeholder="Your email"
            type="email"
            required
            aria-label="Your email"
          />
          <textarea
            name="message"
            placeholder={text}
            required
            aria-label="Your message"
          />
          <button className="pw-primary" disabled={!target}>
            {action || "Open email app"}
          </button>
          {!target && (
            <small>Add a recipient in the editor to enable email.</small>
          )}
        </form>
      </div>
    );
  if (type === "faq")
    return (
      <div className="pw-panel">
        <h2>{title}</h2>
        {rows.map((r, i) => {
          const [q, a] = r.split("|");
          return (
            <details key={i}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          );
        })}
      </div>
    );
  if (["metrics", "features", "pricing"].includes(type))
    return (
      <>
        {title && <h2>{title}</h2>}
        <div className="px-grid">
          {rows.map((row, i) => {
            const [a, b, c] = row.split("|");
            return (
              <div key={i} className="pw-panel">
                {type === "features" && (
                  <em>{String(i + 1).padStart(2, "0")}</em>
                )}
                <strong>{a}</strong>
                <p>{b}</p>
                {c && <small>{c}</small>}
                {type === "pricing" && button}
              </div>
            );
          })}
        </div>
      </>
    );
  if (type === "table")
    return (
      <div className="pw-panel">
        <h2>{title}</h2>
        <Records text={text} />
      </div>
    );
  if (type === "chart")
    return (
      <div className="pw-panel">
        <h2>{title}</h2>
        <Plot text={text} />
      </div>
    );
  if (type === "dialog")
    return (
      <div className="pw-panel">
        <button
          className="pw-primary"
          onClick={(e) => e.currentTarget.nextElementSibling.showModal()}
        >
          {action}
        </button>
        <dialog>
          <h2>{title}</h2>
          <p>{text}</p>
          <form method="dialog">
            <button className="pw-primary">Close</button>
          </form>
        </dialog>
      </div>
    );
  return (
    <div className="pw-panel">
      <h2>{title}</h2>
      {rows.map((r, i) => (
        <label key={i}>
          <input
            type="checkbox"
            role={type === "settings" ? "switch" : undefined}
          />
          {r}
        </label>
      ))}
    </div>
  );
}

export function Canvas({ project, wrap }) {
  const items = project.items;
  return (
    <div
      className="px-page pw-stage"
      data-ply={project.look}
      onClick={(e) => {
        const link = e.target.closest("a");
        const href = link?.getAttribute("href");
        if (href?.startsWith("#") && !e.ctrlKey && !e.metaKey) {
          const dest = Array.from(
            e.currentTarget.querySelectorAll(".px-unit"),
          ).find((n) => n.id === href.slice(1));
          if (dest) {
            e.preventDefault();
            dest.scrollIntoView({ block: "start" });
          }
        }
      }}
    >
      <div
        className={
          items.some((s) => s.type === "sidebar") ? "px-board" : "px-stack"
        }
      >
        {items.map((part) => {
          const content = (
            <div
              key={part.id}
              id={part.id}
              className={"px-unit px-" + part.type}
              style={{ paddingBlock: part.space }}
            >
              <Part part={part} items={items} />
            </div>
          );
          return wrap ? wrap(part, content) : content;
        })}
      </div>
    </div>
  );
}
