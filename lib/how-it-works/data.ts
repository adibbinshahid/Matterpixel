/**
 * Content for /how-it-works: the wizard's options and one illustrated flow
 * per problem. Pure data: the page reads it, nothing here runs anything.
 *
 * Text may carry tokens that swap per industry and channel:
 *   {customer} {customers} {booking} {bookings} {business} {staff}
 *   {service} {name} {sampleMessage} {slotCheck} {slotQuestion}
 *   {channel} (the visitor's chosen channel)
 * A capitalised token ({Customer}) capitalises the swapped word.
 *
 * How to add or replace a flow: see FLOWS at the bottom of this file.
 */

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type NodeType = "trigger" | "action" | "ai" | "if" | "switch" | "wait" | "error" | "human";

export type ToolId =
  | "n8n"
  | "claude"
  | "whatsapp"
  | "webform"
  | "gmail"
  | "sms"
  | "instagram"
  | "messenger"
  | "phone"
  | "gcal"
  | "gsheets"
  | "slack"
  | "crm"
  | "drive";

/** Where a node's cost is counted in the breakdown line. */
export type CostGroup = "Claude" | "n8n" | "Channel" | "Apps";

/** Icon keys; components/how-it-works/icons maps them to monoline icons. */
export type IconKey =
  | "workflow"
  | "sparkles"
  | "message"
  | "globe"
  | "mail"
  | "sms"
  | "camera"
  | "messages"
  | "phone"
  | "calendar"
  | "sheet"
  | "hash"
  | "users"
  | "file"
  | "webhook"
  | "reply"
  | "filter"
  | "edit"
  | "merge"
  | "code"
  | "noop"
  | "ban"
  | "tag"
  | "bell"
  | "send"
  | "task"
  | "brain"
  | "database";

export type Tool = { name: string; icon: IconKey; costGroup: CostGroup };

export type FlowNode = {
  id: string;
  type: NodeType;
  /** "channel" resolves to the visitor's first chosen channel's tool. */
  tool: ToolId | "channel";
  label: string;
  subtitle: string;
  /** Seconds the node takes to run (working time). Drives the timer and
   * every time total. Idle waiting is NOT in here: see waitSec. */
  durationSec: number;
  /** How long a Wait pauses the run (15 min, 1 day, a 5 s retry delay).
   * Shown on the node, never added to time totals: nobody is working
   * while it waits. */
  waitSec?: number;
  /** USD per run. Ignored when `costFrom` is "channel". */
  costUsd: number;
  /** Take the cost from config.channelFeeUsd for the chosen channel. */
  costFrom?: "channel";
  /** Count the cost under another group than the tool's own. */
  costGroup?: CostGroup;
  /** The n8n node type it is built with ("Merge", "AI Agent", "Code").
   * Shown under the label on the canvas. Defaults to the tool's name. */
  kind?: string;
  /** Icon override, for n8n's own nodes that aren't a tool. */
  icon?: IconKey;
  /** Sub-nodes attached under an AI node (model, memory, parser), drawn
   * the way n8n hangs them under an AI Agent. */
  subs?: string[];
  /** Grid position on desktop: column, row. Fractions are fine. */
  x: number;
  y: number;
  /** Execution-log line once the node finishes. Defaults to the label. */
  log?: string;
  /** Sample output shown as JSON. Illustrative, never real data. */
  output?: Record<string, unknown>;
};

export type FlowEdge = {
  from: string;
  to: string;
  /** Branch name on an IF/Switch (or error) output, e.g. "yes", "no". */
  branch?: string;
  /** Draw as a loop back to an earlier node. */
  loop?: boolean;
  /** A side output: runs alongside, the main path carries on from `from`. */
  side?: boolean;
  /** Wraps from the end of the top band to the start of the next one. */
  wrap?: boolean;
};

/**
 * One way a run can go. `choices` lists, per branching node, the branch to
 * take on each visit in order (the last one repeats). A node without a
 * choice follows its first outgoing edge.
 */
export type Scenario = {
  id: string;
  label: string;
  choices: Record<string, string[]>;
};

/** One hands-on task done by hand. Working minutes only: time spent
 * waiting (for a reply, until the day before) is never counted. */
export type ManualStep = { label: string; minutes: number };

export type Flow = {
  problem: ProblemId;
  /** "draft" = scaffold waiting for final content. */
  status: "ready" | "draft";
  nodes: FlowNode[];
  edges: FlowEdge[];
  scenarios: Scenario[];
  /** The node at which the customer hears back (automated wait time). */
  firstResponseNodeId?: string;
  manualSteps: ManualStep[];
  /** How long the customer typically waits when this is done by hand. */
  manualCustomerWaitMinutes: number;
};

/* ------------------------------------------------------------------ */
/* Tools                                                               */
/* ------------------------------------------------------------------ */

export const tools: Record<ToolId, Tool> = {
  n8n: { name: "n8n", icon: "workflow", costGroup: "n8n" },
  claude: { name: "Claude API", icon: "sparkles", costGroup: "Claude" },
  whatsapp: { name: "WhatsApp Business API", icon: "message", costGroup: "Channel" },
  webform: { name: "Website form", icon: "globe", costGroup: "Channel" },
  gmail: { name: "Gmail", icon: "mail", costGroup: "Channel" },
  sms: { name: "Twilio SMS", icon: "sms", costGroup: "Channel" },
  instagram: { name: "Instagram DM", icon: "camera", costGroup: "Channel" },
  messenger: { name: "Messenger", icon: "messages", costGroup: "Channel" },
  phone: { name: "Missed call", icon: "phone", costGroup: "Channel" },
  gcal: { name: "Google Calendar", icon: "calendar", costGroup: "Apps" },
  gsheets: { name: "Google Sheets", icon: "sheet", costGroup: "Apps" },
  slack: { name: "Slack", icon: "hash", costGroup: "Apps" },
  crm: { name: "HubSpot CRM", icon: "users", costGroup: "Apps" },
  drive: { name: "Google Drive", icon: "file", costGroup: "Apps" },
};

/* ------------------------------------------------------------------ */
/* Wizard options                                                      */
/* ------------------------------------------------------------------ */

export type ChannelId = "whatsapp" | "webform" | "email" | "sms" | "instagram" | "messenger" | "phone";

export const channels: { id: ChannelId; label: string; tool: ToolId }[] = [
  { id: "whatsapp", label: "WhatsApp", tool: "whatsapp" },
  { id: "webform", label: "Website form", tool: "webform" },
  { id: "email", label: "Email", tool: "gmail" },
  { id: "instagram", label: "Instagram DMs", tool: "instagram" },
  { id: "messenger", label: "Facebook Messenger", tool: "messenger" },
  { id: "sms", label: "SMS", tool: "sms" },
  { id: "phone", label: "Phone calls", tool: "phone" },
];

export type IndustryLabels = {
  customer: string;
  customers: string;
  booking: string;
  bookings: string;
  business: string;
  staff: string;
  service: string;
  name: string;
  sampleMessage: string;
  slotCheck: string;
  slotQuestion: string;
};

export type IndustryId = "clinic" | "restaurant" | "real-estate" | "professional" | "ecommerce" | "home-services";

export const industries: { id: IndustryId; label: string; blurb: string; labels: IndustryLabels }[] = [
  {
    id: "clinic",
    label: "Clinic or dental practice",
    blurb: "Patients, appointments, reminders",
    labels: {
      customer: "patient",
      customers: "patients",
      booking: "appointment",
      bookings: "appointments",
      business: "clinic",
      staff: "front desk",
      service: "check-up",
      name: "Sam",
      sampleMessage: "Hi, do you have anything for a check-up this week?",
      slotCheck: "Check free appointments",
      slotQuestion: "Slot free?",
    },
  },
  {
    id: "restaurant",
    label: "Restaurant or café",
    blurb: "Guests, tables, orders",
    labels: {
      customer: "guest",
      customers: "guests",
      booking: "table",
      bookings: "tables",
      business: "restaurant",
      staff: "host team",
      service: "table for four",
      name: "Maya",
      sampleMessage: "Hi! Any table for 4 on Friday around 8?",
      slotCheck: "Check free tables",
      slotQuestion: "Table free?",
    },
  },
  {
    id: "real-estate",
    label: "Real estate agency",
    blurb: "Buyers, viewings, listings",
    labels: {
      customer: "buyer",
      customers: "buyers",
      booking: "viewing",
      bookings: "viewings",
      business: "agency",
      staff: "agents",
      service: "2-bed flat viewing",
      name: "Jordan",
      sampleMessage: "Is the 2-bed on Park Road still available to view?",
      slotCheck: "Check viewing slots",
      slotQuestion: "Slot free?",
    },
  },
  {
    id: "professional",
    label: "Law, accounting or consulting",
    blurb: "Clients, consultations, documents",
    labels: {
      customer: "client",
      customers: "clients",
      booking: "consultation",
      bookings: "consultations",
      business: "firm",
      staff: "team",
      service: "tax consultation",
      name: "Alex",
      sampleMessage: "Hi, I need help with my company tax return this quarter.",
      slotCheck: "Check consultation slots",
      slotQuestion: "Slot free?",
    },
  },
  {
    id: "ecommerce",
    label: "Online store",
    blurb: "Customers, orders, support",
    labels: {
      customer: "customer",
      customers: "customers",
      booking: "order",
      bookings: "orders",
      business: "store",
      staff: "support team",
      service: "size exchange",
      name: "Riya",
      sampleMessage: "Can I swap my order #4821 for a size M?",
      slotCheck: "Check stock",
      slotQuestion: "In stock?",
    },
  },
  {
    id: "home-services",
    label: "Home services or trades",
    blurb: "Customers, jobs, call-outs",
    labels: {
      customer: "customer",
      customers: "customers",
      booking: "job",
      bookings: "jobs",
      business: "business",
      staff: "office",
      service: "boiler repair",
      name: "Chris",
      sampleMessage: "My boiler stopped working. Can someone come tomorrow?",
      slotCheck: "Check free job slots",
      slotQuestion: "Slot free?",
    },
  },
];

export type ProblemId = "lead-reply" | "booking" | "doc-to-data" | "email-triage" | "weekly-report" | "follow-up-crm";

export const problems: {
  id: ProblemId;
  label: string;
  blurb: string;
  /** One item of work, for "per lead" style labels. */
  unit: string;
  units: string;
  /** Wizard step 4 question. */
  volumeQuestion: string;
}[] = [
  {
    id: "lead-reply",
    label: "Replying to new enquiries",
    blurb: "Every {customer} message gets an answer in seconds.",
    unit: "lead",
    units: "leads",
    volumeQuestion: "How many new enquiries come in per week?",
  },
  {
    id: "booking",
    label: "Booking and reminders",
    blurb: "{Bookings} confirmed and reminded without the back-and-forth.",
    unit: "booking",
    units: "bookings",
    volumeQuestion: "How many {bookings} do you take per week?",
  },
  {
    id: "doc-to-data",
    label: "Documents into data",
    blurb: "Invoices, forms and PDFs read straight into a sheet.",
    unit: "document",
    units: "documents",
    volumeQuestion: "How many documents do you handle per week?",
  },
  {
    id: "email-triage",
    label: "Sorting the inbox",
    blurb: "Emails sorted, labelled and routed to the right person.",
    unit: "email",
    units: "emails",
    volumeQuestion: "How many emails need sorting per week?",
  },
  {
    id: "weekly-report",
    label: "Weekly reporting",
    blurb: "Numbers pulled and summarised every Monday, by itself.",
    unit: "report",
    units: "reports",
    volumeQuestion: "How many reports do you put together per week?",
  },
  {
    id: "follow-up-crm",
    label: "Follow-ups and CRM updates",
    blurb: "Quotes chased and the CRM kept current.",
    unit: "follow-up",
    units: "follow-ups",
    volumeQuestion: "How many follow-ups do you send per week?",
  },
];

/* ------------------------------------------------------------------ */
/* Token fill                                                          */
/* ------------------------------------------------------------------ */

export type FillContext = { labels: IndustryLabels; channel: string };

/** Swap {tokens} for the industry's words. Unknown tokens stay as typed. */
export function fill(text: string, ctx: FillContext): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => {
    const lower = key.charAt(0).toLowerCase() + key.slice(1);
    const value = lower === "channel" ? ctx.channel : (ctx.labels as Record<string, string>)[lower];
    if (value === undefined) return match;
    return key === lower ? value : value.charAt(0).toUpperCase() + value.slice(1);
  });
}

/** fill() through every string in a sample-output object. */
export function fillDeep<T>(value: T, ctx: FillContext): T {
  if (typeof value === "string") return fill(value, ctx) as T;
  if (Array.isArray(value)) return value.map((v) => fillDeep(v, ctx)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillDeep(v, ctx)])) as T;
  }
  return value;
}

/* ------------------------------------------------------------------ */
/* Flows                                                               */
/* ------------------------------------------------------------------ */

/**
 * A. Lead reply: the reference flow, fully built, node for node the way it
 * is built in n8n. Each node's `kind` is the n8n node it uses.
 *
 * Two bands on desktop. Top: take the message in safely (acknowledge the
 * webhook, drop status callbacks and redeliveries, honour opt-outs) and
 * find or create the contact. A wire wraps to the bottom band: read the
 * message with Claude, route it, prepare the answer per branch, write and
 * check the reply, send with retries, log.
 *
 * Decision points: message or status · opted out · known contact · Claude
 * call ok/error · intent (book/question/complaint/spam) · slot (free/not
 * yet/3rd miss) · manager approves · reply check · delivery ok/error ·
 * retry or give up.
 */
const leadReply: Flow = {
  problem: "lead-reply",
  status: "ready",
  firstResponseNodeId: "send",
  nodes: [
    /* ---- Band A: intake ---- */
    { id: "trigger", type: "trigger", tool: "channel", kind: "Webhook", icon: "webhook", label: "New {customer} message", subtitle: "Meta calls our webhook the moment it lands", durationSec: 0.1, costUsd: 0.003, costGroup: "n8n", x: 0, y: 1.15, log: "Webhook received a {channel} event", output: { object: "whatsapp_business_account", from: "{name}", text: "{sampleMessage}", timestamp: "09:41:07" } },
    { id: "respond", type: "action", tool: "n8n", kind: "Respond to Webhook", icon: "reply", label: "Acknowledge (200)", subtitle: "Answer Meta at once so it doesn't resend", durationSec: 0.05, costUsd: 0, x: 0, y: 0, log: "Returned 200 OK to the webhook", output: { statusCode: 200 } },
    { id: "isMsg", type: "if", tool: "n8n", kind: "If", label: "A message, not a status?", subtitle: "Delivery and read receipts arrive here too", durationSec: 0.01, costUsd: 0, x: 1, y: 1.15, log: "Checked the event type" },
    { id: "ignore", type: "action", tool: "n8n", kind: "No Operation", icon: "noop", label: "Ignore status update", subtitle: "Receipts need no reply", durationSec: 0, costUsd: 0, x: 1, y: 2.3, log: "Status callback, stopped here", output: { ignored: "status: read" } },
    { id: "dedupe", type: "action", tool: "n8n", kind: "Remove Duplicates", icon: "filter", label: "Skip repeats", subtitle: "Webhooks can be delivered twice", durationSec: 0.02, costUsd: 0, x: 2, y: 1.15, log: "Checked message id against past runs", output: { messageId: "wamid.HBgM…A1", seenBefore: false } },
    { id: "clean", type: "action", tool: "n8n", kind: "Edit Fields (Set)", icon: "edit", label: "Tidy the fields", subtitle: "Phone, name, text, channel in one shape", durationSec: 0.01, costUsd: 0, x: 3, y: 1.15, log: "Normalised the payload", output: { phone: "+1 •••• 0142", name: "{name}", text: "{sampleMessage}", channel: "{channel}" } },
    { id: "markRead", type: "action", tool: "channel", kind: "HTTP Request", icon: "send", label: "Mark as read", subtitle: "Blue ticks, so they know it arrived", durationSec: 0.3, costUsd: 0, x: 3, y: 0, log: "Marked the message as read", output: { status: "read", success: true } },
    { id: "optOut", type: "if", tool: "n8n", kind: "If", label: "Asked to stop?", subtitle: "STOP or unsubscribe in the text", durationSec: 0.01, costUsd: 0, x: 4, y: 1.15, log: "Checked for an opt-out" },
    { id: "unsubscribe", type: "action", tool: "crm", kind: "HubSpot", icon: "ban", label: "Unsubscribe", subtitle: "Opt-out saved, no more messages", durationSec: 0.4, costUsd: 0, x: 4, y: 2.3, log: "Contact marked as opted out", output: { contact: "{name}", marketingStatus: "unsubscribed" } },
    { id: "find", type: "action", tool: "crm", kind: "HubSpot", label: "Find contact", subtitle: "Search the CRM by phone", durationSec: 0.4, costUsd: 0, x: 5, y: 1.15, log: "Searched CRM for the sender", output: { query: "+1 •••• 0142", total: 1 } },
    { id: "known", type: "if", tool: "n8n", kind: "If", label: "Known {customer}?", subtitle: "Contact found in the CRM", durationSec: 0.01, costUsd: 0, x: 6, y: 1.15, log: "Checked if the contact exists" },
    { id: "history", type: "action", tool: "crm", kind: "HubSpot", label: "Get past chats", subtitle: "Last messages and {bookings}", durationSec: 0.5, costUsd: 0, x: 7, y: 0, log: "Loaded past conversations", output: { contact: "{name}", lastVisit: "4 months ago", notes: "prefers mornings" } },
    { id: "create", type: "action", tool: "crm", kind: "HubSpot", label: "Create contact", subtitle: "New {customer} saved as a lead", durationSec: 0.5, costUsd: 0, x: 7, y: 2.3, log: "Created a new contact", output: { contact: "{name}", lifecycleStage: "lead", source: "{channel}" } },
    { id: "merge1", type: "action", tool: "n8n", kind: "Merge", icon: "merge", label: "Merge", subtitle: "Either path continues with the contact", durationSec: 0.01, costUsd: 0, x: 8, y: 1.15, log: "Joined contact data to the message" },

    /* ---- Band B: understand, prepare, reply ---- */
    { id: "read", type: "ai", tool: "claude", kind: "AI Agent", label: "Read the message", subtitle: "Intent, urgency and details as JSON", subs: ["Claude model", "Output parser"], durationSec: 1.3, costUsd: 0.005, x: 0, y: 4.65, log: "Classified intent and extracted details", output: { intent: "booking", service: "{service}", urgency: "this week", language: "en", confidence: 0.94 } },
    { id: "readRetry", type: "error", tool: "n8n", kind: "Wait", label: "API busy: wait 2 s", subtitle: "Claude overloaded (529), try again", durationSec: 0.01, waitSec: 2, costUsd: 0, x: 1, y: 3.6, log: "Claude API overloaded (529), retrying in 2 s", output: { error: "overloaded_error", status: 529, next: "retry in 2 s" } },
    { id: "route", type: "switch", tool: "n8n", kind: "Switch", label: "What do they need?", subtitle: "Book, question, complaint or spam", durationSec: 0.01, costUsd: 0, x: 2, y: 4.65, log: "Routed by intent" },
    { id: "calendar", type: "action", tool: "gcal", kind: "Google Calendar", label: "{slotCheck}", subtitle: "Next 7 days, opening hours only", durationSec: 0.8, costUsd: 0, x: 3, y: 3.6, log: "Got free/busy for the next 7 days", output: { timeMin: "today", timeMax: "+7 days", busy: 23 } },
    { id: "pick", type: "action", tool: "n8n", kind: "Code", icon: "code", label: "Pick 3 best slots", subtitle: "Matches their preferences and notes", durationSec: 0.02, costUsd: 0, x: 4, y: 3.6, log: "Picked the best matching slots", output: { slots: ["Thu 10:30", "Fri 09:15", "Fri 11:00"] } },
    { id: "slot", type: "switch", tool: "n8n", kind: "Switch", label: "{slotQuestion}", subtitle: "Free, not yet, or 3rd miss", durationSec: 0.01, costUsd: 0, x: 5, y: 3.6, log: "Checked for a match" },
    { id: "wait", type: "wait", tool: "n8n", kind: "Wait", label: "Wait 15 min", subtitle: "Then re-check for a cancellation", durationSec: 0.01, waitSec: 900, costUsd: 0, x: 4, y: 4.65, log: "Nothing free yet, waiting 15 min to re-check", output: { resume: "after 15 min", attempt: 1 } },
    { id: "waitlist", type: "action", tool: "gsheets", kind: "Google Sheets", label: "Add to waitlist", subtitle: "After 3 checks with nothing free", durationSec: 0.4, costUsd: 0, x: 6, y: 3.6, log: "No slot after 3 checks, added to waitlist", output: { sheet: "Waitlist", row: 38, wants: "{service}" } },
    { id: "faq", type: "action", tool: "gsheets", kind: "Google Sheets", label: "Look up answers", subtitle: "Your FAQ, prices and policies", durationSec: 0.5, costUsd: 0, x: 4, y: 5.75, log: "Pulled matching FAQ and price rows", output: { rows: 3, topic: "{service}", price: "from $60" } },
    { id: "spam", type: "action", tool: "crm", kind: "HubSpot", icon: "tag", label: "Mark as spam", subtitle: "Tagged, no reply sent", durationSec: 0.3, costUsd: 0, x: 2, y: 5.75, log: "Tagged as spam, no reply", output: { contact: "{name}", tag: "spam" } },
    { id: "approve", type: "human", tool: "slack", kind: "Slack: Send and Wait", label: "Manager approves", subtitle: "Summary and draft reply sent to Slack", durationSec: 180, costUsd: 0, x: 3, y: 6.85, log: "Complaint sent to {staff} for approval", output: { channel: "#{business}-complaints", response: "approved", by: "{staff}" } },
    { id: "approved", type: "if", tool: "n8n", kind: "If", label: "Approved?", subtitle: "Send as is, or a person takes over", durationSec: 0.01, costUsd: 0, x: 4, y: 6.85, log: "Read the manager's answer" },
    { id: "staffTask", type: "action", tool: "crm", kind: "HubSpot", icon: "task", label: "Task for {staff}", subtitle: "A person replies personally", durationSec: 0.4, costUsd: 0, x: 5, y: 6.85, log: "Created a follow-up task for {staff}", output: { task: "Call {name} back today", owner: "{staff}" } },
    { id: "merge2", type: "action", tool: "n8n", kind: "Merge", icon: "merge", label: "Merge", subtitle: "Slots or answers, whichever ran", durationSec: 0.01, costUsd: 0, x: 7, y: 4.65, log: "Joined the prepared context" },
    { id: "write", type: "ai", tool: "claude", kind: "AI Agent", label: "Write the reply", subtitle: "In your tone, only real options", subs: ["Claude model", "Chat memory"], durationSec: 1.6, costUsd: 0.007, x: 8, y: 4.65, log: "Drafted reply in house tone", output: { reply: "Hi {name}! We can do Thu 10:30 or Fri 09:15 for your {service}. Which suits you?" } },
    { id: "check", type: "ai", tool: "claude", kind: "Basic LLM Chain", label: "Check the reply", subtitle: "Facts match the data, tone on brand", subs: ["Claude model"], durationSec: 0.9, costUsd: 0.003, x: 9, y: 4.65, log: "Checked reply against calendar and FAQ data", output: { factsMatch: true, tone: "on brand", issues: [] } },
    { id: "ok", type: "if", tool: "n8n", kind: "If", label: "Reply OK?", subtitle: "Pass, or send back to rewrite", durationSec: 0.01, costUsd: 0, x: 10, y: 4.65, log: "Checked the review result" },
    { id: "send", type: "action", tool: "channel", label: "Send the reply", subtitle: "Same channel they wrote on", durationSec: 0.6, costUsd: 0, costFrom: "channel", x: 11, y: 4.65, log: "Reply delivered on {channel}", output: { messages: [{ id: "wamid.HBgM…F2", message_status: "accepted" }] } },
    { id: "sendRetry", type: "error", tool: "n8n", kind: "Wait", label: "Failed: wait 5 s", subtitle: "Retry once, then alert the owner", durationSec: 0.01, waitSec: 5, costUsd: 0, x: 11, y: 5.75, log: "Channel timed out, retrying in 5 s", output: { error: "ETIMEDOUT", next: "retry in 5 s" } },
    { id: "alert", type: "action", tool: "slack", kind: "Slack", icon: "bell", label: "Alert the owner", subtitle: "Failed twice: reply by hand", durationSec: 0.4, costUsd: 0, x: 12, y: 5.75, log: "Owner alerted on Slack: reply needed", output: { channel: "#alerts", text: "Couldn't reach {name}, please reply by hand" } },
    { id: "update", type: "action", tool: "crm", kind: "HubSpot", label: "Update the deal", subtitle: "Stage, intent and reply logged", durationSec: 0.4, costUsd: 0, x: 12, y: 4.65, log: "Deal stage and conversation saved", output: { contact: "{name}", dealstage: "replied", nextStep: "await answer" } },
    { id: "log", type: "action", tool: "gsheets", kind: "Google Sheets", label: "Log the run", subtitle: "One row per enquiry, for reporting", durationSec: 0.3, costUsd: 0, x: 12, y: 3.6, log: "Run logged for the weekly report", output: { sheet: "Enquiries", row: 412 } },
  ],
  edges: [
    { from: "trigger", to: "respond", side: true },
    { from: "trigger", to: "isMsg" },
    { from: "isMsg", to: "dedupe", branch: "message" },
    { from: "isMsg", to: "ignore", branch: "status" },
    { from: "dedupe", to: "clean" },
    { from: "clean", to: "markRead", side: true },
    { from: "clean", to: "optOut" },
    { from: "optOut", to: "find", branch: "no" },
    { from: "optOut", to: "unsubscribe", branch: "stop" },
    { from: "find", to: "known" },
    { from: "known", to: "history", branch: "yes" },
    { from: "known", to: "create", branch: "new" },
    { from: "history", to: "merge1" },
    { from: "create", to: "merge1" },
    { from: "merge1", to: "read", wrap: true },
    { from: "read", to: "route", branch: "ok" },
    { from: "read", to: "readRetry", branch: "error" },
    { from: "readRetry", to: "read", loop: true },
    { from: "route", to: "calendar", branch: "book" },
    { from: "route", to: "faq", branch: "question" },
    { from: "route", to: "approve", branch: "complaint" },
    { from: "route", to: "spam", branch: "spam" },
    { from: "calendar", to: "pick" },
    { from: "pick", to: "slot" },
    { from: "slot", to: "merge2", branch: "free" },
    { from: "slot", to: "wait", branch: "not yet" },
    { from: "slot", to: "waitlist", branch: "3rd miss" },
    { from: "wait", to: "calendar", loop: true },
    { from: "waitlist", to: "merge2" },
    { from: "faq", to: "merge2" },
    { from: "approve", to: "approved" },
    { from: "approved", to: "send", branch: "yes" },
    { from: "approved", to: "staffTask", branch: "no" },
    { from: "merge2", to: "write" },
    { from: "write", to: "check" },
    { from: "check", to: "ok" },
    { from: "ok", to: "send", branch: "pass" },
    { from: "ok", to: "write", branch: "fix", loop: true },
    { from: "send", to: "update", branch: "sent" },
    { from: "send", to: "sendRetry", branch: "error" },
    { from: "sendRetry", to: "send", branch: "retry", loop: true },
    { from: "sendRetry", to: "alert", branch: "give up" },
    { from: "alert", to: "update" },
    { from: "update", to: "log", side: true },
  ],
  scenarios: [
    { id: "new-free", label: "New {customer}, slot free", choices: { known: ["new"], route: ["book"], slot: ["free"] } },
    { id: "question", label: "Returning {customer} asks a price", choices: { known: ["yes"], route: ["question"] } },
    { id: "recheck", label: "No slot yet: wait and re-check", choices: { known: ["yes"], route: ["book"], slot: ["not yet", "free"] } },
    { id: "complaint", label: "Complaint: manager approves the reply", choices: { known: ["yes"], route: ["complaint"], approved: ["yes"] } },
    { id: "retry-rewrite", label: "API busy, then the reply fails its check", choices: { known: ["new"], read: ["error", "ok"], route: ["question"], ok: ["fix", "pass"] } },
    { id: "waitlist", label: "Fully booked: waitlist after 3 checks", choices: { known: ["new"], route: ["book"], slot: ["not yet", "not yet", "3rd miss"] } },
    { id: "delivery", label: "Delivery fails once: retry", choices: { known: ["yes"], route: ["question"], send: ["error", "sent"], sendRetry: ["retry"] } },
    { id: "takeover", label: "Complaint: manager takes over", choices: { known: ["yes"], route: ["complaint"], approved: ["no"] } },
    { id: "gave-up", label: "Delivery fails twice: owner alerted", choices: { known: ["yes"], route: ["question"], send: ["error", "error"], sendRetry: ["retry", "give up"] } },
    { id: "status", label: "Read receipt arrives: ignored", choices: { isMsg: ["status"] } },
    { id: "optout", label: "{Customer} texts STOP: unsubscribed", choices: { optOut: ["stop"] } },
    { id: "spam", label: "Spam message: tagged, no reply", choices: { known: ["new"], route: ["spam"] } },
  ],
  manualSteps: [
    { label: "Notice the message between other tasks", minutes: 2 },
    { label: "Read it and work out what they want", minutes: 2 },
    { label: "Look them up and check past chats", minutes: 2 },
    { label: "Check the calendar or price list", minutes: 3 },
    { label: "Type and send a reply", minutes: 4 },
    { label: "Update the CRM and the log", minutes: 3 },
  ],
  manualCustomerWaitMinutes: 90,
};

/* --- Scaffolds: B to F. Valid, runnable, waiting for final content. --- */

const booking: Flow = {
  problem: "booking",
  status: "draft",
  firstResponseNodeId: "confirm",
  nodes: [
    { id: "trigger", type: "trigger", tool: "channel", label: "{Booking} request", subtitle: "TODO: final copy", durationSec: 0.2, costUsd: 0.003, costGroup: "n8n", x: 0, y: 1 },
    { id: "extract", type: "ai", tool: "claude", label: "Pull out date and time", subtitle: "TODO", durationSec: 1.2, costUsd: 0.004, x: 1, y: 1 },
    { id: "check", type: "action", tool: "gcal", label: "{slotCheck}", subtitle: "TODO", durationSec: 0.8, costUsd: 0, x: 2, y: 1 },
    { id: "free", type: "if", tool: "n8n", label: "{slotQuestion}", subtitle: "TODO", durationSec: 0.05, costUsd: 0, x: 3, y: 1 },
    { id: "alt", type: "ai", tool: "claude", label: "Offer 3 alternatives", subtitle: "TODO", durationSec: 1.4, costUsd: 0.005, x: 4, y: 2 },
    { id: "create", type: "action", tool: "gcal", label: "Create the {booking}", subtitle: "TODO", durationSec: 0.6, costUsd: 0, x: 4, y: 0 },
    { id: "confirm", type: "action", tool: "channel", label: "Send confirmation", subtitle: "TODO", durationSec: 0.6, costUsd: 0, costFrom: "channel", x: 5, y: 1 },
    { id: "wait", type: "wait", tool: "n8n", label: "Wait until day before", subtitle: "TODO", durationSec: 0.01, waitSec: 86400, costUsd: 0, x: 6, y: 1 },
    { id: "remind", type: "action", tool: "channel", label: "Send reminder", subtitle: "TODO", durationSec: 0.6, costUsd: 0, costFrom: "channel", x: 7, y: 1 },
  ],
  edges: [
    { from: "trigger", to: "extract" },
    { from: "extract", to: "check" },
    { from: "check", to: "free" },
    { from: "free", to: "create", branch: "yes" },
    { from: "free", to: "alt", branch: "no" },
    { from: "create", to: "confirm" },
    { from: "alt", to: "confirm" },
    { from: "confirm", to: "wait" },
    { from: "wait", to: "remind" },
  ],
  scenarios: [
    { id: "free", label: "Slot free", choices: { free: ["yes"] } },
    { id: "busy", label: "Fully booked", choices: { free: ["no"] } },
  ],
  manualSteps: [
    { label: "TODO: read the request", minutes: 2 },
    { label: "TODO: check the calendar", minutes: 3 },
    { label: "TODO: confirm and remind", minutes: 5 },
  ],
  manualCustomerWaitMinutes: 60,
};

const docToData: Flow = {
  problem: "doc-to-data",
  status: "draft",
  nodes: [
    { id: "trigger", type: "trigger", tool: "gmail", label: "Document arrives", subtitle: "TODO", durationSec: 0.3, costUsd: 0.003, costGroup: "n8n", x: 0, y: 1 },
    { id: "read", type: "ai", tool: "claude", label: "Read the document", subtitle: "TODO", durationSec: 3.5, costUsd: 0.02, x: 1, y: 1 },
    { id: "sure", type: "if", tool: "n8n", label: "All fields clear?", subtitle: "TODO", durationSec: 0.05, costUsd: 0, x: 2, y: 1 },
    { id: "human", type: "human", tool: "slack", label: "{Staff} checks fields", subtitle: "TODO", durationSec: 60, costUsd: 0, x: 3, y: 2 },
    { id: "row", type: "action", tool: "gsheets", label: "Add a row", subtitle: "TODO", durationSec: 0.5, costUsd: 0, x: 4, y: 1 },
    { id: "file", type: "action", tool: "drive", label: "File the original", subtitle: "TODO", durationSec: 0.6, costUsd: 0, x: 5, y: 1 },
  ],
  edges: [
    { from: "trigger", to: "read" },
    { from: "read", to: "sure" },
    { from: "sure", to: "row", branch: "yes" },
    { from: "sure", to: "human", branch: "no" },
    { from: "human", to: "row" },
    { from: "row", to: "file" },
  ],
  scenarios: [
    { id: "clear", label: "Clean document", choices: { sure: ["yes"] } },
    { id: "unclear", label: "Unclear field", choices: { sure: ["no"] } },
  ],
  manualSteps: [
    { label: "TODO: open and read", minutes: 3 },
    { label: "TODO: type into the sheet", minutes: 6 },
    { label: "TODO: file it", minutes: 1 },
  ],
  manualCustomerWaitMinutes: 0,
};

const emailTriage: Flow = {
  problem: "email-triage",
  status: "draft",
  nodes: [
    { id: "trigger", type: "trigger", tool: "gmail", label: "New email", subtitle: "TODO", durationSec: 0.3, costUsd: 0.003, costGroup: "n8n", x: 0, y: 1 },
    { id: "classify", type: "ai", tool: "claude", label: "Sort and summarise", subtitle: "TODO", durationSec: 1.4, costUsd: 0.005, x: 1, y: 1 },
    { id: "route", type: "switch", tool: "n8n", label: "Which pile?", subtitle: "TODO", durationSec: 0.05, costUsd: 0, x: 2, y: 1 },
    { id: "urgent", type: "action", tool: "slack", label: "Alert {staff}", subtitle: "TODO", durationSec: 0.4, costUsd: 0, x: 3, y: 0 },
    { id: "sales", type: "action", tool: "crm", label: "Create a deal", subtitle: "TODO", durationSec: 0.5, costUsd: 0, x: 3, y: 1 },
    { id: "label", type: "action", tool: "gmail", label: "Label and archive", subtitle: "TODO", durationSec: 0.3, costUsd: 0, x: 3, y: 2 },
  ],
  edges: [
    { from: "trigger", to: "classify" },
    { from: "classify", to: "route" },
    { from: "route", to: "urgent", branch: "urgent" },
    { from: "route", to: "sales", branch: "sales" },
    { from: "route", to: "label", branch: "other" },
  ],
  scenarios: [
    { id: "urgent", label: "Urgent", choices: { route: ["urgent"] } },
    { id: "sales", label: "Sales enquiry", choices: { route: ["sales"] } },
    { id: "other", label: "Newsletter", choices: { route: ["other"] } },
  ],
  manualSteps: [
    { label: "TODO: open and read", minutes: 1.5 },
    { label: "TODO: decide and forward", minutes: 1.5 },
  ],
  manualCustomerWaitMinutes: 240,
};

const weeklyReport: Flow = {
  problem: "weekly-report",
  status: "draft",
  nodes: [
    { id: "trigger", type: "trigger", tool: "n8n", label: "Every Monday 8:00", subtitle: "TODO", durationSec: 0.1, costUsd: 0.003, x: 0, y: 1 },
    { id: "pull", type: "action", tool: "gsheets", label: "Pull last week's numbers", subtitle: "TODO", durationSec: 1.5, costUsd: 0, x: 1, y: 1 },
    { id: "crm", type: "action", tool: "crm", label: "Pull pipeline", subtitle: "TODO", durationSec: 1.2, costUsd: 0, x: 2, y: 1 },
    { id: "write", type: "ai", tool: "claude", label: "Write the summary", subtitle: "TODO", durationSec: 6, costUsd: 0.03, x: 3, y: 1 },
    { id: "send", type: "action", tool: "gmail", label: "Email the team", subtitle: "TODO", durationSec: 0.5, costUsd: 0, x: 4, y: 1 },
  ],
  edges: [
    { from: "trigger", to: "pull" },
    { from: "pull", to: "crm" },
    { from: "crm", to: "write" },
    { from: "write", to: "send" },
  ],
  scenarios: [{ id: "normal", label: "Normal week", choices: {} }],
  manualSteps: [
    { label: "TODO: export the data", minutes: 30 },
    { label: "TODO: build the summary", minutes: 60 },
    { label: "TODO: send it round", minutes: 10 },
  ],
  manualCustomerWaitMinutes: 0,
};

const followUpCrm: Flow = {
  problem: "follow-up-crm",
  status: "draft",
  nodes: [
    { id: "trigger", type: "trigger", tool: "crm", label: "Quote sent", subtitle: "TODO", durationSec: 0.2, costUsd: 0.003, costGroup: "n8n", x: 0, y: 1 },
    { id: "wait", type: "wait", tool: "n8n", label: "Wait 2 days", subtitle: "TODO", durationSec: 0.01, waitSec: 172800, costUsd: 0, x: 1, y: 1 },
    { id: "replied", type: "if", tool: "n8n", label: "Replied?", subtitle: "TODO", durationSec: 0.05, costUsd: 0, x: 2, y: 1 },
    { id: "write", type: "ai", tool: "claude", label: "Write a follow-up", subtitle: "TODO", durationSec: 1.5, costUsd: 0.006, x: 3, y: 2 },
    { id: "send", type: "action", tool: "channel", label: "Send follow-up", subtitle: "TODO", durationSec: 0.6, costUsd: 0, costFrom: "channel", x: 4, y: 2 },
    { id: "update", type: "action", tool: "crm", label: "Update the deal", subtitle: "TODO", durationSec: 0.4, costUsd: 0, x: 4, y: 0 },
  ],
  edges: [
    { from: "trigger", to: "wait" },
    { from: "wait", to: "replied" },
    { from: "replied", to: "update", branch: "yes" },
    { from: "replied", to: "write", branch: "no" },
    { from: "write", to: "send" },
    { from: "send", to: "wait", loop: true },
  ],
  scenarios: [
    { id: "replied", label: "They replied", choices: { replied: ["yes"] } },
    { id: "chase", label: "Needs a nudge", choices: { replied: ["no", "yes"] } },
  ],
  manualSteps: [
    { label: "TODO: remember to chase", minutes: 2 },
    { label: "TODO: write the follow-up", minutes: 4 },
    { label: "TODO: update the CRM", minutes: 3 },
  ],
  manualCustomerWaitMinutes: 0,
};

/**
 * Every flow, keyed by problem.
 *
 * To add or replace one:
 * 1. Write a `Flow` like `leadReply` above: nodes with grid x/y, edges
 *    (branch names on IF/Switch outputs, `loop: true` for a wire back).
 * 2. List scenarios: per branching node, the branch for each visit.
 * 3. Add manualSteps and manualCustomerWaitMinutes, set status "ready".
 * 4. Register it here. New problem? Add it to `problems` too.
 */
export const flows: Record<ProblemId, Flow> = {
  "lead-reply": leadReply,
  booking,
  "doc-to-data": docToData,
  "email-triage": emailTriage,
  "weekly-report": weeklyReport,
  "follow-up-crm": followUpCrm,
};
