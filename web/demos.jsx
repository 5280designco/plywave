import { useState } from "react";
import {
  Bell,
  Mail,
  MessageSquare,
  ArrowUpRight,
  ChevronDown,
} from "lucide-react";
import { PrecisionDial } from "@/registry/components/precision-dial/precision-dial";
import { Switch } from "@/registry/components/switch/switch";
import { LineChart } from "@/registry/components/line-chart/line-chart";
import { ElasticSlider } from "@/registry/components/elastic-slider/elastic-slider";
import { Rating } from "@/registry/components/rating/rating";
import { Calendar } from "@/registry/components/calendar/calendar";
import { Button } from "@/registry/components/button/button";
import { Checkbox } from "@/registry/components/checkbox/checkbox";
import { OtpInput } from "@/registry/components/otp-input/otp-input";
import { TagInput } from "@/registry/components/tag-input/tag-input";
import { NumberField } from "@/registry/components/number-field/number-field";
import { PasswordField } from "@/registry/components/password-field/password-field";
import { Slider } from "@/registry/components/slider/slider";
import { HoldToConfirm } from "@/registry/components/hold-to-confirm/hold-to-confirm";
import { Progress } from "@/registry/components/progress/progress";
import { Gauge } from "@/registry/components/gauge/gauge";
import { WaveText } from "@/registry/components/wave-text/wave-text";
import { TextShimmer } from "@/registry/components/text-shimmer/text-shimmer";
import { StatusDot } from "@/registry/components/status-dot/status-dot";
import { KeyCaps } from "@/registry/components/kbd/kbd";
import { SignaturePad } from "@/registry/components/signature-pad/signature-pad";
import { InlineEdit } from "@/registry/components/inline-edit/inline-edit";
import { SignIn } from "@/registry/blocks/sign-in/sign-in";
import { FaqSectionBlock } from "@/registry/blocks/faq-section/faq-section";
import { PlanComparison } from "@/registry/blocks/plan-comparison/plan-comparison";
import { EmptyStates } from "@/registry/blocks/empty-states/empty-states";
import { StatsBandBlock } from "@/registry/blocks/stats-band/stats-band";
const points = [
  10, 13, 12, 16, 19, 17, 18, 16, 22, 29, 30, 26, 27, 21, 23, 25, 31, 34, 33,
  39, 37, 29, 28, 32, 30, 36, 42, 41, 40, 45, 48.284,
];
const series = [
  { key: "sales", label: "Revenue", color: "var(--control-fill, #ff7033)", area: true },
];
const ranges = [31, 7, 14].map((n) =>
  points.slice(-n).map((v, i) => ({
    key: String(i),
    values: { sales: v * 1000 },
    label: "May " + (32 - n + i),
    axisLabel: i % Math.ceil((n - 1) / 3) === 0 ? "May " + (32 - n + i) : "",
  })),
);
function Chart() {
  const [range, set] = useState(0);
  return (
    <div className="revenue">
      <div className="between">
        <span>Revenue</span>
        <label>
          May {range ? [1, 25, 18][range] + "–31" : "2026"}{" "}
          <ChevronDown size={12} />
          <select
            aria-label="Chart range"
            value={range}
            onChange={(e) => set(+e.target.value)}
          >
            <option value="0">May 2026</option>
            <option value="1">May 25–31</option>
            <option value="2">May 18–31</option>
          </select>
        </label>
      </div>
      <div className="metric">
        ${[48284, 272710, 554284][range].toLocaleString("en-US")}{" "}
        <small>
          <ArrowUpRight size={14} />
          {[18.6, 8.2, 14.4][range]}%
        </small>
      </div>
      <LineChart
        data={ranges[range]}
        series={series}
        label="Revenue"
        height={102}
        formatTick={() => ""}
        formatValue={(v) => "$" + v.toLocaleString()}
      />
    </div>
  );
}
function Alerts() {
  return (
    <div className="alerts">
      {[Bell, Mail, MessageSquare].map((Icon, i) => {
        const label = ["Push notifications", "Email updates", "Messages"][i];
        return (
          <div className="between" key={label}>
            <Icon size={18} />
            <span>{label}</span>
            <Switch aria-label={label} defaultChecked={i !== 1} />
          </div>
        );
      })}
    </div>
  );
}
function DateDemo() {
  const [v, set] = useState(new Date());
  return <Calendar value={v} onChange={set} />;
}
function Otp() {
  const [v, set] = useState("");
  return <OtpInput label="Verification code" value={v} onChange={set} />;
}
function Edit() {
  const [v, set] = useState("Project title");
  return <InlineEdit value={v} onSave={set} label="Edit title" />;
}
function Press() {
  const [n, set] = useState(0);
  return (
    <Button onClick={() => set(n + 1)}>
      {n ? "Pressed " + n + " times" : "Press me"}
    </Button>
  );
}
export const demos = {
  "line-chart": <Chart />,
  "precision-dial": <PrecisionDial />,
  switch: <Alerts />,
  calendar: <DateDemo />,
  "elastic-slider": <ElasticSlider label="Intensity" defaultValue={62} />,
  rating: <Rating label="Rate your experience" defaultValue={4} />,
  button: <Press />,
  checkbox: <Checkbox label="Remember this device" defaultChecked />,
  "otp-input": <Otp />,
  "tag-input": <TagInput label="Topics" defaultValue={["Design", "React"]} />,
  "number-field": <NumberField label="Seats" defaultValue={3} />,
  "password-field": (
    <PasswordField
      label="Password"
      placeholder="Enter password"
      autoComplete="off"
    />
  ),
  slider: <Slider label="Opacity" defaultValue={40} />,
  "hold-to-confirm": (
    <HoldToConfirm label="Hold to confirm" onConfirm={() => {}} />
  ),
  progress: <Progress value={68} label="Uploading" showValue />,
  gauge: <Gauge label="Performance" value={82} />,
  "wave-text": (
    <strong style={{ fontSize: 28 }}>
      <WaveText text="Hello, world" />
    </strong>
  ),
  "text-shimmer": <TextShimmer>Generating response…</TextShimmer>,
  "status-dot": <StatusDot status="online" pulse />,
  kbd: <KeyCaps keys="mod+shift+p" listen />,
  "signature-pad": <SignaturePad />,
  "inline-edit": <Edit />,
  "sign-in": <SignIn />,
  "faq-section": <FaqSectionBlock />,
  "plan-comparison": <PlanComparison />,
  "empty-states": <EmptyStates />,
  "stats-band": <StatsBandBlock />,
};
