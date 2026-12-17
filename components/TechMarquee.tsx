import {
  SiNextdotjs,
  SiReact,
  SiTypescript,
  SiShopify,
  SiStripe,
  SiWordpress,
  SiSupabase,
  SiN8N,
  SiZapier,
  SiMake,
} from "react-icons/si";
import type { IconType } from "react-icons";

export type TechItem = { name: string; Icon: IconType };

/** AI automation stack. Authentic logos only (simple-icons carries no
 *  official OpenAI mark, so it is left out rather than faked). */
export const AI_STACK: TechItem[] = [
  { name: "n8n", Icon: SiN8N },
  { name: "Zapier", Icon: SiZapier },
  { name: "Make", Icon: SiMake },
];

/** Web/product stack: the names clients recognise or ask for. */
export const WEB_STACK: TechItem[] = [
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "React", Icon: SiReact },
  { name: "TypeScript", Icon: SiTypescript },
  { name: "Supabase", Icon: SiSupabase },
  { name: "Shopify", Icon: SiShopify },
  { name: "WordPress", Icon: SiWordpress },
  { name: "Stripe", Icon: SiStripe },
];
