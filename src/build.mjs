// SPDX-License-Identifier: GPL-2.0-or-later — Laudvi Reviews plugin.
// Rebuilds ../assets/laudvi-reviews.js from the TypeScript source in this folder, byte for byte.
//
//   npm install --no-save esbuild@0.28.2
//   node src/build.mjs
//
// The source is the Laudvi Review Showcase renderer. "./build-flags" resolves to
// build-flags-wordpress.ts, which holds this plugin's defaults: the "Powered by Laudvi.com" link
// is off unless the site owner turns it on, and only Laudvi's own https API is used. The output is
// deliberately not minified, so the shipped file can be read and checked.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));

export async function buildPluginRenderer() {
  const version = /RENDERER_VERSION = "([^"]+)"/.exec(readFileSync(join(here, "lib/widget/renderer/version.ts"), "utf8"))[1];
  const contract = Number(/WIDGET_CONTRACT_VERSION = (\d+)/.exec(readFileSync(join(here, "lib/widget/contract.ts"), "utf8"))[1]);
  const flags = join(here, "lib/widget/renderer/build-flags-wordpress.ts");
  const result = await build({
    entryPoints: [join(here, "lib/widget/renderer/entry.ts")],
    bundle: true,
    minify: false,
    plugins: [{ name: "laudvi-build-flags", setup: (b) => b.onResolve({ filter: /^\.\/build-flags$/ }, () => ({ path: flags })) }],
    absWorkingDir: here,
    format: "iife",
    target: ["es2019"],
    platform: "browser",
    charset: "utf8",
    legalComments: "none",
    write: false,
    banner: { js: `/*! Laudvi Review Showcase renderer ${version} (wordpress build) | contract v${contract} | GPL-2.0-or-later | https://www.laudvi.com */` },
  });
  return result.outputFiles[0].text.replace(/\r\n/g, "\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(join(here, "../assets/laudvi-reviews.js"), await buildPluginRenderer());
  console.log("built assets/laudvi-reviews.js");
}
