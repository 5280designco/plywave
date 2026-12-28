import {Language} from "./locale-runtime";
import { useContext, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChartNoAxesCombined,
  Layers,
  PanelsTopLeft,
  Boxes,
} from "lucide-react";
import {totals} from "./inventory.js";
import { Strip } from "./studio";

const periods = [
  ["7D", "$12,840", "8.2", "348", [51, 31, 18], [20, 42, 27, 56, 51, 89, 76]],
  [
    "30D",
    "$48,290",
    "18.6",
    "1,284",
    [58, 27, 15],
    [
      16, 23, 18, 31, 40, 32, 44, 40, 49, 63, 39, 44, 37, 55, 49, 57, 74, 63,
      72, 69, 81, 78, 94,
    ],
  ],
  [
    "90D",
    "$136,450",
    "24.3",
    "3,670",
    [44, 37, 19],
    [9, 27, 14, 37, 26, 49, 44, 62, 51, 75, 66, 89, 95],
  ],
];
const tasks = [
  "Review new orders",
  "Update inventory",
  "Send weekly report",
  "Schedule product launch",
];
function Dashboard({ look }) {
  const lang=useContext(Language);
  const number=value=>new Intl.NumberFormat(lang).format(Number(value.replace(/[^0-9.]/g,'')));
  const [period, pick] = useState(1);
  const [done, update] = useState([0, 1]);
  const [, amount, growth, orders, mix, points] = periods[period];
  const dx = 360 / (points.length - 1);
  const line = points.reduce(
    (d, p, i) =>
      i
        ? d +
          " C" +
          (i - 0.5) * dx +
          " " +
          (105 - points[i - 1]) +
          " " +
          (i - 0.5) * dx +
          " " +
          (105 - p) +
          " " +
          i * dx +
          " " +
          (105 - p)
        : "M0 " + (105 - p),
    "",
  );
  return (
    <section
      className="pw-stage showroom"
      data-ply={look}
      aria-label="Interactive store dashboard with sample data"
    >
      <div className="shopTop">
        <strong>
          <ChartNoAxesCombined size={21} /> Store overview
        </strong>
        <div role="group" aria-label="Reporting period">
          {periods.map(([label], i) => (
            <button
              key={label}
              aria-pressed={period === i}
              onClick={() => pick(i)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="shopCards">
        <div className="pw-panel sales">
          <div className="shopLabel">
            Revenue{" "}
            <span>
              <ArrowUpRight size={15} />
              {number(growth)}%
            </span>
          </div>
          <strong aria-live="polite">{new Intl.NumberFormat(lang,{style:'currency',currency:'USD',maximumFractionDigits:0}).format(Number(amount.replace(/[^0-9]/g,'')))}</strong>
          <svg
            viewBox="-6 0 372 115"
            role="img"
            aria-label={
              "Revenue trend for the last " +
              periods[period][0].slice(0, -1) +
              " days"
            }
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="sales-fill" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".36" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
              </linearGradient>
            </defs>
            {[17, 54, 91].map((y) => (
              <path
                key={y}
                d={"M0 " + y + "H360"}
                stroke="currentColor"
                opacity=".22"
                strokeDasharray="3 4"
              />
            ))}
            <path d={line + " V115 H0 Z"} fill="url(#sales-fill)" />
            <path
              d={line}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle
              cx="360"
              cy={105 - points.at(-1)}
              r="5"
              fill="currentColor"
            />
          </svg>
          <small>
            <span>{periods[period][0].slice(0, -1)} days</span>Today
          </small>
        </div>
        <div className="pw-panel channels">
          <div className="shopLabel">Orders by channel</div>
          <div
            className="ring"
            style={{ "--one": mix[0] + "%", "--two": mix[0] + mix[1] + "%" }}
          >
            <strong>{number(orders)}</strong>
            <small>Orders</small>
          </div>
          {["Direct", "Social", "Search"].map((s, i) => (
            <div key={s}>
              <i />
              {s}
              <b>{mix[i]}%</b>
            </div>
          ))}
        </div>
        <div className="pw-panel checklist">
          <div className="shopLabel">
            Today's tasks <span aria-live="polite">{done.length} / 4</span>
          </div>
          {tasks.map((task, i) => (
            <button
              key={task}
              role="checkbox"
              aria-checked={done.includes(i)}
              onClick={() =>
                update(
                  done.includes(i) ? done.filter((v) => v !== i) : [...done, i],
                )
              }
            >
              <i>{done.includes(i) && <Check size={13} strokeWidth={3} />}</i>
              {task}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Showroom({ look, change }) {
  const lang=useContext(Language);
  return (
    <div className="wrap showroomHome">
      <div className="salesIntro">
        <h1>
          One library. <span>30 styles.</span>
        </h1>
        <p>
          {lang==="en"?<>Try {totals.Components} React components, {totals.Blocks} blocks and {totals.Screens} screens in a new style. Connect your AI coding agent with MCP to build with the same library.</>:"Explore React components, blocks and screens in 30 styles. Connect your AI coding agent with MCP."}
        </p>
        <div className="actions">
          <a className="btn primary" href="/components">
            Explore components <ArrowRight />
          </a>
          <a className="btn" href="/playground">AI Playground <ArrowRight /></a>
          <a className="btn" href="/docs/ai">
            Connect AI agent <ArrowRight />
          </a>
        </div>
      </div>
      <div className="shopPicker" role="group" aria-label="Dashboard style">
        <Strip look={look} change={(v) => v && change(v)} />
      </div>
      <div className="brandLink"><a href="/styles/compare">Compare styles & customize <ArrowUpRight size={14}/></a></div>
      <Dashboard look={look} />
      <div className="shopLinks">
        {[
          [
            Boxes,
            "Components",
            <>{totals.Components} controls and visualizations</>,
            "/components",
          ],
          [Layers, "Blocks", <>{totals.Blocks} block previews</>, "/components/blocks"],
          [
            PanelsTopLeft,
            "Screens",
            "16 interactive app layouts",
            "/components/screens",
          ],
        ].map(([Icon, name, text, href]) => (
          <a key={name} href={href}>
            <Icon />
            <span>
              <strong>{name}</strong>
              {text}
            </span>
            <ArrowUpRight size={18} />
          </a>
        ))}
      </div>
    </div>
  );
}
