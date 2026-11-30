// SPDX-License-Identifier: GPL-2.0-or-later — Laudvi Review Showcase renderer (see lib/widget/renderer/LICENSE.md).
// WEBREV-001 M3 — bundle entry (built by scripts/build-widget.mjs: the hosted embed, and the
// WordPress plugin's readable copy). Exposes window.LaudviWidget for the live preview, then mounts
// every placeholder on the page. Loading the file twice is harmless.
import { WIDGET_CONTRACT_VERSION } from "../contract";
import { mount, mountAll, render, watch } from "./mount";
import { RENDERER_VERSION } from "./version";

type Api = { version: string; contract: number; render: typeof render; mount: typeof mount; mountAll: typeof mountAll };
const w = window as unknown as { LaudviWidget?: Api };

if (!w.LaudviWidget) {
  w.LaudviWidget = { version: RENDERER_VERSION, contract: WIDGET_CONTRACT_VERSION, render, mount, mountAll };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch, { once: true });
  else watch();
}
