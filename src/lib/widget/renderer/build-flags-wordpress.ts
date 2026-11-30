// SPDX-License-Identifier: GPL-2.0-or-later — Laudvi Review Showcase renderer (see lib/widget/renderer/LICENSE.md).
// LAUDVI-WP — the WordPress plugin's defaults (replaces build-flags.ts in the plugin build).

// WordPress.org plugin guideline 10: a "Powered by" link must be optional and off by default. The
// plugin's copy shows it only when the site owner turned it on (the plugin then adds
// data-credit="on"); with no attribute, or data-credit="off", there is no link.
export const CREDIT_DEFAULT = false;

// The plugin's copy only ever talks to Laudvi's own https hosts: no other API origin is allowed
// (the hosted embed's build also allows a local development API; this one never does).
export function allowedDevApi(): boolean {
  return false;
}
