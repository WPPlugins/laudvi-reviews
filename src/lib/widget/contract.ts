// SPDX-License-Identifier: GPL-2.0-or-later — Laudvi Review Showcase renderer (see lib/widget/renderer/LICENSE.md).
// WEBREV-001 — the public widget data contract (v1). ONE contract for every distribution: the
// universal embed (Laudvi-hosted script) and the WordPress plugin (WP-WIDGET-001, which bundles
// the same renderer). Plugin copies of the renderer stay installed for months, so v1 only ever
// grows: fields may be ADDED, never renamed, retyped or removed. Renderers ignore fields they
// don't know. A breaking change gets a new path (/api/widget/v2/...) while v1 keeps working.
//
// Deliberately absent: review ids, business ids, contact details, any Laudvi-computed aggregate,
// and any sort / star / sentiment option. Reviews are always newest first across all ratings.

export const WIDGET_CONTRACT_VERSION = 1 as const;

export const WIDGET_LAYOUTS = ["badge", "carousel", "grid"] as const;
export type WidgetLayout = (typeof WIDGET_LAYOUTS)[number];

// Layouts an EMBED may ask for (data-layout). Adds the compact "rating" footer badge
// (DECKARD-001), which is chosen per embed and never stored as the merchant's default, so
// review_widgets.layout keeps its three values.
export const EMBED_LAYOUTS = [...WIDGET_LAYOUTS, "rating"] as const;
export type EmbedLayout = (typeof EMBED_LAYOUTS)[number];

// Where the compact rating badge links (data-link). Each key maps to a link the SERVER chose and
// validated in the payload; the embed can only pick one, never supply a URL. A later Laudvi
// directory page becomes one more key backed by one more payload link, with no widget redesign.
export const RATING_LINK_TARGETS = ["reviews", "write"] as const;
export type RatingLinkTarget = (typeof RATING_LINK_TARGETS)[number];

// Visual styles of the rating layout (data-style): the compact footer line (default) and the
// "spotlight" card (navy, large rating label, gold stars). Same data, link and credit rules.
export const RATING_STYLES = ["compact", "spotlight"] as const;
export type RatingStyle = (typeof RATING_STYLES)[number];

// SHOWCASE-001 — floating placement (data-float): the badge or rating layout pinned to a bottom
// corner of the visitor's screen, with a button that hides it for that page view (nothing is
// stored). Chosen per embed, never stored; other layouts ignore it.
export const FLOAT_POSITIONS = ["right", "left"] as const;
export type FloatPosition = (typeof FLOAT_POSITIONS)[number];

// SHOWCASE-006 — the floating rating badge can open a small panel of recent reviews (data-panel
// "reviews"). Chosen per embed, never stored; it needs data-float.
export const PANEL_MODES = ["reviews"] as const;
export type PanelMode = (typeof PANEL_MODES)[number];

// SHOWCASE-005A/006 — the widget's optional contact button (migration 068). The server sends the
// action and the owner's saved link; the WORDS are fixed here per action (never sent as text).
// SHOWCASE-011 (migration 075): "text" opens the visitor's own messaging app (sms:); nothing is sent
// through Laudvi. Older renderers don't know "text" and show no button (fails closed).
export const CTA_ACTIONS = ["call", "text", "book", "quote", "contact"] as const;
export type CtaAction = (typeof CTA_ACTIONS)[number];
export const CTA_LABELS: Record<CtaAction, string> = { call: "Call us", text: "Text us", book: "Book now", quote: "Get a quote", contact: "Contact us" };
export type WidgetCta = { action: CtaAction; href: string };

export const WIDGET_MIN_REVIEWS = 3;
export const WIDGET_MAX_REVIEWS = 12;

// 32 base64url characters (migration 059's CHECK). Checked before any database read.
export function isWellFormedWidgetKey(key: string): boolean {
  return /^[A-Za-z0-9_-]{32}$/.test(key);
}

export type WidgetAppearance = {
  layout: WidgetLayout; // the merchant's default; an embed may choose another layout
  reviewCount: number;
  showOwnerReplies: boolean;
  theme: "light" | "dark";
  accentColor: string | null; // #rrggbb
  cornerRadius: number; // px, 0–24
};

export type WidgetReview = {
  author: string; // "A Google user" when anonymous
  rating: number | null; // 1–5
  text: string | null; // null = a rating without text
  publishedAt: string | null; // ISO
  ownerReply: { text: string; updatedAt: string | null } | null; // only when showOwnerReplies
};

// "Powered by Laudvi.com": optional (LAUDVI-WP, 2026-11-07). The hosted embed shows it by default;
// the WordPress plugin only when the site owner turns it on (lib/widget/renderer/build-flags*.ts).
export const LAUDVI_CREDIT_TEXT = "Powered by Laudvi.com";
export const LAUDVI_CREDIT_URL = "https://www.laudvi.com";

export type WidgetPayloadOk = {
  v: typeof WIDGET_CONTRACT_VERSION;
  status: "ok";
  appearance: WidgetAppearance;
  business: { name: string };
  rating: { average: number | null; total: number | null }; // Google's own figures, when fresh
  reviews: WidgetReview[];
  // poweredBy (added in v1, optional): where the "Powered by Laudvi.com" credit links, when shown.
  // Server-chosen so it can move to a dedicated landing page without a renderer release; renderers
  // accept only https laudvi.com hosts and otherwise use LAUDVI_CREDIT_URL.
  links: { googleReviews: string | null; writeReview: string | null; poweredBy?: string | null };
  attribution: { source: "google"; label: string };
  generatedAt: string;
  // cta (added in v1, optional; SHOWCASE-005A): the owner's contact button, when one is saved.
  // Renderers accept only a known action with a tel: number (call), an sms: number (text) or an
  // https link (others).
  cta?: WidgetCta | null;
};

// Unknown, disabled, rotated and switched-off widgets are indistinguishable (no key oracle).
export type WidgetPayloadUnavailable = { v: typeof WIDGET_CONTRACT_VERSION; status: "unavailable" };

export type WidgetPayload = WidgetPayloadOk | WidgetPayloadUnavailable;

export const UNAVAILABLE: WidgetPayloadUnavailable = Object.freeze({ v: WIDGET_CONTRACT_VERSION, status: "unavailable" });
