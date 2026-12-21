import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Repeat,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  AudioLines,
  ChartNoAxesCombined,
  PanelsTopLeft,
  Palette,
  Code2,
  Sun,
} from "lucide-react";
import { writeClipboard } from "../lib/use-copy-feedback";
import { Switch } from "@/registry/components/switch/switch";
import { Slider } from "@/registry/components/slider/slider";
import { Button } from "@/registry/components/button/button";
import { LineChart } from "@/registry/components/line-chart/line-chart";
import "../registry/looks.css";
import {useAccess,Unlock} from "./access.jsx";
import {freeLooks} from "./access.js";

export const looks = [
  [
    "liquid",
    "Liquid Glass",
    "Polished edges, cool reflections and translucent layers.",
  ],
  ["glass", "Frosted Glass", "Blur, layered reflections and fine highlights."],
  ["arcade", "Arcade", "Pixel stars, stepped frames and spring-loaded yellow keys."],
  ["porcelain", "Porcelain", "Overlapping ceramic waves and fine cobalt rims on glossy white."],
  ["outrun", "Outrun", "A striped sunset over violet peaks with luminous coral controls."],
  ["deco", "Art Deco", "Gilded fans, inset double frames and geometric capitals."],
  ["sketch", "Sketch", "Ruled notebook paper, uneven ink outlines and hand-drawn accents."],
  ["carbon", "Carbon", "Woven carbon fiber with racing stripes and high-visibility controls."],
  ["terrazzo", "Terrazzo", "Multicolored stone chips, warm plaster and deep teal accents."],
  ["prism", "Prism", "Iridescent foil, pastel reflections and deep indigo controls."],
  ["eink", "E-Ink", "Dithered grays, high-contrast ink and square monochrome controls."],
  ["topo", "Topo", "Contour lines, field notes and a trail-orange compass palette."],
  ["blueprint", "Blueprint", "Cobalt drafting grids, registration marks and yellow controls."],
  ["botanica", "Botanica", "Leaf illustrations, sage panels and curved corners."],
  ["chrome", "Chrome", "Brushed aluminium, bevelled edges and red lacquer."],
  ["quilt", "Quilt", "Berry gingham, soft cotton and stitched borders."],
  ["swiss", "Minimal", "White surfaces, blue controls and compact geometry."],
  [
    "brutal",
    "Neo-brutal",
    "Heavy outlines, offset shadows and bright pastels.",
  ],
  ["soft", "Soft UI", "Sculpted surfaces and recessed controls."],
  ["terminal", "Terminal", "Monospace type and phosphor green on a grid."],
  ["paper", "Editorial", "Serif headlines, warm paper and thin rules."],
  ["aurora", "Aurora", "Violet glow and luminous gradient accents."],
  ["original", "Plywave", "Charcoal surfaces and orange accents."],
  [
    "graphite",
    "Graphite",
    "Compact controls, cool gray panels and violet details.",
  ],
  ["material", "Material", "Tonal layers, pill buttons and deep teal accents."],
  ["bento", "Bento", "Rounded modules with bright citrus highlights."],
  ["cyber", "Cyberpunk", "Electric cyan, hot pink and angular controls."],
  ["luxe", "Luxury", "Champagne trim, serif headlines and forest green."],
  ["clay", "Clay", "Puffy lilac panels with soft, sculpted controls."],
  ["retro", "Retro", "Cream paper, burnt orange and vintage teal shadows."],
];
const title = (id) => looks.find((l) => l[0] === id)?.[1];
export function useLook() {
  const [look, set] = useState(() => {
    const preset = new URLSearchParams(location.search).get("style");
    return title(preset)
      ? preset
      : title(localStorage.plyLook)
        ? localStorage.plyLook
        : "";
  });
  useEffect(() => {
    localStorage.plyLook = look;
  }, [look]);
  function choose(v) {
    const path = location.pathname.replace(/\/$/, "") || "/";
    if (
      path === "/builder" ||
      path.startsWith("/templates") ||
      [
        "/",
        "/styles",
        "/pro",
        "/components/pro",
        "/components",
        "/components/blocks",
        "/components/screens",
      ].includes(path)
    )
      {const url=new URL(location.href);url.searchParams.set("style",v);history.replaceState({}, "", url);}
    localStorage.plyLook = v;
    set(v);
  }
  return [look, choose];
}
export function Picker({ look, change }) {
  return (
    <div className="pickBar">
      <label className="pickLabel">
        <Palette size={17} />
        {title(look) || "Default style"}
        <ChevronDown size={14} />
        <select
          aria-label="Preview style"
          value={look}
          onChange={(e) => change(e.target.value)}
        >
          <option value="">Default style</option>
          {looks.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <a href="/styles">
        Style studio <ArrowRight size={15} />
      </a>
    </div>
  );
}
export function Strip({ look, change }) {
  return (
    <div className="lookStrip">
      {looks.map(([id, name]) => (
        <button
          key={id}
          aria-pressed={id === look}
          onClick={() => change(id)}
        >
          <span data-ply={id} className="pw-stage">
            <i className="pw-primary" />
          </span>
          {name}
        </button>
      ))}
    </div>
  );
}
const songs = [
  ["Afterglow", "Sora Vale", "mountain-ridges"],
  ["Still Water", "Lumen", "alpine-lake"],
  ["Tidal Light", "Coastline", "sea-at-dusk"],
];
function clock(t) {
  return "0:" + String(Math.floor(t)).padStart(2, "0");
}
function Player() {
  const ref = useRef(null),
    [track, set] = useState(0),
    [playing, play] = useState(false),
    [liked, like] = useState([]),
    [repeat, loop] = useState(false),
    [time, seek] = useState(0),
    [volume, level] = useState(54),
    [error, fail] = useState(false);
  const [name, by, cover] = songs[track];
  const favorite = liked.includes(track);
  useEffect(() => {
    ref.current.volume = volume / 100;
  }, [volume]);
  function start() {
    fail(false);
    ref.current.play().catch((e) => {
      if (e.name !== "AbortError") fail(true);
    });
  }
  function step(n, auto = false) {
    const next = (track + n + songs.length) % songs.length;
    const resume = playing || auto;
    set(next);
    seek(0);
    ref.current.src = "/loop-" + next + ".wav";
    if (resume) start();
  }
  return (
    <div className="pw-panel soundCard">
      <audio
        ref={ref}
        src={"/loop-" + track + ".wav"}
        preload="metadata"
        loop={repeat}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
        onPlay={() => play(true)}
        onPause={() => play(false)}
        onEnded={() => step(1, true)}
      />
      <div className="soundHead">
        <img
          width="73"
          height="73"
          src={"/media/photos/" + cover + ".jpg"}
          alt=""
        />
        <div>
          <strong className="pw-title">{name}</strong>
          <span>{by}</span>
        </div>
        <button
          aria-label="Favorite track"
          aria-pressed={favorite}
          onClick={() =>
            like(
              favorite ? liked.filter((v) => v !== track) : [...liked, track],
            )
          }
        >
          <Heart fill={favorite ? "currentColor" : "none"} size={21} />
        </button>
      </div>
      <label className="soundBars">
        {Array.from({ length: 72 }, (_, k) => (
          <i
            key={k}
            style={{
              height:
                Math.round(
                  12 +
                    Math.abs(
                      Math.sin(k * 0.17 + track) *
                        Math.cos(k * 0.99 + track) *
                        54,
                    ) +
                    Math.sin(k * 7.45) ** 2 * 31,
                ) + "%",
              opacity: k / 72 <= time / 24 ? 1 : 0.47,
            }}
          />
        ))}
        <input
          aria-label="Seek"
          type="range"
          min="0"
          max="24"
          step=".1"
          value={time}
          onChange={(e) => {
            ref.current.currentTime = +e.target.value;
            seek(+e.target.value);
          }}
        />
      </label>
      <div className="between timer">
        <span>{clock(time)}</span>
        <span>0:24</span>
      </div>
      <div className="between soundKeys">
        <button
          aria-label="Repeat track"
          aria-pressed={repeat}
          onClick={() => loop(!repeat)}
        >
          <Repeat size={18} />
        </button>
        <button aria-label="Previous track" onClick={() => step(-1)}>
          <SkipBack size={21} fill="currentColor" />
        </button>
        <button
          className="pw-primary"
          aria-label={playing ? "Pause track" : "Play track"}
          onClick={() => (playing ? ref.current.pause() : start())}
        >
          {playing ? (
            <Pause size={23} fill="currentColor" />
          ) : (
            <Play size={23} fill="currentColor" />
          )}
        </button>
        <button aria-label="Next track" onClick={() => step(1)}>
          <SkipForward size={21} fill="currentColor" />
        </button>
        <button
          aria-label={volume ? "Mute" : "Unmute"}
          aria-pressed={!volume}
          onClick={() => level(volume ? 0 : 54)}
        >
          {volume ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
      </div>
      {error && (
        <small role="alert">Audio unavailable. Try the next track.</small>
      )}
    </div>
  );
}
function Controls() {
  const [amount, set] = useState(72),
    [active, toggle] = useState(true),
    [saved, save] = useState(false);
  return (
    <div className="pw-panel soundCard settingsCard">
      <strong className="pw-title">Display settings</strong>
      <div className="between">
        <span>Auto brightness</span>
        <Switch
          aria-label="Auto brightness"
          checked={active}
          onCheckedChange={(v) => {
            toggle(v);
            save(false);
          }}
        />
      </div>
      <Slider
        start={<Sun size={17} />}
        label="Brightness"
        format={(v) => v + "%"}
        value={amount}
        onValueChange={(v) => {
          set(v);
          save(false);
        }}
      />
      <Button onClick={() => save(true)}>
        {saved ? "Saved" : "Save changes"}
      </Button>
    </div>
  );
}
const values = [14, 20, 17, 26, 23, 32, 37, 33, 41, 29, 36, 44, 43, 51];
const chartSeries = [
  { key: "views", label: "Visitors", color: "var(--control-fill)" },
];
const chartData = [7, 14].map((n) =>
  values.slice(-n).map((v, i) => ({
    key: String(i),
    values: { views: v * 100 },
    label: "June " + (15 - n + i),
  })),
);
function Stats() {
  const [r, set] = useState(0);
  return (
    <div className="pw-panel soundCard">
      <div className="between">
        <span>Visits</span>
        <button className="pw-field" onClick={() => set(1 - r)}>
          {r ? 14 : 7} days <Repeat size={13} />
        </button>
      </div>
      <strong className="pw-title">
        {chartData[r]
          .reduce((s, v) => s + v.values.views, 0)
          .toLocaleString("en-US")}
      </strong>
      <LineChart
        height={135}
        data={chartData[r]}
        label="Visitors"
        series={chartSeries}
      />
    </div>
  );
}
function StyleOptions({ look, change }) {
  return (
    <div className="samples" aria-label="Choose a style">
      {looks.map(([id, name]) => (
        <button
          key={id}
          className="lookButton"
          aria-pressed={look === id}
          onClick={() => change(id)}
        >
          <span className="pw-stage specimen" data-ply={id} aria-hidden="true">
            <span className="pw-panel">
              <b className="pw-title">Aa</b>
              <i className="pw-primary">
                <i />
              </i>
            </span>
          </span>
          <span className="specLabel">
            {name} {freeLooks.includes(id)&&<small>Free</small>}
            {look === id && <Check size={15} />}
          </span>
        </button>
      ))}
    </div>
  );
}
export function GetStyle({ look }) {
  const [msg, set] = useState("Copy CSS");
  const {plan}=useAccess();
  const url=plan?"/api/access?action=styles":"/free-styles.css";
  if(!plan&&!freeLooks.includes(look))return <section className="useLook">
    <div><h2>Use {title(look)}</h2><p>Unlock all 30 styles with a paid plan, or copy Plywave, Minimal and Terminal for free.</p></div>
    <div className="styleTools"><Unlock/></div>
  </section>;
  const example =
    'import "@/components/plywave/looks.css"\n\n<div data-ply="' +
    look +
    '" className="pw-stage">\n  <section className="pw-panel">\n    <Button>Save changes</Button>\n  </section>\n</div>';
  const copy = async () => {
    try {
      const response=await fetch(url,{cache:"no-store"});
      if(!response.ok)throw Error();
      await writeClipboard(await response.text());
      set("Copied");
    } catch {
      set("Use download");
    }
    setTimeout(() => set("Copy CSS"), 1800);
  };
  return (
    <section className="useLook">
      <div>
        <h2>Use {title(look)}</h2>
        <p>
          Import <code>looks.css</code> after the foundation stylesheet. Wrap
          your component as shown. Switch the <code>data-ply</code> value to
          change styles.
        </p>
        <div className="styleTools">
          <button className="btn primary" onClick={copy}>
            <Copy />
            {msg}
          </button>
          <a className="btn" href={url} download="looks.css">
            <Download />
            {plan?"All 30 styles":"3 free styles"}
          </a>
        </div>
      </div>
      <pre>{example}</pre>
    </section>
  );
}
export function Studio({ look, change }) {
  const [sample, set] = useState(0);
  const current = look || "liquid";
  useEffect(() => {
    if (!look) change("liquid");
  }, [look]);
  return (
    <main className="wrap studio">
      <div className="studioHead">
        <div>
          <h1>Style studio</h1>
          <p>
            Try the same interface in 30 styles. Your choice follows you through
            the library.
          </p>
        </div>
        <a className="btn primary" href="/components">
          Explore components <ArrowRight />
        </a>
      </div>
      <div className="studioGrid">
        <div className="viewBox">
          <div className="sampleTabs">
            {[AudioLines, SlidersHorizontal, ChartNoAxesCombined].map(
              (Icon, i) => (
                <button
                  key={i}
                  onClick={() => set(i)}
                  aria-pressed={sample === i}
                >
                  <Icon size={16} />
                  {["Player", "Controls", "Analytics"][i]}
                </button>
              ),
            )}
          </div>
          <div className="pw-stage liveStage" data-ply={current}>
            {sample === 0 ? (
              <Player />
            ) : sample === 1 ? (
              <Controls />
            ) : (
              <Stats />
            )}
          </div>
          <div className="styleNote">
            <strong>{title(current)}</strong>
            <span>{looks.find((l) => l[0] === current)[2]}</span>
          </div>
        </div>
        <StyleOptions look={current} change={change} />
      </div>
      <GetStyle look={current} />
    </main>
  );
}
