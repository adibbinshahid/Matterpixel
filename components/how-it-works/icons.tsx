import {
  Ban,
  Bell,
  Brain,
  CircleSlash,
  ClipboardList,
  Code,
  Database,
  ListFilter,
  Merge,
  PencilLine,
  Reply,
  Send,
  Tag,
  Webhook,
  Camera,
  CalendarDays,
  FileSpreadsheet,
  FileText,
  GitBranch,
  Globe,
  Hash,
  Mail,
  MessageCircle,
  MessagesSquare,
  PhoneMissed,
  Smartphone,
  Sparkles,
  Split,
  Timer,
  TriangleAlert,
  UserCheck,
  Users,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { IconKey, NodeType } from "@/lib/how-it-works/data";

/**
 * Generic monoline icons standing in for each tool. Deliberately not the
 * tools' own logos: the page notes that logos and names belong to their
 * owners, and draws none of them.
 */
export const toolIcons: Record<IconKey, LucideIcon> = {
  workflow: Workflow,
  sparkles: Sparkles,
  message: MessageCircle,
  globe: Globe,
  mail: Mail,
  sms: Smartphone,
  camera: Camera,
  messages: MessagesSquare,
  phone: PhoneMissed,
  calendar: CalendarDays,
  sheet: FileSpreadsheet,
  hash: Hash,
  users: Users,
  file: FileText,
  webhook: Webhook,
  reply: Reply,
  filter: ListFilter,
  edit: PencilLine,
  merge: Merge,
  code: Code,
  noop: CircleSlash,
  ban: Ban,
  tag: Tag,
  bell: Bell,
  send: Send,
  task: ClipboardList,
  brain: Brain,
  database: Database,
};

/** Node kinds that read by their role, not their tool. */
export const typeIcons: Partial<Record<NodeType, LucideIcon>> = {
  if: GitBranch,
  switch: Split,
  wait: Timer,
  error: TriangleAlert,
  human: UserCheck,
};

export const TriggerMark = Zap;

export const typeLabel: Record<NodeType, string> = {
  trigger: "Trigger",
  action: "Action",
  ai: "AI step",
  if: "IF",
  switch: "Switch",
  wait: "Wait",
  error: "Error handler",
  human: "Human approval",
};
