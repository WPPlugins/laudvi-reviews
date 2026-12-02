// SPDX-License-Identifier: GPL-2.0-or-later — Laudvi Review Showcase renderer (see lib/widget/renderer/LICENSE.md).
// WEBREV-001 M3 — a tiny element-tree → DOM step. Every piece of review data reaches the page as a
// text node (createTextNode) or through an allow-listed attribute; nothing is ever parsed as
// HTML (no innerHTML, no insertAdjacentHTML). Inline styles are set through the CSSOM
// (style.setProperty), which strict Content-Security-Policies allow.

export type VNode = {
  tag: string;
  attrs?: Record<string, string>;
  style?: Record<string, string>;
  children?: Array<VNode | string | null | false>;
};

export function h(tag: string, attrs: Record<string, string | null | undefined | false> = {}, ...children: Array<VNode | string | null | false>): VNode {
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined && v !== false) clean[k] = v;
  return { tag, attrs: clean, children };
}

const TAGS = new Set(["div", "section", "header", "footer", "ul", "li", "p", "span", "strong", "a", "button", "time", "blockquote", "article"]);
const ATTRS = new Set(["class", "id", "role", "href", "target", "rel", "type", "tabindex", "hidden", "datetime", "title", "data-action", "data-index", "data-count"]);

// A phone link for the contact button: tel: with digits only (the data is validated server-side too).
export function safeTelHref(url: string | null | undefined): string | null {
  return url && /^tel:[+]?[0-9]{7,15}$/.test(url) ? url : null;
}

// SHOWCASE-011: a "Text us" link: sms: with digits only and no message body (validated server-side too).
export function safeSmsHref(url: string | null | undefined): string | null {
  return url && /^sms:[+]?[0-9]{7,15}$/.test(url) ? url : null;
}

// Only https links, never credentials (the data is validated server-side too).
export function safeHref(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !u.username && !u.password ? u.toString() : null;
  } catch {
    return null;
  }
}

function allowed(name: string): boolean {
  return ATTRS.has(name) || /^aria-[a-z]+$/.test(name);
}

type Doc = Pick<Document, "createElement" | "createTextNode">;

export function toDom(doc: Doc, node: VNode | string): Node {
  if (typeof node === "string") return doc.createTextNode(node);
  if (!TAGS.has(node.tag)) throw new Error(`renderer: tag not allowed: ${node.tag}`);
  const el = doc.createElement(node.tag);
  for (const [name, value] of Object.entries(node.attrs ?? {})) {
    if (!allowed(name)) continue;
    if (name === "href") {
      const href = safeHref(value) ?? safeTelHref(value) ?? safeSmsHref(value);
      if (href) el.setAttribute("href", href);
      continue;
    }
    el.setAttribute(name, value);
  }
  for (const [prop, value] of Object.entries(node.style ?? {})) {
    if (/^--lv-[a-z-]+$/.test(prop)) (el as HTMLElement).style.setProperty(prop, value);
  }
  for (const child of node.children ?? []) if (child !== null && child !== false && child !== undefined) el.appendChild(toDom(doc, child));
  return el;
}
