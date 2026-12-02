// SPDX-License-Identifier: GPL-2.0-or-later — Laudvi Review Showcase renderer (see lib/widget/renderer/LICENSE.md).
// WEBREV-001 M3 — payload (contract v1) → element tree, for the three layouts. Pure: no DOM, no
// network, so every layout, state and safeguard is unit-tested in Node. Review data only ever
// becomes text children; links pass safeHref.

import { CTA_ACTIONS, CTA_LABELS, EMBED_LAYOUTS, FLOAT_POSITIONS, PANEL_MODES, LAUDVI_CREDIT_TEXT, LAUDVI_CREDIT_URL, RATING_LINK_TARGETS, RATING_STYLES, WIDGET_MAX_REVIEWS, WIDGET_MIN_REVIEWS, type EmbedLayout, type FloatPosition, type PanelMode, type WidgetCta, type RatingLinkTarget, type RatingStyle, type WidgetPayloadOk, type WidgetReview } from "../contract";
import { h, safeHref, safeSmsHref, safeTelHref, type VNode } from "./vdom";

export type RenderOptions = {
  layout?: string | null; // per-embed override (data-layout, block / shortcode attribute)
  count?: number | string | null; // per-embed override, 3–12
  link?: string | null; // compact rating badge destination (data-link): a RATING_LINK_TARGETS key
  style?: string | null; // rating layout style (data-style): a RATING_STYLES key
  float?: string | null; // floating corner (data-float): a FLOAT_POSITIONS key; badge and rating only
  panel?: string | null; // data-panel: "reviews" lets a FLOATING rating badge open recent reviews
  // LAUDVI-WP: show the "Powered by Laudvi.com" link. Opt-in here: only `true` shows it. Each
  // distribution decides the default for a placeholder without data-credit (build-flags*.ts).
  credit?: boolean;
  now?: Date;
  locale?: string;
};

export const LIGHT_BG = "#ffffff";
export const DARK_BG = "#17191c";
const DEFAULT_ACCENT = { light: "#1d5fd1", dark: "#8fb8ff" } as const;
const LONG_TEXT = 220;
const AVATAR_TONES = 6;
const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;
// SHOWCASE-005D: which links a counting embed (data-counts="on") may count: Google links and the
// owner's contact button. Only these fixed markers; the credit and everything else are never counted.
const GOOGLE = { ...EXTERNAL, "data-count": "review" } as const;

export function resolveLayout(requested: string | null | undefined, fallback: EmbedLayout): EmbedLayout {
  return EMBED_LAYOUTS.includes(requested as EmbedLayout) ? (requested as EmbedLayout) : fallback;
}

// The compact badge's destination: the requested key's server-validated link, else the other
// Google link, else none (the badge then renders as plain text, never a guessed URL).
export function ratingHref(p: WidgetPayloadOk, requested: string | null | undefined): string | null {
  const key: RatingLinkTarget = RATING_LINK_TARGETS.includes(requested as RatingLinkTarget) ? (requested as RatingLinkTarget) : "reviews";
  const byKey: Record<RatingLinkTarget, string | null> = { reviews: safeHref(p.links.googleReviews), write: safeHref(p.links.writeReview) };
  return byKey[key] ?? byKey.reviews ?? byKey.write;
}

// The corner a widget floats in, or null when it stays where it was placed: only the compact
// layouts float (a carousel or grid pinned over the page would hide the merchant's content).
export function resolveFloat(requested: string | null | undefined, layout: EmbedLayout): FloatPosition | null {
  return (layout === "badge" || layout === "rating") && FLOAT_POSITIONS.includes(requested as FloatPosition) ? (requested as FloatPosition) : null;
}

// The review panel: only for a floating rating badge that asks for it (data-panel="reviews").
// Every other embed, including floating badges without the attribute, behaves exactly as before.
export function resolvePanel(requested: string | null | undefined, layout: EmbedLayout, float: FloatPosition | null): PanelMode | null {
  return layout === "rating" && float !== null && PANEL_MODES.includes(requested as PanelMode) ? (requested as PanelMode) : null;
}

// The owner's contact button (068/075), when the payload has a valid one: fixed words per action,
// a tel: number for "call", an sms: number for "text", an https link otherwise. Anything else
// shows no button. `number` is the readable number a "Text us" button also shows on computers.
export function ctaLink(cta: WidgetCta | null | undefined): { label: string; href: string; external: boolean; number?: string } | null {
  if (!cta || !CTA_ACTIONS.includes(cta.action)) return null;
  if (cta.action === "call") {
    const tel = safeTelHref(cta.href);
    return tel ? { label: CTA_LABELS.call, href: tel, external: false } : null;
  }
  if (cta.action === "text") {
    const sms = safeSmsHref(cta.href);
    return sms ? { label: CTA_LABELS.text, href: sms, external: false, number: displayPhone(sms.slice(4)) } : null;
  }
  const href = safeHref(cta.href);
  return href ? { label: CTA_LABELS[cta.action], href, external: true } : null;
}

// +1 and 10 digits → "(941) 555-0123"; any other number stays as stored (+ and digits).
export function displayPhone(n: string): string {
  const us = /^\+1([0-9]{3})([0-9]{3})([0-9]{4})$/.exec(n);
  return us ? `(${us[1]}) ${us[2]}-${us[3]}` : n;
}

// The contact button itself, the same in every layout and in the floating panel. Counted (on
// counting embeds only) as a cta_click. "Text us" opens the visitor's own messaging app on
// phones; on computers, which may have no messaging app, the number is also shown so the visitor
// can text it from their phone (styles.ts: .lv-cta-num appears only with a fine pointer).
function ctaButton(p: WidgetPayloadOk): VNode | null {
  const cta = ctaLink(p.cta);
  if (!cta) return null;
  const attrs = { class: "lv-cta", href: cta.href, ...(cta.external ? EXTERNAL : {}), "data-count": "cta" };
  return cta.number
    ? h("a", { ...attrs, "aria-label": `${cta.label} at ${cta.number}` }, cta.label, h("span", { class: "lv-cta-num", "aria-hidden": "true" }, cta.number))
    : h("a", attrs, cta.label);
}

// SHOWCASE-011: the button under the reviews of a widget placed in the page (carousel, grid, and
// the in-page badge and rating). A floating widget never shows it in the corner (that would be a
// sticky contact bar over the merchant's page); it appears only inside the panel a visitor opens.
function ctaRow(p: WidgetPayloadOk): VNode | null {
  const button = ctaButton(p);
  return button ? h("div", { class: "lv-cta-row" }, button) : null;
}

export const PANEL_REVIEWS = 3;

export function resolveCount(requested: number | string | null | undefined, fallback: number): number {
  const n = typeof requested === "number" ? requested : requested != null && /^\d{1,2}$/.test(requested) ? Number(requested) : NaN;
  return Number.isInteger(n) && n >= WIDGET_MIN_REVIEWS && n <= WIDGET_MAX_REVIEWS ? n : fallback;
}

// WCAG relative luminance / contrast, for the merchant's accent colour against the widget
// background. An accent that isn't readable (< 4.5:1) falls back to an accessible default.
function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrastRatio(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
export function readableAccent(accent: string | null, theme: "light" | "dark"): string {
  const bg = theme === "dark" ? DARK_BG : LIGHT_BG;
  return accent && /^#[0-9a-fA-F]{6}$/.test(accent) && contrastRatio(accent, bg) >= 4.5 ? accent : DEFAULT_ACCENT[theme];
}

export function formatAverage(avg: number, locale?: string): string {
  return new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(avg);
}

export function relativeDate(iso: string | null, now: Date, locale?: string): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  const days = Math.round((t - now.getTime()) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (Math.abs(days) < 7) return rtf.format(days, "day");
  if (Math.abs(days) < 30) return rtf.format(Math.round(days / 7), "week");
  if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), "month");
  return rtf.format(Math.round(days / 365), "year");
}

// A stable, neutral tone per reviewer name for the initial avatar (no photos are stored).
export function avatarTone(name: string): number {
  let n = 0;
  for (const ch of name) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return n % AVATAR_TONES;
}

function stars(value: number, label: string, size: "lg" | "sm" = "sm"): VNode {
  const pct = `${Math.max(0, Math.min(5, value)) * 20}%`;
  return {
    tag: "span",
    attrs: { class: `lv-stars lv-stars-${size}`, role: "img", "aria-label": label },
    style: { "--lv-fill": pct },
    children: [h("span", { class: "lv-stars-track", "aria-hidden": "true" }, "★★★★★"), h("span", { class: "lv-stars-fill", "aria-hidden": "true" }, "★★★★★")],
  };
}

function reviewCountText(total: number | null, locale?: string, google = false): string | null {
  if (total == null) return null;
  return `${total.toLocaleString(locale)} ${google ? "Google " : ""}${total === 1 ? "review" : "reviews"}`;
}

// SHOWCASE-003 — freshness: the date of the newest review shown, from Google's own review dates
// (never the sync time, so it can't claim "updated today" when nothing new arrived). A date more
// than a day in the future is treated as unreliable and skipped; with no usable date, no line.
export function newestReviewDate(reviews: WidgetReview[], now: Date): string | null {
  let best: number | null = null;
  let iso: string | null = null;
  for (const r of reviews) {
    const t = r.publishedAt ? Date.parse(r.publishedAt) : NaN;
    if (!Number.isFinite(t) || t > now.getTime() + 86_400_000) continue;
    if (best === null || t > best) [best, iso] = [t, r.publishedAt];
  }
  return iso;
}

function freshness(reviews: WidgetReview[], now: Date, locale?: string): VNode | null {
  const iso = newestReviewDate(reviews, now);
  const when = iso ? relativeDate(iso, new Date(Math.max(now.getTime(), Date.parse(iso))), locale) : null;
  return iso && when ? h("p", { class: "lv-fresh" }, "Newest review: ", h("time", { datetime: iso }, when)) : null;
}

// Carousel / grid header: the source label, Google's rating, the review count (linked to Google),
// and how recent the newest review shown is.
function header(p: WidgetPayloadOk, locale: string | undefined, nav: VNode | null, fresh: VNode | null = null): VNode {
  const { average, total } = p.rating;
  const href = safeHref(p.links.googleReviews);
  const count = reviewCountText(total, locale);
  return h(
    "header",
    { class: "lv-head" },
    h(
      "div",
      { class: "lv-summary" },
      h("span", { class: "lv-source" }, p.attribution.label),
      h(
        "div",
        { class: "lv-score" },
        average != null ? h("strong", { class: "lv-average" }, formatAverage(average, locale)) : null,
        average != null ? stars(average, `Rated ${formatAverage(average, locale)} out of 5 on Google`, "lg") : null,
        count ? (href ? h("a", { class: "lv-total", href, ...GOOGLE }, count) : h("span", { class: "lv-total" }, count)) : null,
      ),
      fresh,
    ),
    nav,
  );
}

function card(r: WidgetReview, i: number, now: Date, locale?: string): VNode {
  const when = relativeDate(r.publishedAt, now, locale);
  const long = (r.text?.length ?? 0) > LONG_TEXT;
  return h(
    "article",
    { class: "lv-card" },
    h(
      "div",
      { class: "lv-card-head" },
      h("span", { class: `lv-avatar lv-tone-${avatarTone(r.author)}`, "aria-hidden": "true" }, (r.author.trim()[0] ?? "G").toUpperCase()),
      h(
        "div",
        { class: "lv-who" },
        h("span", { class: "lv-author" }, r.author),
        when && r.publishedAt ? h("time", { class: "lv-date", datetime: r.publishedAt }, when) : null,
      ),
    ),
    r.rating != null ? stars(r.rating, `Rated ${r.rating} out of 5`) : null,
    r.text ? h("p", { class: long ? "lv-text lv-clamp" : "lv-text" }, r.text) : h("p", { class: "lv-text lv-muted" }, "Left a rating without a written review."),
    long ? h("button", { class: "lv-more", type: "button", "data-action": "more", "data-index": String(i), "aria-expanded": "false" }, "Read more") : null,
    r.ownerReply
      ? h("div", { class: "lv-reply" }, h("span", { class: "lv-reply-label" }, "Response from the owner"), h("p", { class: "lv-reply-text" }, r.ownerReply.text))
      : null,
  );
}

// SHOWCASE-004 — position dots for the carousel, one per review. Shown only where one review fills
// the view (narrow containers, where the arrow buttons are hidden), so a dot is exactly one page.
// mount.ts scrolls to a review on click and keeps aria-current on the review in view.
function dots(n: number): VNode {
  return h(
    "div",
    { class: "lv-dots", role: "group", "aria-label": "Choose a review" },
    ...Array.from({ length: n }, (_, i) =>
      h("button", { class: "lv-dot", type: "button", "data-action": "go", "data-index": String(i), "aria-label": `Review ${i + 1} of ${n}`, ...(i === 0 ? { "aria-current": "true" } : {}) }),
    ),
  );
}

// The credit's link: the server's choice when it is an https laudvi.com address (e.g. a
// future Review Showcase landing page), otherwise the Laudvi home page. Never another site.
export function creditHref(requested: string | null | undefined): string {
  const href = safeHref(requested);
  if (href) {
    const host = new URL(href).hostname.toLowerCase();
    if (host === "laudvi.com" || host.endsWith(".laudvi.com")) return href;
  }
  return LAUDVI_CREDIT_URL;
}

// "Powered by Laudvi.com", shown only when asked for. rel: a sponsored, non-editorial link (Google
// link-spam policies), so it passes no ranking signal; noopener keeps the new tab from
// controlling the merchant's page.
function credit(p: WidgetPayloadOk): VNode {
  return h("a", { class: "lv-credit", href: creditHref(p.links.poweredBy), target: "_blank", rel: "nofollow sponsored noopener" }, LAUDVI_CREDIT_TEXT);
}

function footer(p: WidgetPayloadOk, compact: boolean, withCredit: boolean): VNode | null {
  const all = safeHref(p.links.googleReviews);
  const write = safeHref(p.links.writeReview);
  const parts = [
    compact ? null : h("span", { class: "lv-attribution" }, "Reviews from Google"),
    !compact && all ? h("a", { class: "lv-link", href: all, ...GOOGLE }, "See all reviews on Google") : null,
    write ? h("a", { class: compact ? "lv-link lv-link-quiet" : "lv-link", href: write, ...GOOGLE }, "Write a review") : null,
    withCredit ? credit(p) : null,
  ];
  return parts.some(Boolean) ? h("footer", { class: "lv-footer" }, ...parts) : null; // no empty footer (badge without links)
}

// The floating widget's hide button: hides it for this page view only (no cookie or storage, so it
// shows again on the next page). It sits above the badge, never over its link.
function closeButton(): VNode {
  return h("button", { class: "lv-close", type: "button", "data-action": "close", "aria-label": "Hide Google rating" }, "×");
}

function shell(p: WidgetPayloadOk, layout: EmbedLayout, body: Array<VNode | null>, withCredit: boolean, extraClass = "", float: FloatPosition | null = null): VNode {
  const theme = p.appearance.theme;
  return {
    tag: "section",
    attrs: { class: `lv-widget lv-${layout} lv-${theme}${extraClass}${float ? ` lv-float lv-float-${float}` : ""}`, "aria-label": `Google reviews for ${p.business.name}` },
    style: { "--lv-accent": readableAccent(p.appearance.accentColor, theme), "--lv-radius": `${p.appearance.cornerRadius}px` },
    children: [...(float ? [closeButton()] : []), ...body, layout === "rating" ? (withCredit ? creditOnly(p) : null) : footer(p, layout === "badge", withCredit)],
  };
}

// The compact badge: Google's rating, stars and review count, as one linked unit.
function badge(p: WidgetPayloadOk, locale?: string): VNode {
  const { average, total } = p.rating;
  const href = safeHref(p.links.googleReviews);
  const count = reviewCountText(total, locale, true);
  return h(
    "div",
    { class: "lv-badge-body" },
    h("span", { class: "lv-badge-label" }, "Google rating"),
    h(
      "div",
      { class: "lv-badge-row" },
      average != null ? h("strong", { class: "lv-badge-score" }, formatAverage(average, locale)) : h("strong", { class: "lv-badge-score lv-muted" }, "New"),
      h(
        "div",
        { class: "lv-badge-meta" },
        average != null ? stars(average, `Rated ${formatAverage(average, locale)} out of 5 on Google`, "lg") : null,
        count ? (href ? h("a", { class: "lv-total", href, ...GOOGLE }, count) : h("span", { class: "lv-total" }, count)) : null,
      ),
    ),
  );
}

// The compact footer badge has no other links: its footer holds only the credit, when shown.
function creditOnly(p: WidgetPayloadOk): VNode {
  return h("footer", { class: "lv-footer" }, credit(p));
}

// DECKARD-001 — the compact rating badge for site footers: Google's own rating, stars and review
// count, centred, the whole line one link. Only Google's figures are shown; with no fresh rating
// it says so instead of inventing one. Google is named in text (no Google logo is drawn).
// The floating badge's toggle for the review panel: the same parts as the badge, as one button.
function panelToggle(cls: string, label: string, parts: Array<VNode | null>): VNode {
  return h("button", { class: cls, type: "button", "data-action": "panel", "aria-expanded": "false", "aria-controls": "lv-panel", "aria-label": `${label}. Show recent reviews.` }, ...parts);
}

// SHOWCASE-006 — the panel a floating rating badge opens: the 3 newest reviews (every rating), the
// Google links, and the owner's contact button when one is saved (068). Hidden until opened.
function reviewPanel(p: WidgetPayloadOk, now: Date, locale?: string): VNode {
  const reviews = p.reviews.slice(0, PANEL_REVIEWS);
  const all = safeHref(p.links.googleReviews);
  const write = safeHref(p.links.writeReview);
  const cta = ctaButton(p);
  return h(
    "div",
    { class: "lv-panel", id: "lv-panel", role: "region", "aria-label": "Recent Google reviews", hidden: "" },
    h("p", { class: "lv-panel-title" }, "Recent Google reviews"),
    reviews.length > 0
      ? h("ul", { class: "lv-panel-list", role: "list" }, ...reviews.map((r, i) => h("li", { class: "lv-cell" }, card(r, i, now, locale))))
      : h("p", { class: "lv-empty" }, "No Google reviews yet. Be the first to leave one."),
    // The actions stay pinned to the panel's bottom edge while the reviews scroll (small screens).
    cta || all || write
      ? h(
          "div",
          { class: "lv-panel-foot" },
          cta,
          all || write
            ? h(
                "div",
                { class: "lv-panel-links" },
                all ? h("a", { class: "lv-link", href: all, ...GOOGLE }, "See all reviews on Google") : null,
                write ? h("a", { class: "lv-link", href: write, ...GOOGLE }, "Write a review") : null,
              )
            : null,
        )
      : null,
  );
}

function rating(p: WidgetPayloadOk, opts: RenderOptions, panel = false): VNode {
  const { average, total } = p.rating;
  const href = ratingHref(p, opts.link);
  const avg = average != null ? formatAverage(average, opts.locale) : null;
  const count = total != null ? `${total.toLocaleString(opts.locale)} Google ${total === 1 ? "review" : "reviews"}` : null;
  const label = avg ? [`Rated ${avg} out of 5 on Google`, count ? `from ${count}` : null].filter(Boolean).join(" ") : count ?? "Google reviews";
  const parts = [
    h("span", { class: "lv-rating-source", "aria-hidden": "true" }, avg ? "Google rating" : "Google reviews"),
    avg ? h("strong", { class: "lv-rating-score", "aria-hidden": "true" }, avg) : null,
    average != null ? { ...stars(average, label, "lg"), attrs: { class: "lv-stars lv-stars-lg", "aria-hidden": "true" } } : null,
    count ? h("span", { class: "lv-rating-count", "aria-hidden": "true" }, count) : avg ? null : h("span", { class: "lv-rating-count", "aria-hidden": "true" }, "See our reviews"),
  ];
  if (panel) return panelToggle("lv-rating-body", label, parts);
  return href
    ? h("a", { class: "lv-rating-body", href, ...GOOGLE, "aria-label": `${label}. Opens Google in a new tab.` }, ...parts)
    : h("div", { class: "lv-rating-body", role: "img", "aria-label": label }, ...parts);
}

export function resolveRatingStyle(requested: string | null | undefined): RatingStyle {
  return RATING_STYLES.includes(requested as RatingStyle) ? (requested as RatingStyle) : "compact";
}

// A word for Google's own average, shown by the spotlight style. Derived only from the real
// rating (never a fixed "Excellent"); below 3.5, or with no fresh rating, no word is shown.
export function ratingWord(average: number | null): string | null {
  if (average == null || !Number.isFinite(average)) return null;
  // Judge the figure the card shows (one decimal), so the word never disagrees with the number.
  const shown = Math.round(average * 10) / 10;
  if (shown >= 4.5) return "Excellent";
  if (shown >= 4) return "Very good";
  if (shown >= 3.5) return "Good";
  return null;
}

// DECKARD-001 — the spotlight rating card (founders' reference: navy, large rating word, gold
// stars, review count, Google named). Same rules as the compact badge: Google's figures only, one
// validated link, no Google logo, the credit (when shown) below.
function spotlight(p: WidgetPayloadOk, opts: RenderOptions, panel = false): VNode {
  const { average, total } = p.rating;
  const href = ratingHref(p, opts.link);
  const avg = average != null ? formatAverage(average, opts.locale) : null;
  const word = ratingWord(average);
  const reviews = total != null ? `${total.toLocaleString(opts.locale)} ${total === 1 ? "review" : "reviews"}` : null;
  const label = avg ? [`${word ? `${word}. ` : ""}Rated ${avg} out of 5 on Google`, reviews ? `from ${reviews}` : null].filter(Boolean).join(" ") : reviews ? `${reviews} on Google` : "Google reviews";
  const hide = { "aria-hidden": "true" } as const;
  const parts = [
    h("span", { class: "lv-spot-word", ...hide }, word ?? (avg ? `${avg} out of 5` : "Our reviews")),
    average != null ? { ...stars(average, label, "lg"), attrs: { class: "lv-stars lv-spot-stars", ...hide } } : null,
    h("span", { class: "lv-spot-count", ...hide }, [word && avg ? `${avg} out of 5` : null, reviews ? `Based on ${reviews}` : avg ? null : "See them on Google"].filter(Boolean).join(" · ")),
    h("span", { class: "lv-spot-source", ...hide }, "Google reviews"),
  ];
  if (panel) return panelToggle("lv-spot-body", label, parts);
  return href
    ? h("a", { class: "lv-spot-body", href, ...GOOGLE, "aria-label": `${label}. Opens Google in a new tab.` }, ...parts)
    : h("div", { class: "lv-spot-body", role: "img", "aria-label": label }, ...parts);
}

export function buildWidget(p: WidgetPayloadOk, opts: RenderOptions = {}): VNode {
  const now = opts.now ?? new Date();
  const layout = resolveLayout(opts.layout, p.appearance.layout);
  const count = resolveCount(opts.count, p.appearance.reviewCount);
  const reviews = p.reviews.slice(0, count);
  const withCredit = opts.credit === true;
  const float = resolveFloat(opts.float, layout);

  // The contact button (SHOWCASE-011) sits under in-page widgets; floating ones show it only in
  // their panel (see ctaRow).
  const row = float ? null : ctaRow(p);
  if (layout === "badge") return shell(p, "badge", [badge(p, opts.locale), row], withCredit, "", float);
  if (layout === "rating") {
    const panel = resolvePanel(opts.panel, layout, float) !== null;
    const body = [panel ? reviewPanel(p, now, opts.locale) : null, resolveRatingStyle(opts.style) === "spotlight" ? spotlight(p, opts, panel) : rating(p, opts, panel), row];
    return shell(p, "rating", panel ? body : body.slice(1), withCredit, resolveRatingStyle(opts.style) === "spotlight" ? " lv-spotlight" : "", float);
  }

  const carousel = layout === "carousel" && reviews.length > 0;
  const nav = carousel
    ? h(
        "div",
        { class: "lv-nav-group" },
        h("button", { class: "lv-nav lv-prev", type: "button", "data-action": "prev", "aria-label": "Previous reviews" }, "‹"),
        h("button", { class: "lv-nav lv-next", type: "button", "data-action": "next", "aria-label": "Next reviews" }, "›"),
      )
    : null;
  const head = header(p, opts.locale, nav, freshness(reviews, now, opts.locale));
  if (reviews.length === 0) {
    return shell(p, layout, [head, h("p", { class: "lv-empty" }, "No Google reviews yet. Be the first to leave one."), row], withCredit);
  }
  const items = reviews.map((r, i) =>
    layout === "carousel"
      ? h("li", { class: "lv-slide", role: "group", "aria-roledescription": "slide", "aria-label": `${i + 1} of ${reviews.length}` }, card(r, i, now, opts.locale))
      : h("li", { class: "lv-cell" }, card(r, i, now, opts.locale)),
  );
  if (layout === "grid") return shell(p, "grid", [head, h("ul", { class: "lv-grid-list", role: "list" }, ...items), row], withCredit);

  return shell(
    p,
    "carousel",
    [
      head,
      h(
        "div",
        { class: "lv-carousel", role: "region", "aria-roledescription": "carousel", "aria-label": "Google reviews" },
        h("ul", { class: "lv-track", role: "list", tabindex: "0", "aria-label": "Reviews, use arrow keys to scroll" }, ...items),
        reviews.length > 1 ? dots(reviews.length) : null,
      ),
      row,
    ],
    withCredit,
  );
}

// While the data loads: placeholder cards, announced as busy, no motion when reduced motion is set.
export function buildLoading(layout: EmbedLayout): VNode {
  const n = layout === "badge" || layout === "rating" ? 0 : 3;
  return h(
    "section",
    { class: `lv-widget lv-${layout} lv-light lv-loading`, "aria-busy": "true", "aria-label": "Loading Google reviews" },
    h("div", { class: "lv-summary lv-skeleton" }),
    ...Array.from({ length: n }, () => h("div", { class: "lv-card lv-skeleton", "aria-hidden": "true" })),
  );
}
