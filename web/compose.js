import {looks} from "./looks.js";
export const examples=[
  ["Sales","A sales dashboard with monthly revenue, recent orders and a task list"],
  ["CRM","A CRM dashboard with a client table and follow-up tasks in Blueprint"],
  ["SaaS","A SaaS landing page with features, pricing, FAQ and contact in Aurora"],
  ["Studio","A portfolio for a design studio with testimonials and contact in Editorial"],
  ["Finance","A finance dashboard with spend analytics and recent transactions in Graphite"],
  ["Settings","An account settings page with notifications and a confirmation dialog in Minimal"],
];
export const modules={
  header:["site-header",/\b(header|navigation|navbar)\b/],
  sidebar:["sidebar",/\b(sidebar|side nav)\b/],
  hero:["hero-section",/\bhero\b/],
  logos:["logo-marquee",/\b(logos?|partners)\b/],
  features:["comparison-table",/\b(features?|services?|benefits|portfolio)\b/],
  metrics:["stats-band",/\b(metrics?|stats|kpis?|revenue|totals?|balance)\b/],
  chart:["bar-chart",/\b(graphs?|charts?|analytics|trends?|monthly)\b/],
  table:["sortable-data-table",/\b(table|orders|transactions|records|contacts|clients|invoices)\b/],
  tasks:["checkbox",/\b(tasks?|to-?do|checklist|follow-ups?)\b/],
  settings:["switch",/\b(settings|preferences|notifications?|switches)\b/],
  dialog:["dialog",/\b(dialog|modal|popup|confirmation)\b/],
  pricing:["plan-comparison",/\b(pricing|plans|subscriptions)\b/],
  quote:["testimonial-stage",/\b(quote|reviews?|testimonials?)\b/],
  faq:["faq-section",/\b(faqs?|questions)\b/],
  cta:["cta-section",/\b(cta|call to action|sign up)\b/],
  contact:["contact-section",/\b(contact|inquiry|form|booking)\b/],
  footer:["site-footer",/\bfooter\b/],
};
export function parseLink(hash){
  const data=new URLSearchParams((hash||"").slice(1));
  const selected=data.get("sections")?.split(",")||[];
  const style=data.get("style");
  if(!selected.length||selected.length>12||new Set(selected).size!==selected.length||
     !selected.every(t=>Object.hasOwn(modules,t))||!looks.some(([id])=>id===style))return null;
  const title=data.get("title")?.trim().slice(0,60)||"My project";
  return {selected,style,title,prompt:title+" with "+selected.join(", ")};
}
export function compose(prompt,current){
  const q=expand(prompt);
  const crm=/\b(crm|clients?|leads?|pipeline|contacts)\b/.test(q);
  const finance=/\b(finance|financial|banking|spend|expenses?|transactions|budget)\b/.test(q);
  const studio=/\b(portfolio|studio|agency|photograph\w*)\b/.test(q);
  const settings=/\b(settings|preferences|notifications?)\b/.test(q);
  const site=/\b(landing|website|homepage|marketing page|saas|portfolio|pricing page|home page)\b/.test(q)&&!q.includes("dashboard");
  const app=!site&&(settings||crm||finance||/\b(dashboard|reports?|analytics|sales|orders|admin|inventory|tasks?)\b/.test(q));
  const preset=app?(settings&&!q.includes("dashboard")?"sidebar settings":crm?"sidebar metrics table tasks":"sidebar metrics chart table"):
    studio?"header hero features quote contact footer":"header hero features cta footer";
  const explicit=Object.keys(modules).filter(t=>modules[t][1].test(q));
  const wanted=new Set(/\bonly\b/.test(q)&&explicit.length?explicit:preset.split(" ").concat(explicit));
  const exclusions=q.match(/\b(?:without|no|omit|remove)\s+[^.,;]+/g)||[];
  const selected=Object.keys(modules).filter(t=>wanted.has(t)&&!exclusions.some(x=>modules[t][1].test(x))).slice(0,12);
  const look=looks.find(([,n])=>new RegExp("\\b"+n.toLowerCase()+"\\b").test(q));
  const custom=prompt.match(/["“]([^"”\n]{1,60})["”]/)?.[1];
  return {prompt,selected:selected.length?selected:["hero"],style:look?.[0]||current||"liquid",
    title:custom||(app?(crm?"Client pipeline":finance?"Cash flow":settings?"My account":"Sales overview"):studio?"Field Studio":"Orbit")};
}

export function projectFor({title,prompt,style,selected},make){
  const q=expand(prompt+" "+title);
  const profile=/crm|pipeline|client|leads?\b/.test(q)?{
    metrics:{text:"$82,600|Pipeline|12 open deals\n34|New leads|+8 this week\n68%|Win rate|+6 points"},
    table:{title:"Client pipeline",text:"Company|Stage|Value\nForma|Proposal|$9,200\nKite|Discovery|$5,400\nFieldwork|Won|$12,800"},
    tasks:{title:"Follow-ups",text:"Share the Forma proposal\nSchedule a discovery call\nWelcome the Kite team"},
    chart:{title:"New leads by month"}
  }:/financ|cash flow|spend|banking|transactions|budget/.test(q)?{
    metrics:{text:"$32,870|Cash balance|Across 3 accounts\n$9,200|Income|This month\n$4,150|Expenses|45% of income"},
    table:{title:"Transactions",text:"Merchant|Category|Amount\nLinear|Software|−$80\nForma|Deposit|+$4,200\nMetro|Travel|−$124"},
    chart:{title:"Monthly expenses",text:"12,32,23,54,32,61,52,69,44,36,51,28"}
  }:/studio|agency|portfolio/.test(q)?{
    hero:{title:"Identity, digital and print.",text:"Selected work by "+title+". Independent design for growing brands.",action:"Start a project"},
    features:{title:"Selected projects",text:"Northline|Brand strategy and identity\nHaven|Design and development\nEdition|Print and art direction"},
    quote:{title:"They captured what makes our work different.",text:"Mira · Creative director"},
    header:{action:"Get in touch"}
  }:/settings|preferences/.test(q)?{
    dialog:{title:"Save preferences?",text:"These changes will apply to this account.",action:"Review changes"},
    settings:{text:"Weekly summary\nSecurity alerts\nProduct updates"}
  }:{chart:{title:/revenue/.test(q)?"Monthly revenue":"Monthly orders"}};
  return {name:title,look:style,items:selected.map((t,i)=>({...make(t,"section-"+(i+1)),
    ...(["header","sidebar","footer"].includes(t)?{title}:{}),...(t==="footer"?{text:"© "+title}:{}),...profile[t]}))};
}

// Additional intent words for localized playground prompts. Keep the original for titles.
const intents={
 dashboard:"tablero|panel de control|painel|übersicht|tableau de bord|ダッシュボード|仪表盘|대시보드|dasbor|gösterge paneli|cruscotto|pulpit|bảng điều khiển|لوحة التحكم|डैशबोर्ड",
 sales:"ventas|vendas|verkäufe|ventes|売上|销售|매출|penjualan|satış|vendite|sprzedaż|verkoop|doanh số|مبيعات|बिक्री",
 settings:"ajustes|configuración|configurações|einstellungen|paramètres|設定|设置|설정|pengaturan|ayarlar|impostazioni|ustawienia|instellingen|cài đặt|إعدادات|सेटिंग",
 tasks:"tareas|tarefas|aufgaben|tâches|タスク|任务|작업|tugas|görev|attività|zadania|taken|nhiệm vụ|مهام|कार्य",
 pricing:"precios|preços|preise|tarifs|料金|价格|요금|harga|fiyat|prezzi|cennik|prijzen|bảng giá|أسعار|कीमत",
 contact:"contacto|contato|kontakt|お問い合わせ|联系|연락처|kontak|iletişim|contatti|liên hệ|اتصال|संपर्क",
 chart:"gráfico|diagramm|graphique|グラフ|图表|차트|grafik|grafico|wykres|grafiek|biểu đồ|رسم بياني|चार्ट",
 table:"tabla|tabela|tabelle|tableau de données|テーブル|表格|테이블|tabel|tablo|tabella|bảng dữ liệu|جدول|तालिका",
 finance:"finanzas|finanças|finanzen|finances|財務|财务|재무|keuangan|finans|finanza|finanse|financiën|tài chính|مالية|वित्त"
};
function expand(prompt){
 const q=prompt.toLowerCase();
 return [q,...Object.keys(intents).filter(k=>intents[k].split("|").some(w=>q.includes(w)))].join(" ");
}
