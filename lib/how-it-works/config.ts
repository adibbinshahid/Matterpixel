/**
 * Every number assumption behind /how-it-works, in one place. The page is
 * an illustrated explainer: these are typical estimates, not client
 * results, and the page says so next to every figure they drive.
 */

import type { ChannelId } from "./data";

export const config = {
  /** Default staff cost per hour, USD. The visitor can edit it. */
  staffCostPerHour: 10,
  staffCostMin: 1,
  staffCostMax: 200,

  /** Weeks in a month, for weekly volume → monthly totals. */
  weeksToMonth: 4.3,

  /** Wizard volume slider (items per week). */
  volume: { min: 5, max: 500, step: 5, default: 50 },

  /**
   * Channel fee per outgoing message, USD. WhatsApp replies inside the
   * 24-hour customer-service window carry no Meta fee; SMS is a typical
   * US per-segment rate; email is a transactional-provider rate.
   */
  channelFeeUsd: {
    whatsapp: 0,
    webform: 0,
    email: 0.0004,
    sms: 0.0079,
    instagram: 0,
    messenger: 0,
    phone: 0.0079,
  } satisfies Record<ChannelId, number>,

  /**
   * Animation pacing at 1x, in milliseconds. Real node times (durationSec)
   * drive the timer readout; these only decide how long each beat is on
   * screen, so a 15-minute Wait doesn't take 15 minutes to watch.
   */
  pacing: {
    wireMs: 480,
    nodeMs: { trigger: 520, action: 560, ai: 820, if: 420, switch: 460, wait: 900, error: 820, human: 1100 },
    /** Reduced motion: one fixed beat per node, no wire travel. */
    reducedStepMs: 700,
  },

  /**
   * The "Chat with our bot" link under the CTA. Null hides the line: no
   * public chatbot exists yet. Set a URL here when one ships.
   */
  chatbotHref: null as string | null,
} as const;

export type Config = typeof config;
