import { useState } from "react";
import SegmentedControl from "@/registry/components/segmented-control/segmented-control";
const options = ["Day", "Week", "Month"].map((label) => ({
  label,
  value: label,
}));
function Bound({ component: C, initial = "Day", ...props }) {
  const [value, set] = useState(initial);
  return <C value={value} onValueChange={set} onChange={set} {...props} />;
}
const data = [
  { key: "web", label: "Web", value: 63 },
  { key: "app", label: "App", value: 25 },
  { key: "other", label: "Other", value: 12 },
];
const people = ["Noah Finch", "Lena Day", "Sam Quinn"].map((name, i) => ({
  id: String(i),
  name,
}));
function Pager() {
  const [p, set] = useState(1);
  return <Pagination page={p} pageCount={15} onPageChange={set} />;
}
export const extras = {
  "segmented-control": (
    <Bound component={SegmentedControl} options={options} label="Period" />
  ),
  pagination: <Pager />,
};
import { Input } from "@/registry/components/input/input";
extras["input"] = <Input label="Display name" placeholder="Your name" />;
import { Textarea } from "@/registry/components/textarea/textarea";
extras["textarea"] = (
  <Textarea label="Project notes" placeholder="Write a note" />
);
import { ActionButton } from "@/registry/components/action-button/action-button";
extras["action-button"] = (
  <ActionButton label="Save draft" onAction={async () => {}} />
);
import { CopyButton } from "@/registry/components/copy-button/copy-button";
extras["copy-button"] = <CopyButton value="Plywave" label="Copy name" />;
import { Avatar } from "@/registry/components/avatar/avatar";
extras["avatar"] = <Avatar name="Sam Quinn" />;
import { AvatarGroup } from "@/registry/components/avatar-group/avatar-group";
extras["avatar-group"] = <AvatarGroup members={people} />;
import { Badge } from "@/registry/components/badge/badge";
extras["badge"] = <Badge tone="success" dot children="Deployed" />;
import { Countdown } from "@/registry/components/countdown/countdown";
extras["countdown"] = <Countdown target={Date.now() + 86400000} />;
import { CodeBlock } from "@/registry/components/code-block/code-block";
extras["code-block"] = (
  <CodeBlock code={'const name = "Plywave"'} filename="app.ts" />
);
import { JsonViewer } from "@/registry/components/json-viewer/json-viewer";
extras["json-viewer"] = <JsonViewer data={{ people }} />;
import { ChipGroup } from "@/registry/components/chip-group/chip-group";
extras["chip-group"] = (
  <Bound
    component={ChipGroup}
    initial={["Day"]}
    options={options}
    label="Period"
  />
);
import { RadioGroup } from "@/registry/components/radio-group/radio-group";
extras["radio-group"] = (
  <Bound component={RadioGroup} options={options} label="Period" />
);
import { BillingToggle } from "@/registry/components/billing-toggle/billing-toggle";
extras["billing-toggle"] = (
  <Bound component={BillingToggle} initial="monthly" />
);
import { TimePicker } from "@/registry/components/time-picker/time-picker";
extras["time-picker"] = <TimePicker label="Meeting time" />;
import { DatePicker } from "@/registry/components/date-picker/date-picker";
extras["date-picker"] = (
  <Bound component={DatePicker} initial={new Date()} label="Start date" />
);
import { DonutChart } from "@/registry/components/donut-chart/donut-chart";
extras["donut-chart"] = <DonutChart label="Channels" data={data} />;
import { Sparkline } from "@/registry/components/sparkline/sparkline";
extras["sparkline"] = (
  <Sparkline label="Activity" data={[2, 4, 3, 6, 5, 7, 9, 8, 12]} />
);
import { AnimatedCounter } from "@/registry/components/animated-counter/animated-counter";
extras["animated-counter"] = (
  <AnimatedCounter label="Subscribers" value={5472} animateOnView />
);
import { EmptyState } from "@/registry/components/empty-state/empty-state";
extras["empty-state"] = (
  <EmptyState
    title="No saved items"
    description="Choose a bookmark to save a component."
  />
);
import { TreeView } from "@/registry/components/tree-view/tree-view";
extras["tree-view"] = (
  <TreeView
    nodes={[
      {
        id: "root",
        label: "Workspace",
        children: people.map((p) => ({ id: p.id, label: p.name })),
      },
    ]}
  />
);
import { SlotText } from "@/registry/components/slot-text/slot-text";
extras["slot-text"] = <SlotText value="2026" />;
import { TextReveal } from "@/registry/components/text-reveal/text-reveal";
extras["text-reveal"] = <TextReveal text="Design in motion" />;
import { ExpandableText } from "@/registry/components/expandable-text/expandable-text";
extras["expandable-text"] = (
  <ExpandableText
    lines={1}
    children={"Build a small prototype, test it with your team and share the result. ".repeat(
      6,
    )}
  />
);
import { PageHeader } from "@/registry/blocks/page-header/page-header";
extras["page-header"] = <PageHeader />;
import { ComparisonTableBlock } from "@/registry/blocks/comparison-table/comparison-table";
extras["comparison-table"] = <ComparisonTableBlock />;
import { CtaSectionBlock } from "@/registry/blocks/cta-section/cta-section";
extras["cta-section"] = <CtaSectionBlock />;
import { ContactSectionBlock } from "@/registry/blocks/contact-section/contact-section";
extras["contact-section"] = <ContactSectionBlock />;
import { SignupForm } from "@/registry/blocks/signup-form/signup-form";
extras["signup-form"] = <SignupForm onSubmit={async () => {}} />;
import { CommandPalette } from "@/registry/components/command-palette/command-palette";
extras["command-palette"] = (
  <CommandPalette
    items={options.map((o) => ({ id: o.value, label: o.label }))}
  />
);
import { ColorPicker } from "@/registry/components/color-picker/color-picker";
extras["color-picker"] = <ColorPicker defaultValue="#ff733a" label="Accent" />;
import { Card } from "@/registry/components/card/card";
extras["card"] = <Card title="Studio" description="Explore new ideas" />;
import { SearchField } from "@/registry/components/search-field/search-field";
extras["search-field"] = (
  <SearchField label="Search" placeholder="Search library" />
);
import { Pagination } from "@/registry/components/pagination/pagination";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogClose,
} from "@/registry/components/dialog/dialog";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerClose,
} from "@/registry/components/drawer/drawer";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/registry/components/popover/popover";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/registry/components/tabs/tabs";
import { DropdownMenu } from "@/registry/components/dropdown-menu/dropdown-menu";
import { MenuIcon } from "@/registry/components/icon-morph/icon-morph";
function MenuDemo() {
  const [choice, set] = useState("Choose period");
  return (
    <DropdownMenu
      label={choice}
      items={options.map((o) => ({ ...o, onSelect: () => set(o.label) }))}
    />
  );
}
function IconDemo() {
  const [open, set] = useState(false);
  return (
    <button className="btn" onClick={() => set(!open)}>
      <MenuIcon state={open} />
      {open ? "Close" : "Menu"}
    </button>
  );
}
Object.assign(extras, {
  dialog: (
    <Dialog>
      <DialogTrigger className="btn">Open dialog</DialogTrigger>
      <DialogContent
        title="Save draft?"
        description="Try the dialog and keyboard focus."
      >
        <DialogClose className="btn">Done</DialogClose>
      </DialogContent>
    </Dialog>
  ),
  drawer: (
    <Drawer>
      <DrawerTrigger className="btn">Open drawer</DrawerTrigger>
      <DrawerContent title="Workspace">
        <DrawerClose className="btn">Close drawer</DrawerClose>
      </DrawerContent>
    </Drawer>
  ),
  popover: (
    <Popover>
      <PopoverTrigger className="btn">More information</PopoverTrigger>
      <PopoverContent>Changes are local to this browser.</PopoverContent>
    </Popover>
  ),
  tabs: (
    <Tabs defaultValue="Day">
      <TabsList>
        {options.map((o) => (
          <TabsTrigger key={o.value} value={o.value}>
            {o.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {options.map((o, i) => (
        <TabsContent key={o.value} value={o.value}>
          {[3, 18, 65][i]} events
        </TabsContent>
      ))}
    </Tabs>
  ),
  "dropdown-menu": <MenuDemo />,
  "icon-morph": <IconDemo />,
});
import { Accordion } from "@/registry/components/accordion/accordion";
extras["accordion"] = (
  <Accordion
    items={[
      { title: "Where is the code?", content: "Choose the Source tab." },
      { title: "How can I install?", content: "Use the local registry." },
    ]}
  />
);
import { Select } from "@/registry/components/select/select";
extras["select"] = <Select label="Time range" options={options} />;
import { Combobox } from "@/registry/components/combobox/combobox";
extras["combobox"] = <Combobox label="Find a period" options={options} />;
import { MultiSelect } from "@/registry/components/multi-select/multi-select";
extras["multi-select"] = <MultiSelect label="Time ranges" options={options} />;
import { MorphSelect } from "@/registry/components/morph-select/morph-select";
extras["morph-select"] = <MorphSelect label="Period" items={options} />;
import { RadioCards } from "@/registry/components/radio-cards/radio-cards";
extras["radio-cards"] = <RadioCards label="Time range" options={options} />;
import { PhoneInput } from "@/registry/components/phone-input/phone-input";
extras["phone-input"] = <PhoneInput label="Mobile number" />;
import { MoneyInput } from "@/registry/components/money-input/money-input";
extras["money-input"] = <MoneyInput label="Budget" />;
import { RulerSlider } from "@/registry/components/ruler-slider/ruler-slider";
extras["ruler-slider"] = <RulerSlider label="Distance" defaultValue={40} />;
import { ScrubInput } from "@/registry/components/scrub-input/scrub-input";
extras["scrub-input"] = <ScrubInput label="Width" defaultValue={200} />;
import { FileDropzone } from "@/registry/components/file-dropzone/file-dropzone";
extras["file-dropzone"] = <FileDropzone label="Choose a sample file" />;
import { Skeleton } from "@/registry/components/skeleton/skeleton";
extras["skeleton"] = <Skeleton avatar lines={4} />;
import { Stepper } from "@/registry/components/stepper/stepper";
extras["stepper"] = (
  <Stepper steps={options.map((o) => ({ ...o, id: o.value }))} current={1} />
);
import { Treemap } from "@/registry/components/treemap/treemap";
extras["treemap"] = (
  <Treemap
    label="Traffic"
    data={{
      id: "root",
      label: "All",
      children: data.map((d) => ({ ...d, id: d.key })),
    }}
  />
);
import { WaffleChart } from "@/registry/components/waffle-chart/waffle-chart";
extras["waffle-chart"] = <WaffleChart label="Traffic" data={data} />;
import { MetricCard } from "@/registry/components/metric-card/metric-card";
extras["metric-card"] = <MetricCard label="Active users" value={1250} />;
import { Tooltip } from "@/registry/components/tooltip/tooltip";
extras["tooltip"] = (
  <Tooltip
    content="Add a new workspace"
    children={<button className="btn">Hover or focus</button>}
  />
);
import { HoverCard } from "@/registry/components/hover-card/hover-card";
extras["hover-card"] = (
  <HoverCard
    content="Studio · Product team"
    children={<button className="btn">View profile</button>}
  />
);
import { ExpandableCard } from "@/registry/components/expandable-card/expandable-card";
extras["expandable-card"] = (
  <ExpandableCard
    title="Project notes"
    description="March update"
    children="The mobile layouts are ready for review."
  />
);
import { PasswordStrength } from "@/registry/components/password-strength/password-strength";
extras["password-strength"] = (
  <PasswordStrength label="Test password" autoComplete="new-password" />
);
import { TextMorph } from "@/registry/components/text-morph/text-morph";
extras["text-morph"] = <TextMorph children="Plywave" />;
import { FileUpload } from "@/registry/components/file-upload/file-upload";
extras["file-upload"] = <FileUpload />;
import { Heart, Star, Plus, Minus, Check, ArrowRight } from "lucide-react";
import {
  SwipeActions,
  SwipeActionsRow,
} from "@/registry/components/swipe-actions/swipe-actions";
import {
  ResizablePanels,
  ResizablePanel,
} from "@/registry/components/resizable-panels/resizable-panels";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/components/toggle-group/toggle-group";
import Toast from "@/registry/components/toast/toast";
import {
  ToastStack,
  ToastStackProvider,
  useToastStack,
} from "@/registry/components/toast-stack/toast-stack";
import { ThemeSwitch } from "@/registry/components/theme-switch/theme-switch";
import { ReorderableList } from "@/registry/components/reorderable-list/reorderable-list";
import { FilterToolbar } from "@/registry/components/filter-toolbar/filter-toolbar";
const tools = ["Add", "Favorite", "Approve"].map((label, i) => ({
  label,
  id: String(i),
  icon: [<Plus />, <Star />, <Check />][i],
}));
const tasks = people.map((p) => ({ id: p.id, title: p.name }));
function Sort() {
  const [rows, set] = useState(tasks);
  return <ReorderableList items={rows} onReorder={set} />;
}
function Stack() {
  const { toast } = useToastStack();
  return (
    <>
      <button className="btn" onClick={() => toast({ title: "Changes saved" })}>
        Show toast
      </button>
      <ToastStack />
    </>
  );
}
function Notification() {
  const [open, set] = useState(false);
  return (
    <>
      <button className="btn" onClick={() => set(true)}>
        Show notification
      </button>
      <Toast title="Draft saved" open={open} onOpenChange={set} />
    </>
  );
}
function Filters() {
  const [f, set] = useState([{ id: "1", label: "Active" }]);
  return (
    <FilterToolbar
      filters={f}
      onRemove={(id) => set(f.filter((v) => v.id !== id))}
      onAdd={() =>
        set([
          ...f,
          { id: String(Date.now()), label: "Filter " + (f.length + 1) },
        ])
      }
    />
  );
}
function Theme({ variant }) {
  const [t, set] = useState("dark");
  return (
    <div
      style={{
        background: t === "dark" ? "#191919" : "#f2f2f2",
        padding: 36,
        borderRadius: 14,
      }}
    >
      <ThemeSwitch variant={variant} theme={t} onThemeChange={set} />
    </div>
  );
}
function Swipe() {
  const [v, set] = useState("Swipe left");
  return (
    <SwipeActions label="Tasks">
      <SwipeActionsRow
        label="Review"
        trailing={[
          {
            label: "Complete",
            icon: <Check />,
            onSelect: () => set("Completed"),
          },
        ]}
      >
        <div style={{ padding: 28 }}>{v}</div>
      </SwipeActionsRow>
    </SwipeActions>
  );
}
const days = Array.from({ length: 90 }, (_, i) => ({
  date: new Date(2026, 1, i + 1).getTime(),
  value: 30 + 12 * Math.sin(i * 0.26) + (i % 7),
}));
const points = days.map((d, i) => ({
  key: String(i),
  label: "Day " + (i + 1),
  values: { web: d.value, app: 50 - d.value, other: 12 + (i % 10) },
}));
const events = tasks.map((t, i) => ({
  ...t,
  at: Date.now() - i * 1800000,
  title: t.title + " edited a draft",
}));
Object.assign(extras, {
  "toast-stack": (
    <ToastStackProvider>
      <Stack />
    </ToastStackProvider>
  ),
  toast: <Notification />,
  "swipe-actions": <Swipe />,
  "filter-toolbar": <Filters />,
  "reorderable-list": <Sort />,
  "toggle-group": (
    <ToggleGroup type="single" defaultValue="Week" label="Period">
      {options.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value}>
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  ),
  "resizable-panels": (
    <ResizablePanels>
      <ResizablePanel id="a" label="Files" defaultSize={40}>
        Files
      </ResizablePanel>
      <ResizablePanel id="b" label="Editor" defaultSize={60}>
        Editor
      </ResizablePanel>
    </ResizablePanels>
  ),
});
for (const variant of ["reveal", "split", "rise", "eclipse"])
  extras["theme-switch" + (variant === "reveal" ? "" : "-" + variant)] = (
    <Theme variant={variant} />
  );
import { SplitButton } from "@/registry/components/split-button/split-button";
extras["split-button"] = <SplitButton label="Publish" actions={tools} />;
import { ButtonGroup } from "@/registry/components/button-group/button-group";
extras["button-group"] = <ButtonGroup label="Tools" items={tools} />;
import { FloatingButtonGroup } from "@/registry/components/floating-button-group/floating-button-group";
extras["floating-button-group"] = (
  <FloatingButtonGroup label="Tools" items={tools} />
);
import { ExpandingButtonGroup } from "@/registry/components/expanding-button-group/expanding-button-group";
extras["expanding-button-group"] = (
  <ExpandingButtonGroup label="Tools" items={tools} />
);
import { ActionSwap } from "@/registry/components/action-swap/action-swap";
extras["action-swap"] = (
  <ActionSwap
    states={[
      { id: "a", label: "Follow" },
      { id: "b", label: "Following" },
    ]}
  />
);
import { ConfirmMorph } from "@/registry/components/confirm-morph/confirm-morph";
extras["confirm-morph"] = (
  <ConfirmMorph label="Accept invitation" onConfirm={async () => {}} />
);
import { Reactions } from "@/registry/components/reactions/reactions";
extras["reactions"] = (
  <Reactions
    options={[
      { id: "star", label: "Favorite", icon: Star },
      { id: "heart", label: "Love", icon: Heart },
    ]}
    defaultValue={[{ id: "heart", count: 5, reacted: false }]}
  />
);
import { ContextMenu } from "@/registry/components/context-menu/context-menu";
extras["context-menu"] = (
  <ContextMenu
    label="Actions"
    items={tools}
    children={<button className="btn">Right click here</button>}
  />
);
import { UserMenu } from "@/registry/components/user-menu/user-menu";
extras["user-menu"] = (
  <UserMenu user={{ name: "Lena Day", email: "lena@example.com" }} />
);
import { ExpandingSearch } from "@/registry/components/expanding-search/expanding-search";
extras["expanding-search"] = (
  <ExpandingSearch label="Search people" items={tasks} />
);
import { FormField } from "@/registry/components/form-field/form-field";
extras["form-field"] = (
  <FormField label="Company" children={<input placeholder="Company name" />} />
);
import { MentionInput } from "@/registry/components/mention-input/mention-input";
extras["mention-input"] = (
  <MentionInput
    people={people}
    channels={[]}
    placeholder="Type @ to mention someone"
  />
);
import { ShortcutRecorder } from "@/registry/components/shortcut-recorder/shortcut-recorder";
extras["shortcut-recorder"] = <ShortcutRecorder label="Record shortcut" />;
import { RangeHistogramSlider } from "@/registry/components/range-histogram-slider/range-histogram-slider";
extras["range-histogram-slider"] = (
  <RangeHistogramSlider label="Price range" data={days.map((d) => d.value)} />
);
import { DateRangePicker } from "@/registry/components/date-range-picker/date-range-picker";
extras["date-range-picker"] = <DateRangePicker />;
import { RichTextEditor } from "@/registry/components/rich-text-editor/rich-text-editor";
extras["rich-text-editor"] = <RichTextEditor placeholder="Write a note" />;
import { Breadcrumb } from "@/registry/components/breadcrumb/breadcrumb";
extras["breadcrumb"] = (
  <Breadcrumb
    items={[
      { label: "Home", href: "/" },
      { label: "Components", href: "/components" },
      { label: "Breadcrumb" },
    ]}
  />
);
import { ScrollArea } from "@/registry/components/scroll-area/scroll-area";
extras["scroll-area"] = (
  <ScrollArea
    style={{ height: 165 }}
    children={days.map((d, i) => (
      <p key={i}>Record {i + 1}</p>
    ))}
  />
);
import { BottomSheet } from "@/registry/components/bottom-sheet/bottom-sheet";
extras["bottom-sheet"] = (
  <BottomSheet
    title="Options"
    trigger={<button className="btn">Show options</button>}
    children="Swipe down to close."
  />
);
import { Alert } from "@/registry/components/alert/alert";
extras["alert"] = (
  <Alert
    title="Update available"
    children="Your library is ready to refresh."
  />
);
import { AnnouncementBar } from "@/registry/components/announcement-bar/announcement-bar";
extras["announcement-bar"] = (
  <AnnouncementBar
    messages={[{ id: "release", message: "New components are ready." }]}
  />
);
import { CookieConsent } from "@/registry/components/cookie-consent/cookie-consent";
extras["cookie-consent"] = <CookieConsent />;
import { UsageMeter } from "@/registry/components/usage-meter/usage-meter";
extras["usage-meter"] = (
  <UsageMeter
    label="Storage"
    segments={data.map((d) => ({ ...d, id: d.key }))}
    limit={150}
  />
);
import { OnboardingChecklist } from "@/registry/components/onboarding-checklist/onboarding-checklist";
extras["onboarding-checklist"] = (
  <OnboardingChecklist title="Review profiles" steps={tasks} />
);
import { BarChart } from "@/registry/components/bar-chart/bar-chart";
extras["bar-chart"] = (
  <BarChart label="Visitors" data={data} period="Last 30 days" />
);
import { Streamgraph } from "@/registry/components/streamgraph/streamgraph";
extras["streamgraph"] = (
  <Streamgraph label="Activity" data={points} series={data} />
);
import { BrushChart } from "@/registry/components/brush-chart/brush-chart";
extras["brush-chart"] = <BrushChart label="Activity" data={days} />;
import { SlopeChart } from "@/registry/components/slope-chart/slope-chart";
extras["slope-chart"] = (
  <SlopeChart
    label="Traffic"
    data={data.map((d) => ({ ...d, start: d.value, end: 72 - d.value }))}
    startLabel="January"
    endLabel="June"
  />
);
import { ActivityHeatmap } from "@/registry/components/activity-heatmap/activity-heatmap";
extras["activity-heatmap"] = (
  <ActivityHeatmap
    days={days.map((d) => ({
      date: new Date(d.date).toISOString().slice(0, 10),
      count: Math.round(d.value - 17),
    }))}
    label="Edits"
  />
);
import { Ridgeline } from "@/registry/components/ridgeline/ridgeline";
extras["ridgeline"] = (
  <Ridgeline
    label="Traffic"
    series={data.map((d) => ({
      id: d.key,
      label: d.label,
      values: points.map((p) => p.values[d.key]),
    }))}
  />
);
import { SortableDataTable } from "@/registry/components/sortable-data-table/sortable-data-table";
extras["sortable-data-table"] = (
  <SortableDataTable
    rows={data}
    rowKey="key"
    columns={[
      { key: "label", label: "Channel", sortable: true },
      { key: "value", label: "Count", sortable: true },
    ]}
  />
);
import { TreeTable } from "@/registry/components/tree-table/tree-table";
extras["tree-table"] = (
  <TreeTable
    label="Team"
    rows={[
      {
        id: "group",
        data: { name: "Team" },
        children: people.map((p) => ({ id: p.id, data: p })),
      },
    ]}
    columns={[{ id: "name", header: "Member", cell: (r) => r.name }]}
  />
);
import { Timeline } from "@/registry/components/timeline/timeline";
extras["timeline"] = (
  <Timeline events={events} now={Date.now()} label="Updates" />
);
import { CommentThread } from "@/registry/components/comment-thread/comment-thread";
extras["comment-thread"] = (
  <CommentThread
    currentUser={people[0]}
    defaultComments={[
      {
        id: "a",
        author: people[1],
        body: "Ready for review.",
        createdAt: "1h",
      },
    ]}
  />
);
import { ChatThread } from "@/registry/components/chat-thread/chat-thread";
extras["chat-thread"] = (
  <ChatThread
    participants={people}
    currentUserId="0"
    defaultMessages={[
      {
        id: "a",
        authorId: "1",
        text: "Ready to review?",
        createdAt: Date.now(),
      },
    ]}
  />
);
import { ImageCompare } from "@/registry/components/image-compare/image-compare";
extras["image-compare"] = (
  <ImageCompare
    before={<div className="artA" />}
    after={<div className="artB" />}
  />
);
import { Carousel } from "@/registry/components/carousel/carousel";
extras["carousel"] = (
  <Carousel
    label="Projects"
    children={tasks.map((t) => (
      <div className="artA" key={t.id}>
        {t.title}
      </div>
    ))}
  />
);
import { CardStack } from "@/registry/components/card-stack/card-stack";
extras["card-stack"] = (
  <CardStack
    items={tasks}
    getKey={(t) => t.id}
    getLabel={(t) => t.title}
    renderCard={(t) => <div className="artB">{t.title}</div>}
  />
);
import { InViewTitle } from "@/registry/components/in-view-title/in-view-title";
extras["in-view-title"] = <InViewTitle text="In motion" />;
import { LogoMarquee } from "@/registry/blocks/logo-marquee/logo-marquee";
extras["logo-marquee"] = <LogoMarquee />;
import { NotificationCenter } from "@/registry/components/notification-center/notification-center";
extras["notification-center"] = (
  <NotificationCenter
    notifications={tasks.map((t) => ({ ...t, time: "2m", photo: "/mark.svg" }))}
  />
);
import { ChangelogFeed } from "@/registry/blocks/changelog-feed/changelog-feed";
extras["changelog-feed"] = <ChangelogFeed />;
import { LoginCentered } from "@/registry/blocks/login-centered/login-centered";
extras["login-centered"] = <LoginCentered />;
import { SiteHeaderBlock } from "@/registry/blocks/site-header/site-header";
extras["site-header"] = <SiteHeaderBlock />;
import { SiteFooterBlock } from "@/registry/blocks/site-footer/site-footer";
extras["site-footer"] = <SiteFooterBlock />;
import { HeroSectionBlock } from "@/registry/blocks/hero-section/hero-section";
extras["hero-section"] = <HeroSectionBlock />;
import { BlogGridBlock } from "@/registry/blocks/blog-grid/blog-grid";
extras["blog-grid"] = <BlogGridBlock />;
import { NewsletterSignupBlock } from "@/registry/blocks/newsletter-signup/newsletter-signup";
extras["newsletter-signup"] = <NewsletterSignupBlock />;
