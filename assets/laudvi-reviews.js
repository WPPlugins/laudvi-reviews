/*! Laudvi Review Showcase renderer 1.11.0 (wordpress build) | contract v1 | GPL-2.0-or-later | https://www.laudvi.com */
"use strict";
(() => {
  // lib/widget/contract.ts
  var WIDGET_CONTRACT_VERSION = 1;
  var WIDGET_LAYOUTS = ["badge", "carousel", "grid"];
  var EMBED_LAYOUTS = [...WIDGET_LAYOUTS, "rating"];
  var RATING_LINK_TARGETS = ["reviews", "write"];
  var RATING_STYLES = ["compact", "spotlight"];
  var FLOAT_POSITIONS = ["right", "left"];
  var PANEL_MODES = ["reviews"];
  var CTA_ACTIONS = ["call", "text", "book", "quote", "contact"];
  var CTA_LABELS = { call: "Call us", text: "Text us", book: "Book now", quote: "Get a quote", contact: "Contact us" };
  var WIDGET_MIN_REVIEWS = 3;
  var WIDGET_MAX_REVIEWS = 12;
  var LAUDVI_CREDIT_TEXT = "Powered by Laudvi.com";
  var LAUDVI_CREDIT_URL = "https://www.laudvi.com";
  var UNAVAILABLE = Object.freeze({ v: WIDGET_CONTRACT_VERSION, status: "unavailable" });

  // lib/widget/renderer/vdom.ts
  function h(tag, attrs = {}, ...children) {
    const clean = {};
    for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== void 0 && v !== false) clean[k] = v;
    return { tag, attrs: clean, children };
  }
  var TAGS = /* @__PURE__ */ new Set(["div", "section", "header", "footer", "ul", "li", "p", "span", "strong", "a", "button", "time", "blockquote", "article"]);
  var ATTRS = /* @__PURE__ */ new Set(["class", "id", "role", "href", "target", "rel", "type", "tabindex", "hidden", "datetime", "title", "data-action", "data-index", "data-count"]);
  function safeTelHref(url) {
    return url && /^tel:[+]?[0-9]{7,15}$/.test(url) ? url : null;
  }
  function safeSmsHref(url) {
    return url && /^sms:[+]?[0-9]{7,15}$/.test(url) ? url : null;
  }
  function safeHref(url) {
    if (!url) return null;
    try {
      const u = new URL(url);
      return u.protocol === "https:" && !u.username && !u.password ? u.toString() : null;
    } catch {
      return null;
    }
  }
  function allowed(name) {
    return ATTRS.has(name) || /^aria-[a-z]+$/.test(name);
  }
  function toDom(doc, node) {
    var _a, _b, _c, _d, _e;
    if (typeof node === "string") return doc.createTextNode(node);
    if (!TAGS.has(node.tag)) throw new Error(`renderer: tag not allowed: ${node.tag}`);
    const el = doc.createElement(node.tag);
    for (const [name, value] of Object.entries((_a = node.attrs) != null ? _a : {})) {
      if (!allowed(name)) continue;
      if (name === "href") {
        const href = (_c = (_b = safeHref(value)) != null ? _b : safeTelHref(value)) != null ? _c : safeSmsHref(value);
        if (href) el.setAttribute("href", href);
        continue;
      }
      el.setAttribute(name, value);
    }
    for (const [prop, value] of Object.entries((_d = node.style) != null ? _d : {})) {
      if (/^--lv-[a-z-]+$/.test(prop)) el.style.setProperty(prop, value);
    }
    for (const child of (_e = node.children) != null ? _e : []) if (child !== null && child !== false && child !== void 0) el.appendChild(toDom(doc, child));
    return el;
  }

  // lib/widget/renderer/model.ts
  var LIGHT_BG = "#ffffff";
  var DARK_BG = "#17191c";
  var DEFAULT_ACCENT = { light: "#1d5fd1", dark: "#8fb8ff" };
  var LONG_TEXT = 220;
  var AVATAR_TONES = 6;
  var EXTERNAL = { target: "_blank", rel: "noopener noreferrer" };
  var GOOGLE = { ...EXTERNAL, "data-count": "review" };
  function resolveLayout(requested, fallback) {
    return EMBED_LAYOUTS.includes(requested) ? requested : fallback;
  }
  function ratingHref(p, requested) {
    var _a, _b;
    const key = RATING_LINK_TARGETS.includes(requested) ? requested : "reviews";
    const byKey = { reviews: safeHref(p.links.googleReviews), write: safeHref(p.links.writeReview) };
    return (_b = (_a = byKey[key]) != null ? _a : byKey.reviews) != null ? _b : byKey.write;
  }
  function resolveFloat(requested, layout) {
    return (layout === "badge" || layout === "rating") && FLOAT_POSITIONS.includes(requested) ? requested : null;
  }
  function resolvePanel(requested, layout, float) {
    return layout === "rating" && float !== null && PANEL_MODES.includes(requested) ? requested : null;
  }
  function ctaLink(cta) {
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
  function displayPhone(n) {
    const us = /^\+1([0-9]{3})([0-9]{3})([0-9]{4})$/.exec(n);
    return us ? `(${us[1]}) ${us[2]}-${us[3]}` : n;
  }
  function ctaButton(p) {
    const cta = ctaLink(p.cta);
    if (!cta) return null;
    const attrs = { class: "lv-cta", href: cta.href, ...cta.external ? EXTERNAL : {}, "data-count": "cta" };
    return cta.number ? h("a", { ...attrs, "aria-label": `${cta.label} at ${cta.number}` }, cta.label, h("span", { class: "lv-cta-num", "aria-hidden": "true" }, cta.number)) : h("a", attrs, cta.label);
  }
  function ctaRow(p) {
    const button = ctaButton(p);
    return button ? h("div", { class: "lv-cta-row" }, button) : null;
  }
  var PANEL_REVIEWS = 3;
  function resolveCount(requested, fallback) {
    const n = typeof requested === "number" ? requested : requested != null && /^\d{1,2}$/.test(requested) ? Number(requested) : NaN;
    return Number.isInteger(n) && n >= WIDGET_MIN_REVIEWS && n <= WIDGET_MAX_REVIEWS ? n : fallback;
  }
  function luminance(hex) {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrastRatio(a, b) {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  }
  function readableAccent(accent, theme) {
    const bg = theme === "dark" ? DARK_BG : LIGHT_BG;
    return accent && /^#[0-9a-fA-F]{6}$/.test(accent) && contrastRatio(accent, bg) >= 4.5 ? accent : DEFAULT_ACCENT[theme];
  }
  function formatAverage(avg, locale) {
    return new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(avg);
  }
  function relativeDate(iso, now, locale) {
    if (!iso) return null;
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return null;
    const days = Math.round((t - now.getTime()) / 864e5);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    if (Math.abs(days) < 7) return rtf.format(days, "day");
    if (Math.abs(days) < 30) return rtf.format(Math.round(days / 7), "week");
    if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), "month");
    return rtf.format(Math.round(days / 365), "year");
  }
  function avatarTone(name) {
    let n = 0;
    for (const ch of name) n = n * 31 + ch.charCodeAt(0) >>> 0;
    return n % AVATAR_TONES;
  }
  function stars(value, label, size = "sm") {
    const pct = `${Math.max(0, Math.min(5, value)) * 20}%`;
    return {
      tag: "span",
      attrs: { class: `lv-stars lv-stars-${size}`, role: "img", "aria-label": label },
      style: { "--lv-fill": pct },
      children: [h("span", { class: "lv-stars-track", "aria-hidden": "true" }, "★★★★★"), h("span", { class: "lv-stars-fill", "aria-hidden": "true" }, "★★★★★")]
    };
  }
  function reviewCountText(total, locale, google = false) {
    if (total == null) return null;
    return `${total.toLocaleString(locale)} ${google ? "Google " : ""}${total === 1 ? "review" : "reviews"}`;
  }
  function newestReviewDate(reviews, now) {
    let best = null;
    let iso = null;
    for (const r of reviews) {
      const t = r.publishedAt ? Date.parse(r.publishedAt) : NaN;
      if (!Number.isFinite(t) || t > now.getTime() + 864e5) continue;
      if (best === null || t > best) [best, iso] = [t, r.publishedAt];
    }
    return iso;
  }
  function freshness(reviews, now, locale) {
    const iso = newestReviewDate(reviews, now);
    const when = iso ? relativeDate(iso, new Date(Math.max(now.getTime(), Date.parse(iso))), locale) : null;
    return iso && when ? h("p", { class: "lv-fresh" }, "Newest review: ", h("time", { datetime: iso }, when)) : null;
  }
  function header(p, locale, nav, fresh = null) {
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
          count ? href ? h("a", { class: "lv-total", href, ...GOOGLE }, count) : h("span", { class: "lv-total" }, count) : null
        ),
        fresh
      ),
      nav
    );
  }
  function card(r, i, now, locale) {
    var _a, _b, _c;
    const when = relativeDate(r.publishedAt, now, locale);
    const long = ((_b = (_a = r.text) == null ? void 0 : _a.length) != null ? _b : 0) > LONG_TEXT;
    return h(
      "article",
      { class: "lv-card" },
      h(
        "div",
        { class: "lv-card-head" },
        h("span", { class: `lv-avatar lv-tone-${avatarTone(r.author)}`, "aria-hidden": "true" }, ((_c = r.author.trim()[0]) != null ? _c : "G").toUpperCase()),
        h(
          "div",
          { class: "lv-who" },
          h("span", { class: "lv-author" }, r.author),
          when && r.publishedAt ? h("time", { class: "lv-date", datetime: r.publishedAt }, when) : null
        )
      ),
      r.rating != null ? stars(r.rating, `Rated ${r.rating} out of 5`) : null,
      r.text ? h("p", { class: long ? "lv-text lv-clamp" : "lv-text" }, r.text) : h("p", { class: "lv-text lv-muted" }, "Left a rating without a written review."),
      long ? h("button", { class: "lv-more", type: "button", "data-action": "more", "data-index": String(i), "aria-expanded": "false" }, "Read more") : null,
      r.ownerReply ? h("div", { class: "lv-reply" }, h("span", { class: "lv-reply-label" }, "Response from the owner"), h("p", { class: "lv-reply-text" }, r.ownerReply.text)) : null
    );
  }
  function dots(n) {
    return h(
      "div",
      { class: "lv-dots", role: "group", "aria-label": "Choose a review" },
      ...Array.from(
        { length: n },
        (_, i) => h("button", { class: "lv-dot", type: "button", "data-action": "go", "data-index": String(i), "aria-label": `Review ${i + 1} of ${n}`, ...i === 0 ? { "aria-current": "true" } : {} })
      )
    );
  }
  function creditHref(requested) {
    const href = safeHref(requested);
    if (href) {
      const host = new URL(href).hostname.toLowerCase();
      if (host === "laudvi.com" || host.endsWith(".laudvi.com")) return href;
    }
    return LAUDVI_CREDIT_URL;
  }
  function credit(p) {
    return h("a", { class: "lv-credit", href: creditHref(p.links.poweredBy), target: "_blank", rel: "nofollow sponsored noopener" }, LAUDVI_CREDIT_TEXT);
  }
  function footer(p, compact, withCredit) {
    const all = safeHref(p.links.googleReviews);
    const write = safeHref(p.links.writeReview);
    const parts = [
      compact ? null : h("span", { class: "lv-attribution" }, "Reviews from Google"),
      !compact && all ? h("a", { class: "lv-link", href: all, ...GOOGLE }, "See all reviews on Google") : null,
      write ? h("a", { class: compact ? "lv-link lv-link-quiet" : "lv-link", href: write, ...GOOGLE }, "Write a review") : null,
      withCredit ? credit(p) : null
    ];
    return parts.some(Boolean) ? h("footer", { class: "lv-footer" }, ...parts) : null;
  }
  function closeButton() {
    return h("button", { class: "lv-close", type: "button", "data-action": "close", "aria-label": "Hide Google rating" }, "×");
  }
  function shell(p, layout, body, withCredit, extraClass = "", float = null) {
    const theme = p.appearance.theme;
    return {
      tag: "section",
      attrs: { class: `lv-widget lv-${layout} lv-${theme}${extraClass}${float ? ` lv-float lv-float-${float}` : ""}`, "aria-label": `Google reviews for ${p.business.name}` },
      style: { "--lv-accent": readableAccent(p.appearance.accentColor, theme), "--lv-radius": `${p.appearance.cornerRadius}px` },
      children: [...float ? [closeButton()] : [], ...body, layout === "rating" ? withCredit ? creditOnly(p) : null : footer(p, layout === "badge", withCredit)]
    };
  }
  function badge(p, locale) {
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
          count ? href ? h("a", { class: "lv-total", href, ...GOOGLE }, count) : h("span", { class: "lv-total" }, count) : null
        )
      )
    );
  }
  function creditOnly(p) {
    return h("footer", { class: "lv-footer" }, credit(p));
  }
  function panelToggle(cls, label, parts) {
    return h("button", { class: cls, type: "button", "data-action": "panel", "aria-expanded": "false", "aria-controls": "lv-panel", "aria-label": `${label}. Show recent reviews.` }, ...parts);
  }
  function reviewPanel(p, now, locale) {
    const reviews = p.reviews.slice(0, PANEL_REVIEWS);
    const all = safeHref(p.links.googleReviews);
    const write = safeHref(p.links.writeReview);
    const cta = ctaButton(p);
    return h(
      "div",
      { class: "lv-panel", id: "lv-panel", role: "region", "aria-label": "Recent Google reviews", hidden: "" },
      h("p", { class: "lv-panel-title" }, "Recent Google reviews"),
      reviews.length > 0 ? h("ul", { class: "lv-panel-list", role: "list" }, ...reviews.map((r, i) => h("li", { class: "lv-cell" }, card(r, i, now, locale)))) : h("p", { class: "lv-empty" }, "No Google reviews yet. Be the first to leave one."),
      // The actions stay pinned to the panel's bottom edge while the reviews scroll (small screens).
      cta || all || write ? h(
        "div",
        { class: "lv-panel-foot" },
        cta,
        all || write ? h(
          "div",
          { class: "lv-panel-links" },
          all ? h("a", { class: "lv-link", href: all, ...GOOGLE }, "See all reviews on Google") : null,
          write ? h("a", { class: "lv-link", href: write, ...GOOGLE }, "Write a review") : null
        ) : null
      ) : null
    );
  }
  function rating(p, opts, panel = false) {
    const { average, total } = p.rating;
    const href = ratingHref(p, opts.link);
    const avg = average != null ? formatAverage(average, opts.locale) : null;
    const count = total != null ? `${total.toLocaleString(opts.locale)} Google ${total === 1 ? "review" : "reviews"}` : null;
    const label = avg ? [`Rated ${avg} out of 5 on Google`, count ? `from ${count}` : null].filter(Boolean).join(" ") : count != null ? count : "Google reviews";
    const parts = [
      h("span", { class: "lv-rating-source", "aria-hidden": "true" }, avg ? "Google rating" : "Google reviews"),
      avg ? h("strong", { class: "lv-rating-score", "aria-hidden": "true" }, avg) : null,
      average != null ? { ...stars(average, label, "lg"), attrs: { class: "lv-stars lv-stars-lg", "aria-hidden": "true" } } : null,
      count ? h("span", { class: "lv-rating-count", "aria-hidden": "true" }, count) : avg ? null : h("span", { class: "lv-rating-count", "aria-hidden": "true" }, "See our reviews")
    ];
    if (panel) return panelToggle("lv-rating-body", label, parts);
    return href ? h("a", { class: "lv-rating-body", href, ...GOOGLE, "aria-label": `${label}. Opens Google in a new tab.` }, ...parts) : h("div", { class: "lv-rating-body", role: "img", "aria-label": label }, ...parts);
  }
  function resolveRatingStyle(requested) {
    return RATING_STYLES.includes(requested) ? requested : "compact";
  }
  function ratingWord(average) {
    if (average == null || !Number.isFinite(average)) return null;
    const shown = Math.round(average * 10) / 10;
    if (shown >= 4.5) return "Excellent";
    if (shown >= 4) return "Very good";
    if (shown >= 3.5) return "Good";
    return null;
  }
  function spotlight(p, opts, panel = false) {
    const { average, total } = p.rating;
    const href = ratingHref(p, opts.link);
    const avg = average != null ? formatAverage(average, opts.locale) : null;
    const word = ratingWord(average);
    const reviews = total != null ? `${total.toLocaleString(opts.locale)} ${total === 1 ? "review" : "reviews"}` : null;
    const label = avg ? [`${word ? `${word}. ` : ""}Rated ${avg} out of 5 on Google`, reviews ? `from ${reviews}` : null].filter(Boolean).join(" ") : reviews ? `${reviews} on Google` : "Google reviews";
    const hide = { "aria-hidden": "true" };
    const parts = [
      h("span", { class: "lv-spot-word", ...hide }, word != null ? word : avg ? `${avg} out of 5` : "Our reviews"),
      average != null ? { ...stars(average, label, "lg"), attrs: { class: "lv-stars lv-spot-stars", ...hide } } : null,
      h("span", { class: "lv-spot-count", ...hide }, [word && avg ? `${avg} out of 5` : null, reviews ? `Based on ${reviews}` : avg ? null : "See them on Google"].filter(Boolean).join(" · ")),
      h("span", { class: "lv-spot-source", ...hide }, "Google reviews")
    ];
    if (panel) return panelToggle("lv-spot-body", label, parts);
    return href ? h("a", { class: "lv-spot-body", href, ...GOOGLE, "aria-label": `${label}. Opens Google in a new tab.` }, ...parts) : h("div", { class: "lv-spot-body", role: "img", "aria-label": label }, ...parts);
  }
  function buildWidget(p, opts = {}) {
    var _a;
    const now = (_a = opts.now) != null ? _a : /* @__PURE__ */ new Date();
    const layout = resolveLayout(opts.layout, p.appearance.layout);
    const count = resolveCount(opts.count, p.appearance.reviewCount);
    const reviews = p.reviews.slice(0, count);
    const withCredit = opts.credit === true;
    const float = resolveFloat(opts.float, layout);
    const row = float ? null : ctaRow(p);
    if (layout === "badge") return shell(p, "badge", [badge(p, opts.locale), row], withCredit, "", float);
    if (layout === "rating") {
      const panel = resolvePanel(opts.panel, layout, float) !== null;
      const body = [panel ? reviewPanel(p, now, opts.locale) : null, resolveRatingStyle(opts.style) === "spotlight" ? spotlight(p, opts, panel) : rating(p, opts, panel), row];
      return shell(p, "rating", panel ? body : body.slice(1), withCredit, resolveRatingStyle(opts.style) === "spotlight" ? " lv-spotlight" : "", float);
    }
    const carousel = layout === "carousel" && reviews.length > 0;
    const nav = carousel ? h(
      "div",
      { class: "lv-nav-group" },
      h("button", { class: "lv-nav lv-prev", type: "button", "data-action": "prev", "aria-label": "Previous reviews" }, "‹"),
      h("button", { class: "lv-nav lv-next", type: "button", "data-action": "next", "aria-label": "Next reviews" }, "›")
    ) : null;
    const head = header(p, opts.locale, nav, freshness(reviews, now, opts.locale));
    if (reviews.length === 0) {
      return shell(p, layout, [head, h("p", { class: "lv-empty" }, "No Google reviews yet. Be the first to leave one."), row], withCredit);
    }
    const items = reviews.map(
      (r, i) => layout === "carousel" ? h("li", { class: "lv-slide", role: "group", "aria-roledescription": "slide", "aria-label": `${i + 1} of ${reviews.length}` }, card(r, i, now, opts.locale)) : h("li", { class: "lv-cell" }, card(r, i, now, opts.locale))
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
          reviews.length > 1 ? dots(reviews.length) : null
        ),
        row
      ],
      withCredit
    );
  }
  function buildLoading(layout) {
    const n = layout === "badge" || layout === "rating" ? 0 : 3;
    return h(
      "section",
      { class: `lv-widget lv-${layout} lv-light lv-loading`, "aria-busy": "true", "aria-label": "Loading Google reviews" },
      h("div", { class: "lv-summary lv-skeleton" }),
      ...Array.from({ length: n }, () => h("div", { class: "lv-card lv-skeleton", "aria-hidden": "true" }))
    );
  }

  // lib/widget/renderer/styles.ts
  var WIDGET_CSS = `
:host{all:initial;display:block;font:inherit;color:inherit}
*,*::before,*::after{box-sizing:border-box}
.lv-widget{container-type:inline-size;font:inherit;font-size:16px;line-height:1.55;-webkit-font-smoothing:antialiased;
--lv-bg:#ffffff;--lv-fg:#1c1f23;--lv-muted:#5c636b;--lv-line:#e4e6ea;--lv-card:#ffffff;--lv-soft:#f6f7f9;--lv-star:#c27c0e;--lv-star-off:#d5d8dd;--lv-shadow:0 1px 2px rgba(20,24,30,.06),0 4px 14px rgba(20,24,30,.06);
color:var(--lv-fg);background:transparent;--r:var(--lv-radius,12px)}
.lv-dark{--lv-bg:#17191c;--lv-fg:#eceef1;--lv-muted:#a5abb3;--lv-line:#2d3137;--lv-card:#1f2226;--lv-soft:#24282d;--lv-star:#f0b43c;--lv-star-off:#454a52;--lv-shadow:0 1px 2px rgba(0,0,0,.4)}
.lv-dark.lv-carousel,.lv-dark.lv-grid{background:var(--lv-bg);padding:20px;border-radius:var(--r)}
a{color:var(--lv-accent);text-decoration:none;text-underline-offset:3px}
a:hover{text-decoration:underline}
ul{list-style:none;margin:0;padding:0}
p{margin:0}
.lv-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px 20px;flex-wrap:wrap;margin-bottom:18px}
.lv-summary{display:grid;gap:4px}
.lv-source{font-size:.8125em;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--lv-muted)}
.lv-score{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px}
.lv-average{font-size:2.125em;line-height:1;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.lv-total{font-size:.9375em;color:var(--lv-muted)}
.lv-fresh{font-size:.8125em;color:var(--lv-muted)}
a.lv-total{color:var(--lv-accent);font-weight:500}
.lv-stars{position:relative;display:inline-block;width:max-content;align-self:flex-start;justify-self:start;line-height:1;letter-spacing:2px;white-space:nowrap}
.lv-stars-sm{font-size:.95em}
.lv-stars-lg{font-size:1.25em}
.lv-stars-track{color:var(--lv-star-off)}
.lv-stars-fill{position:absolute;inset:0 auto 0 0;width:var(--lv-fill,0%);overflow:hidden;color:var(--lv-star)}
.lv-nav-group{display:flex;gap:8px}
.lv-nav{width:40px;height:40px;border-radius:50%;border:1px solid var(--lv-line);background:var(--lv-card);color:var(--lv-fg);font:inherit;font-size:22px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:var(--lv-shadow)}
.lv-nav:hover{border-color:var(--lv-accent);color:var(--lv-accent)}
.lv-card{background:var(--lv-card);border:1px solid var(--lv-line);border-radius:var(--r);box-shadow:var(--lv-shadow);padding:20px;display:flex;flex-direction:column;gap:10px;height:100%}
.lv-card-head{display:flex;align-items:center;gap:12px}
.lv-avatar{width:40px;height:40px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:.95em;color:#ffffff}
.lv-tone-0{background:#3b6e8f}.lv-tone-1{background:#7a5c99}.lv-tone-2{background:#3f7f62}.lv-tone-3{background:#9a5b3c}.lv-tone-4{background:#58657a}.lv-tone-5{background:#8a4f6a}
.lv-who{display:grid;min-width:0}
.lv-author{font-weight:600;overflow-wrap:anywhere;line-height:1.3}
.lv-date{color:var(--lv-muted);font-size:.8125em}
.lv-text{overflow-wrap:anywhere;white-space:pre-line;font-size:.9688em;line-height:1.6}
.lv-clamp{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
.lv-open .lv-clamp{display:block}
.lv-muted{color:var(--lv-muted)}
.lv-text.lv-muted{font-style:italic;font-size:.9em}
.lv-more{align-self:flex-start;background:none;border:0;padding:0;font:inherit;font-size:.9em;font-weight:600;color:var(--lv-accent);cursor:pointer}
.lv-more:hover{text-decoration:underline}
.lv-reply{margin-top:auto;padding:12px 14px;border-radius:calc(var(--r) * .6);background:var(--lv-soft)}
.lv-reply-label{display:block;font-size:.75em;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--lv-muted)}
.lv-reply-text{margin-top:4px;font-size:.9em;overflow-wrap:anywhere}
.lv-empty{padding:28px 20px;text-align:center;color:var(--lv-muted);background:var(--lv-soft);border-radius:var(--r)}
.lv-footer{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin-top:18px;font-size:.8438em;color:var(--lv-muted)}
.lv-link{font-weight:500}
.lv-credit{margin-left:auto;color:var(--lv-muted)}
.lv-grid-list{display:grid;gap:16px;grid-template-columns:1fr}
@container (min-width:560px){.lv-grid-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container (min-width:900px){.lv-grid-list{grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}}
.lv-carousel{position:relative}
.lv-dots{display:none;justify-content:center;flex-wrap:wrap;gap:0;margin-top:2px}
.lv-dot{width:24px;height:24px;padding:0;border:0;background:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.lv-dot::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--lv-line)}
.lv-dot[aria-current="true"]::before{background:var(--lv-accent);transform:scale(1.25)}
@container (max-width:559px){.lv-dots{display:flex}}
.lv-track{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:2px 2px 14px;scrollbar-width:thin;scrollbar-color:var(--lv-line) transparent;overscroll-behavior-x:contain}
.lv-slide{flex:0 0 88%;scroll-snap-align:start;display:flex}
.lv-slide>.lv-card{width:100%}
@container (min-width:560px){.lv-slide{flex-basis:calc((100% - 16px) / 2)}}
@container (min-width:900px){.lv-slide{flex-basis:calc((100% - 32px) / 3)}}
@container (max-width:479px){.lv-nav-group{display:none}.lv-card{padding:16px}.lv-average{font-size:1.875em}}
.lv-badge{display:block}
.lv-badge-body{display:inline-grid;gap:4px;padding:14px 18px;background:var(--lv-card);border:1px solid var(--lv-line);border-radius:var(--r);box-shadow:var(--lv-shadow)}
.lv-badge-label{font-size:.75em;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--lv-muted)}
.lv-badge-row{display:flex;align-items:center;gap:14px}
.lv-badge-score{font-size:2.25em;line-height:1;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.lv-badge-meta{display:grid;gap:4px}
.lv-badge .lv-footer{margin-top:8px;font-size:.8em}.lv-badge .lv-credit{margin-left:0}
.lv-rating{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px}
.lv-rating-body{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 10px;max-width:100%;padding:10px 18px;border-radius:999px;border:1px solid var(--lv-line);background:var(--lv-card);color:var(--lv-fg);line-height:1.2}
a.lv-rating-body{color:var(--lv-fg)}
a.lv-rating-body:hover{text-decoration:none;border-color:var(--lv-accent)}
a.lv-rating-body:hover .lv-rating-count{text-decoration:underline}
.lv-rating-source{font-size:.75em;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--lv-muted)}
.lv-rating-score{font-size:1.25em;font-weight:700;font-variant-numeric:tabular-nums}
.lv-rating-count{font-size:.875em;color:var(--lv-muted);white-space:nowrap}
.lv-rating .lv-footer{margin-top:0;justify-content:center;font-size:.75em}.lv-rating .lv-credit{margin-left:0}
@container (max-width:340px){.lv-rating-body{border-radius:var(--r);flex-direction:column;gap:2px}}
:focus-visible{outline:3px solid var(--lv-accent);outline-offset:2px;border-radius:4px}
.lv-spotlight{--lv-spot-bg:#0e1a2f;--lv-spot-fg:#ffffff;--lv-spot-muted:#c3cddd;--lv-spot-star:#f5b93a;--lv-spot-off:#3a4a66}
.lv-spot-body{display:inline-flex;flex-direction:column;align-items:center;gap:6px;width:min(100%,340px);padding:24px 28px 20px;border-radius:var(--r);color:var(--lv-spot-fg);text-align:center;
background-color:var(--lv-spot-bg);background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.045) 0 1px,transparent 1px 16px),repeating-linear-gradient(-45deg,rgba(255,255,255,.045) 0 1px,transparent 1px 16px);
box-shadow:0 1px 2px rgba(0,0,0,.25),0 8px 24px rgba(14,26,47,.25)}
a.lv-spot-body,a.lv-spot-body:hover{color:var(--lv-spot-fg);text-decoration:none}
a.lv-spot-body:hover .lv-spot-count{text-decoration:underline}
.lv-spot-word{font-size:1.875em;line-height:1.1;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.lv-spot-stars{font-size:1.75em;letter-spacing:4px}
.lv-spot-stars .lv-stars-track{color:var(--lv-spot-off)}.lv-spot-stars .lv-stars-fill{color:var(--lv-spot-star)}
.lv-spot-count{font-size:.9375em;color:var(--lv-spot-muted)}
.lv-spot-source{margin-top:4px;font-size:.75em;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--lv-spot-muted)}
a.lv-spot-body:focus-visible{outline-color:var(--lv-spot-star);outline-offset:-5px;border-radius:var(--r)}
@container (max-width:340px){.lv-spot-body{padding:20px 16px 16px}.lv-spot-word{font-size:1.5em}.lv-spot-stars{font-size:1.5em}}
a.lv-rating-body:focus-visible{border-radius:999px}
@container (max-width:340px){a.lv-rating-body:focus-visible{border-radius:var(--r)}}
.lv-skeleton{min-height:140px;background:var(--lv-soft);border:1px solid var(--lv-line);border-radius:var(--r);animation:lv-pulse 1.4s ease-in-out infinite}
.lv-summary.lv-skeleton{min-height:44px;max-width:260px}
.lv-loading{display:grid;gap:16px}
@container (min-width:560px){.lv-loading:not(.lv-badge){grid-template-columns:repeat(3,minmax(0,1fr))}.lv-loading .lv-summary{grid-column:1/-1}}
@keyframes lv-pulse{50%{opacity:.55}}
.lv-widget[hidden]{display:none!important}
.lv-float{position:fixed;z-index:2147483000;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:min(460px,calc(100% - 32px));margin:0;display:flex;flex-direction:column;gap:6px;pointer-events:none}
.lv-float-right{right:16px;align-items:flex-end}
.lv-float-left{left:16px;align-items:flex-start}
.lv-float>*{pointer-events:auto}
.lv-float .lv-rating-body,.lv-float .lv-badge-body{box-shadow:0 2px 12px rgba(20,24,30,.16)}
.lv-float .lv-footer{margin-top:0;padding:2px 10px;border-radius:999px;border:1px solid var(--lv-line);background:var(--lv-card)}
.lv-close{width:32px;height:32px;padding:0;border-radius:50%;border:1px solid var(--lv-line);background:var(--lv-card);color:var(--lv-muted);font:inherit;font-size:20px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.lv-close:hover{color:var(--lv-fg);border-color:var(--lv-accent)}
@media (max-width:480px){.lv-float{bottom:calc(12px + env(safe-area-inset-bottom,0px));width:calc(100% - 24px)}.lv-float-right{right:12px}.lv-float-left{left:12px}.lv-float .lv-rating-source{display:none}.lv-float .lv-rating-body{padding:8px 14px}.lv-float .lv-spot-body{width:auto;padding:14px 20px 12px}.lv-float .lv-spot-word{font-size:1.25em}.lv-float .lv-spot-stars{font-size:1.25em}}
@media print{.lv-float{display:none}}
button.lv-rating-body,button.lv-spot-body{font:inherit;cursor:pointer;margin:0;text-align:center}
button.lv-spot-body{border:0}
button.lv-rating-body:hover{border-color:var(--lv-accent)}
button.lv-rating-body:hover .lv-rating-count,button.lv-spot-body:hover .lv-spot-count{text-decoration:underline}
.lv-panel{width:min(100%,380px);max-height:min(62vh,540px);overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:10px;padding:14px;text-align:left;background:var(--lv-card);color:var(--lv-fg);border:1px solid var(--lv-line);border-radius:var(--r);box-shadow:0 2px 12px rgba(20,24,30,.16)}
.lv-panel[hidden]{display:none}
.lv-panel-title{font-size:.9375em;font-weight:700}
.lv-panel-list{display:grid;gap:10px}
.lv-panel .lv-card{padding:14px;box-shadow:none;background:var(--lv-soft);border-color:transparent}
.lv-panel .lv-avatar{width:32px;height:32px}
.lv-panel-foot{position:sticky;bottom:-14px;margin:0 -14px -14px;padding:10px 14px 12px;display:grid;gap:8px;background:var(--lv-card);border-top:1px solid var(--lv-line)}
.lv-panel-links{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.875em}
.lv-cta{display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:999px;background:var(--lv-accent);color:#ffffff;font-weight:600}
.lv-dark .lv-cta{color:#17191c}
a.lv-cta:hover{text-decoration:none;filter:brightness(1.08)}
.lv-cta-row{display:flex;margin-top:16px}.lv-cta-row .lv-cta{display:inline-flex}
.lv-badge .lv-cta-row{margin-top:10px}.lv-rating .lv-cta-row{margin-top:4px}
.lv-cta-num{display:none}
@media (hover:hover) and (pointer:fine){.lv-cta-num{display:inline;margin-left:.45em;font-weight:500}}
@media (prefers-reduced-motion:reduce){.lv-track{scroll-behavior:auto}.lv-skeleton{animation:none}}
@media (forced-colors:active){.lv-stars-fill{color:CanvasText}.lv-spot-body{border:1px solid CanvasText}.lv-card,.lv-badge-body,.lv-rating-body,.lv-nav,.lv-close,.lv-panel{border-color:CanvasText}.lv-cta{border:1px solid CanvasText}.lv-avatar{forced-color-adjust:none}.lv-dot::before{forced-color-adjust:none;background:GrayText}.lv-dot[aria-current="true"]::before{background:CanvasText}}
`;

  // lib/widget/renderer/build-flags-wordpress.ts
  var CREDIT_DEFAULT = false;
  function allowedDevApi() {
    return false;
  }

  // lib/widget/renderer/mount.ts
  var DEFAULT_API_ORIGIN = "https://www.laudvi.com";
  var MOUNTED = "data-laudvi-mounted";
  function apiOrigin(requested) {
    if (!requested) return DEFAULT_API_ORIGIN;
    try {
      const u = new URL(requested);
      const host = u.hostname.toLowerCase();
      const laudvi = u.protocol === "https:" && (host === "laudvi.com" || host.endsWith(".laudvi.com"));
      const local = allowedDevApi(u);
      if ((laudvi || local) && !u.username && !u.password) return u.origin;
    } catch {
    }
    return DEFAULT_API_ORIGIN;
  }
  var sheet;
  function attachRoot(host) {
    var _a;
    const root = (_a = host.shadowRoot) != null ? _a : typeof host.attachShadow === "function" ? host.attachShadow({ mode: "open" }) : null;
    if (!root) return null;
    if ("adoptedStyleSheets" in root) {
      if (sheet === void 0) {
        try {
          sheet = new CSSStyleSheet();
          sheet.replaceSync(WIDGET_CSS);
        } catch {
          sheet = null;
        }
      }
      if (sheet) {
        root.adoptedStyleSheets = [sheet];
        return root;
      }
    }
    const style = document.createElement("style");
    style.textContent = WIDGET_CSS;
    root.replaceChildren(style);
    return root;
  }
  function paint(root, tree) {
    const keep = Array.from(root.childNodes).filter((n) => n.nodeName === "STYLE");
    root.replaceChildren(...keep, ...tree ? [toDom(document, tree)] : []);
  }
  function wire(root) {
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.addEventListener("click", (e) => {
      var _a, _b, _c, _d, _e, _f, _g;
      const counted = (_b = (_a = e.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, "a[data-count]");
      const count = counters.get(root);
      if (counted && count) count(counted.getAttribute("data-count") === "cta" ? "cta_click" : "review_click");
      const target = (_d = (_c = e.target) == null ? void 0 : _c.closest) == null ? void 0 : _d.call(_c, "[data-action]");
      if (!target) return;
      const action = target.getAttribute("data-action");
      if (action === "panel") {
        togglePanel(target);
        return;
      }
      if (action === "close") {
        (_e = target.closest(".lv-widget")) == null ? void 0 : _e.setAttribute("hidden", "");
        return;
      }
      if (action === "more") {
        const card2 = target.closest(".lv-card");
        const open = (_f = card2 == null ? void 0 : card2.classList.toggle("lv-open")) != null ? _f : false;
        target.setAttribute("aria-expanded", String(open));
        target.textContent = open ? "Show less" : "Read more";
        return;
      }
      const track = (_g = target.closest(".lv-widget")) == null ? void 0 : _g.querySelector(".lv-track");
      if (track && action === "go") {
        const slide = track.children[Number(target.getAttribute("data-index"))];
        if (slide) track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: reduced ? "auto" : "smooth" });
        return;
      }
      if (track && (action === "prev" || action === "next")) {
        track.scrollBy({ left: (action === "next" ? 1 : -1) * track.clientWidth * 0.9, behavior: reduced ? "auto" : "smooth" });
      }
    });
    let frame = 0;
    root.addEventListener(
      "scroll",
      (e) => {
        var _a;
        const track = e.target;
        if (!((_a = track == null ? void 0 : track.classList) == null ? void 0 : _a.contains("lv-track")) || frame) return;
        frame = requestAnimationFrame(() => {
          var _a2;
          frame = 0;
          const slides = Array.from(track.children);
          if (slides.length === 0) return;
          const x = track.scrollLeft;
          let current = 0;
          slides.forEach((s, i) => {
            if (Math.abs(s.offsetLeft - track.offsetLeft - x) < Math.abs(slides[current].offsetLeft - track.offsetLeft - x)) current = i;
          });
          (_a2 = track.parentElement) == null ? void 0 : _a2.querySelectorAll(".lv-dot").forEach((d, i) => i === current ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
        });
      },
      { capture: true, passive: true }
    );
    root.addEventListener("keydown", (e) => {
      var _a, _b;
      const ev = e;
      if (ev.key === "Escape") {
        const toggle = root.querySelector('[data-action="panel"][aria-expanded="true"]');
        if (toggle) {
          togglePanel(toggle);
          toggle.focus();
        }
        return;
      }
      const track = (_b = (_a = ev.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, ".lv-track");
      if (!track || ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      ev.preventDefault();
      track.scrollBy({ left: (ev.key === "ArrowRight" ? 1 : -1) * track.clientWidth * 0.9, behavior: reduced ? "auto" : "smooth" });
    });
  }
  function togglePanel(toggle) {
    const widget = toggle.closest(".lv-widget");
    const panel = widget == null ? void 0 : widget.querySelector(".lv-panel");
    if (!widget || !panel) return;
    const open = panel.hasAttribute("hidden");
    if (open) panel.removeAttribute("hidden");
    else panel.setAttribute("hidden", "");
    toggle.setAttribute("aria-expanded", String(open));
    widget.classList.toggle("lv-panel-open", open);
  }
  function creditFrom(attr) {
    return attr === "on" ? true : attr === "off" ? false : CREDIT_DEFAULT;
  }
  function optionsFrom(host) {
    return { layout: host.getAttribute("data-layout"), count: host.getAttribute("data-count"), link: host.getAttribute("data-link"), style: host.getAttribute("data-style"), float: host.getAttribute("data-float"), panel: host.getAttribute("data-panel"), credit: creditFrom(host.getAttribute("data-credit")) };
  }
  var wired = /* @__PURE__ */ new WeakSet();
  var IMPRESSION_RATIO = 0.5;
  var IMPRESSION_MS = 1e3;
  var counters = /* @__PURE__ */ new WeakMap();
  function countsFrom(attr) {
    return attr === "on";
  }
  function sendCount(url, kind, fetchImpl = fetch) {
    try {
      void fetchImpl(url, { method: "POST", body: kind, keepalive: true, credentials: "omit", referrerPolicy: "no-referrer", mode: "cors" }).catch(() => {
      });
    } catch {
    }
  }
  function startCounting(root, url, fetchImpl) {
    const send = (kind) => sendCount(url, kind, fetchImpl);
    counters.set(root, send);
    send("load");
    const widget = root.querySelector(".lv-widget");
    if (!widget || typeof IntersectionObserver === "undefined") return;
    let timer;
    let counted = false;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting && e.intersectionRatio >= IMPRESSION_RATIO);
        if (visible && !timer && !counted) {
          timer = setTimeout(() => {
            counted = true;
            io.disconnect();
            send("impression");
          }, IMPRESSION_MS);
        } else if (!visible && timer) {
          clearTimeout(timer);
          timer = void 0;
        }
      },
      { threshold: [0, IMPRESSION_RATIO] }
    );
    io.observe(widget);
  }
  function render(host, payload, opts = {}) {
    const root = attachRoot(host);
    if (!root) return;
    if (!wired.has(root)) {
      wire(root);
      wired.add(root);
    }
    paint(root, payload && payload.v === WIDGET_CONTRACT_VERSION && payload.status === "ok" ? buildWidget(payload, opts) : null);
  }
  async function mount(host, fetchImpl = fetch) {
    var _a;
    if (host.hasAttribute(MOUNTED)) return;
    host.setAttribute(MOUNTED, "");
    const key = (_a = host.getAttribute("data-laudvi-widget")) != null ? _a : "";
    const opts = optionsFrom(host);
    const root = attachRoot(host);
    if (!root) return;
    const layout = resolveLayout(opts.layout, "carousel");
    paint(root, resolveFloat(opts.float, layout) ? null : buildLoading(layout));
    let payload = null;
    if (/^[A-Za-z0-9_-]{32}$/.test(key)) {
      const count = opts.count && /^(?:[3-9]|1[0-2])$/.test(String(opts.count)) ? `?count=${opts.count}` : "";
      try {
        const res = await fetchImpl(`${apiOrigin(host.getAttribute("data-laudvi-api"))}/api/widget/v1/${key}${count}`, { credentials: "omit", mode: "cors" });
        payload = await res.json();
      } catch {
        payload = null;
      }
    }
    render(host, payload, opts);
    if (countsFrom(host.getAttribute("data-counts")) && payload && payload.v === WIDGET_CONTRACT_VERSION && payload.status === "ok" && host.shadowRoot) {
      startCounting(host.shadowRoot, `${apiOrigin(host.getAttribute("data-laudvi-api"))}/api/widget/v1/${key}/count`, fetchImpl);
    }
  }
  function mountAll(scope = document) {
    var _a;
    (_a = scope.querySelectorAll) == null ? void 0 : _a.call(scope, "[data-laudvi-widget]").forEach((el) => void mount(el));
  }
  function watch() {
    mountAll();
    if (typeof MutationObserver === "undefined") return;
    new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => {
        var _a;
        return n.nodeType === 1 && (((_a = n.matches) == null ? void 0 : _a.call(n, "[data-laudvi-widget]")) ? void mount(n) : mountAll(n));
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  // lib/widget/renderer/version.ts
  var RENDERER_VERSION = "1.11.0";

  // lib/widget/renderer/entry.ts
  var w = window;
  if (!w.LaudviWidget) {
    w.LaudviWidget = { version: RENDERER_VERSION, contract: WIDGET_CONTRACT_VERSION, render, mount, mountAll };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch, { once: true });
    else watch();
  }
})();
