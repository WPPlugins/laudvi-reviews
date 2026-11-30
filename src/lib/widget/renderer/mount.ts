// SPDX-License-Identifier: GPL-2.0-or-later — Laudvi Review Showcase renderer (see lib/widget/renderer/LICENSE.md).
// WEBREV-001 M3 — the browser side: find widget placeholders, fetch contract v1, render into a
// Shadow DOM, and wire the carousel / "Read more" controls. The same file runs as the hosted
// embed and inside the WordPress plugin, so it relies on nothing page-specific:
//   - no inline script and no document.currentScript (survives defer/delay/combine optimizers);
//   - idempotent (a placeholder is mounted once) and re-scans for placeholders added later by
//     page builders or AJAX (MutationObserver);
//   - styles through constructable stylesheets when available (strict-CSP friendly), else <style>;
//   - fetch without credentials; an unavailable widget renders nothing (no layout noise).
//
// Placeholder: <div data-laudvi-widget="KEY" data-layout="grid" data-count="6">
// Compact footer badge: data-layout="rating", optional data-link="reviews" (default) | "write",
// optional data-style="compact" (default) | "spotlight".
// "Powered by Laudvi.com": data-credit="on" shows it, data-credit="off" hides it, and without the
// attribute each distribution's default applies (build-flags.ts: hosted embed shows it;
// build-flags-wordpress.ts: the WordPress plugin's copy does not).

import { WIDGET_CONTRACT_VERSION, type EmbedLayout, type WidgetPayload } from "../contract";
import { buildLoading, buildWidget, resolveLayout, type RenderOptions } from "./model";
import { WIDGET_CSS } from "./styles";
import { toDom, type VNode } from "./vdom";
// The ONLY import of the per-build defaults (scripts/build-widget.mjs swaps this exact specifier).
import { allowedDevApi, CREDIT_DEFAULT } from "./build-flags";

export const DEFAULT_API_ORIGIN = "https://www.laudvi.com";
const MOUNTED = "data-laudvi-mounted";

// The API origin a placeholder may point at: Laudvi's own hosts (https), or a local server for
// development. Never any other site: markup injected into a merchant page (a comment, a page
// builder block) must not be able to make the widget show invented reviews from elsewhere.
export function apiOrigin(requested: string | null | undefined): string {
  if (!requested) return DEFAULT_API_ORIGIN;
  try {
    const u = new URL(requested);
    const host = u.hostname.toLowerCase();
    const laudvi = u.protocol === "https:" && (host === "laudvi.com" || host.endsWith(".laudvi.com"));
    const local = allowedDevApi(u);
    if ((laudvi || local) && !u.username && !u.password) return u.origin;
  } catch {
    /* fall through */
  }
  return DEFAULT_API_ORIGIN;
}

let sheet: CSSStyleSheet | null | undefined;
// Without Shadow DOM (very old browsers) the widget renders nothing: its styles must never reach
// the merchant's page, and the merchant's own content inside the placeholder is left alone.
function attachRoot(host: HTMLElement): ShadowRoot | null {
  const root = host.shadowRoot ?? (typeof host.attachShadow === "function" ? host.attachShadow({ mode: "open" }) : null);
  if (!root) return null;
  if ("adoptedStyleSheets" in root) {
    if (sheet === undefined) {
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

function paint(root: ShadowRoot, tree: VNode | null): void {
  const keep = Array.from(root.childNodes).filter((n) => n.nodeName === "STYLE");
  root.replaceChildren(...keep, ...(tree ? [toDom(document, tree)] : []));
}

function wire(root: ShadowRoot): void {
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.addEventListener("click", (e) => {
    const target = (e.target as Element | null)?.closest?.("[data-action]");
    if (!target) return;
    const action = target.getAttribute("data-action");
    if (action === "more") {
      const card = target.closest(".lv-card");
      const open = card?.classList.toggle("lv-open") ?? false;
      target.setAttribute("aria-expanded", String(open));
      target.textContent = open ? "Show less" : "Read more";
      return;
    }
    const track = target.closest(".lv-widget")?.querySelector(".lv-track") as HTMLElement | null;
    if (track && (action === "prev" || action === "next")) {
      track.scrollBy({ left: (action === "next" ? 1 : -1) * track.clientWidth * 0.9, behavior: reduced ? "auto" : "smooth" });
    }
  });
  root.addEventListener("keydown", (e) => {
    const ev = e as KeyboardEvent;
    const track = (ev.target as Element | null)?.closest?.(".lv-track") as HTMLElement | null;
    if (!track || (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight")) return;
    ev.preventDefault();
    track.scrollBy({ left: (ev.key === "ArrowRight" ? 1 : -1) * track.clientWidth * 0.9, behavior: reduced ? "auto" : "smooth" });
  });
}

export function creditFrom(attr: string | null): boolean {
  return attr === "on" ? true : attr === "off" ? false : CREDIT_DEFAULT;
}

function optionsFrom(host: HTMLElement): RenderOptions {
  return { layout: host.getAttribute("data-layout"), count: host.getAttribute("data-count"), link: host.getAttribute("data-link"), style: host.getAttribute("data-style"), credit: creditFrom(host.getAttribute("data-credit")) };
}

const wired = new WeakSet<ShadowRoot>();

// Render a payload into a host element (also used by the live preview with synthetic data). Here the
// credit is shown only when opts.credit is true; the data-credit defaults apply to mount() only.
export function render(host: HTMLElement, payload: WidgetPayload | null, opts: RenderOptions = {}): void {
  const root = attachRoot(host);
  if (!root) return;
  if (!wired.has(root)) {
    wire(root);
    wired.add(root);
  }
  paint(root, payload && payload.v === WIDGET_CONTRACT_VERSION && payload.status === "ok" ? buildWidget(payload, opts) : null);
}

export async function mount(host: HTMLElement, fetchImpl: typeof fetch = fetch): Promise<void> {
  if (host.hasAttribute(MOUNTED)) return;
  host.setAttribute(MOUNTED, "");
  const key = host.getAttribute("data-laudvi-widget") ?? "";
  const opts = optionsFrom(host);
  const root = attachRoot(host);
  if (!root) return;
  paint(root, buildLoading(resolveLayout(opts.layout, "carousel" as EmbedLayout)));
  let payload: WidgetPayload | null = null;
  if (/^[A-Za-z0-9_-]{32}$/.test(key)) {
    const count = opts.count && /^(?:[3-9]|1[0-2])$/.test(String(opts.count)) ? `?count=${opts.count}` : "";
    try {
      const res = await fetchImpl(`${apiOrigin(host.getAttribute("data-laudvi-api"))}/api/widget/v1/${key}${count}`, { credentials: "omit", mode: "cors" });
      payload = (await res.json()) as WidgetPayload;
    } catch {
      payload = null;
    }
  }
  render(host, payload, opts);
}

export function mountAll(scope: ParentNode = document): void {
  scope.querySelectorAll?.<HTMLElement>("[data-laudvi-widget]").forEach((el) => void mount(el));
}

export function watch(): void {
  mountAll();
  if (typeof MutationObserver === "undefined") return;
  new MutationObserver((records) => {
    for (const r of records) r.addedNodes.forEach((n) => n.nodeType === 1 && ((n as Element).matches?.("[data-laudvi-widget]") ? void mount(n as HTMLElement) : mountAll(n as Element)));
  }).observe(document.documentElement, { childList: true, subtree: true });
}
