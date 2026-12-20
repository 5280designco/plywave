"use client";
import { useState, useId } from "react";
import s from "./kpi-drilldown.module.css";

export interface PlywavePeriod {
  label: string;
  revenue: number;
  orders: number;
  visitors: number;
}
export interface KpiDrilldownProps {
  periods?: PlywavePeriod[];
}
const sample: PlywavePeriod[] = [
  ["Jan", 16240, 194, 7102],
  ["Feb", 18140, 206, 7410],
  ["Mar", 17210, 202, 8230],
  ["Apr", 21490, 229, 9410],
  ["May", 23700, 242, 8930],
  ["Jun", 22320, 214, 9310],
  ["Jul", 21270, 224, 9370],
  ["Aug", 22300, 242, 9860],
  ["Sep", 21110, 239, 10230],
  ["Oct", 26980, 288, 10180],
  ["Nov", 28350, 314, 10840],
  ["Dec", 31820, 341, 11840],
].map(([label, revenue, orders, visitors]) => ({
  label: String(label),
  revenue: Number(revenue),
  orders: Number(orders),
  visitors: Number(visitors),
}));
const metrics = ["revenue", "orders", "visitors"] as const;
const sum = (nums: number[]) => nums.reduce((a, b) => a + b, 0);
function change(a: number, b: number) {
  if (!b) return a ? "New" : "0%";
  const pct = (100 * (a - b)) / b;
  return (pct > 0 ? "+" : "") + pct.toFixed(1) + "%";
}
function graph(nums: number[], max: number) {
  return nums
    .map(
      (n, i) =>
        4 +
        (i * 512) / Math.max(1, nums.length - 1) +
        "," +
        (157 - (146 * n) / max),
    )
    .join(" ");
}
/** Supply nonnegative monthly totals, oldest first, with at least six months. */
export function KpiDrilldown({ periods = sample }: KpiDrilldownProps) {
  const [metric, select] = useState<(typeof metrics)[number] | null>("revenue");
  const [length, range] = useState(6);
  const id = useId();
  if (periods.length < 6)
    return <p>Provide at least six months of data to compare periods.</p>;
  const n = periods.length < 12 ? 3 : length;
  const now = periods.slice(-n),
    prior = periods.slice(-2 * n, -n);
  const values = (rows: PlywavePeriod[], k: (typeof metrics)[number]) =>
    rows.map((r) => r[k]);
  const format = (k: (typeof metrics)[number], v: number) =>
    (k === "revenue" ? "$" : "") + v.toLocaleString("en-US");
  const a = metric ? values(now, metric) : [],
    b = metric ? values(prior, metric) : [],
    max = Math.max(1, ...a, ...b);
  const span = (r: PlywavePeriod[]) =>
    r[0]?.label + " – " + r[r.length - 1]?.label;
  return (
    <section data-ply-panel="" className={s.root} aria-label="KPI drilldown">
      <div className={s.head}>
        <strong>Performance</strong>
        <select
          aria-label="Comparison period"
          value={n}
          onChange={(e) => range(+e.target.value)}
        >
          <option value={3}>Last 3 months</option>
          {periods.length >= 12 && <option value={6}>Last 6 months</option>}
        </select>
      </div>
      <div className={s.cards}>
        {metrics.map((k) => {
          const total = sum(values(now, k)),
            prev = sum(values(prior, k));
          return (
            <button
              key={k}
              aria-expanded={metric === k}
              aria-controls={id}
              onClick={() => select(metric === k ? null : k)}
            >
              <span>
                {k}
                <i>{metric === k ? "−" : "+"}</i>
              </span>
              <b>{format(k, total)}</b>
              <small className={total >= prev ? s.up : s.down}>
                {change(total, prev)}
              </small>
            </button>
          );
        })}
      </div>
      <div id={id} hidden={!metric}>
        {metric && (
          <div className={s.detail} key={metric + n}>
            <div className={s.head}>
              <strong>{metric}</strong>
              <span className={s.legend}>
                {span(now)} <em>{span(prior)}</em>
              </span>
            </div>
            <svg
              role="img"
              aria-label={
                metric +
                " by month, compared with the previous period. Exact values follow."
              }
              viewBox="0 0 520 165"
            >
              {[12, 60, 108, 156].map((y) => (
                <line
                  key={y}
                  x1="4"
                  x2="516"
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  opacity=".12"
                />
              ))}
              <polyline
                points={graph(b, max)}
                fill="none"
                stroke="currentColor"
                opacity=".56"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              <polyline
                points={graph(a, max)}
                fill="none"
                stroke="#ff7438"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {a.map((v, i) => (
                <circle
                  key={i}
                  cx={4 + (i * 512) / (n - 1)}
                  cy={157 - (146 * v) / max}
                  r="4"
                  fill="#ff7438"
                >
                  <title>{now[i]?.label + " · " + format(metric, v)}</title>
                </circle>
              ))}
            </svg>
            <table>
              <thead>
                <tr>
                  <th>Months</th>
                  <th>Current</th>
                  <th>Prior</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {now.map((row, i) => {
                  const v = row[metric],
                    old = prior[i]![metric];
                  return (
                    <tr key={i}>
                      <td>
                        {row.label} / {prior[i]!.label}
                      </td>
                      <td>{format(metric, v)}</td>
                      <td>{format(metric, old)}</td>
                      <td className={v >= old ? s.up : s.down}>
                        {change(v, old)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
