=== Laudvi Reviews ===
Contributors: laudvi
Tags: reviews, google reviews, testimonials, review widget
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 0.3.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Show your business's Google reviews from your Laudvi account as a badge, carousel or grid.

== Description ==

[Laudvi](https://www.laudvi.com) is a hosted reputation service for small businesses: it helps a business ask its customers for reviews and keeps its Google reviews in one place. One feature, the Review Showcase, lets the business show its own Google reviews on its website.

This plugin connects your WordPress site to the Review Showcase in your Laudvi account. Add the "Laudvi Reviews" block, or the `[laudvi_reviews]` shortcode, to any page.

You can create several widgets in Laudvi, for example a carousel for your homepage and a grid for your reviews page, each with its own settings and key. Give a block its widget key (in the block settings), or use `[laudvi_reviews key="YOUR-WIDGET-KEY"]`; blocks and shortcodes without a key show the widget whose key is saved in Settings → Laudvi Reviews.

* In your Laudvi account you choose whether the Review Showcase is published, its layout, colours and number of reviews, and whether your replies are shown.
* Changes appear on your site without editing the page.
* The plugin stores two settings: your public widget key, and whether to show an optional "Powered by Laudvi.com" link (off unless you turn it on). It stores no reviews or credentials, makes no requests from your server and adds no tracking.

**A Laudvi account is required.** The reviews, and the choice of what to publish, come from your Laudvi account, which connects to your Google Business Profile. Without an account and a widget key, the plugin shows nothing to visitors (administrators see a short setup reminder).

= How the review widget works =

1. The block or shortcode adds an empty placeholder, carrying your widget key, to the page.
2. On pages with a placeholder, WordPress loads the plugin's own widget script from your site (`assets/laudvi-reviews.js`, included in the plugin, readable and not minified).
3. In each visitor's browser, that script requests your published Review Showcase data from Laudvi (see External services) and draws it inside the placeholder. Its styles stay inside the widget and don't affect your theme.

No other code or stylesheet is loaded from anywhere else.

= Source code =

`assets/laudvi-reviews.js` is built, not minified, from the TypeScript source included in the plugin's `src/` folder (the Laudvi Review Showcase renderer, GPLv2 or later). To rebuild it byte for byte: `npm install --no-save esbuild@0.28.2`, then `node src/build.mjs`.

= Optional "Powered by Laudvi.com" link =

The widget can show a small "Powered by Laudvi.com" link under the reviews. It is **off by default**, including on sites that installed an earlier version, and the widget works the same without it. To show it, tick "Show a “Powered by Laudvi.com” link under the reviews" in Settings → Laudvi Reviews. When shown, it is a normal link to www.laudvi.com marked `rel="nofollow sponsored noopener"`, opening in a new tab. When it is off, the widget contains no Laudvi link or credit of any kind.

= Shortcode =

`[laudvi_reviews]` uses your Laudvi defaults. Optional attributes:

* `layout`: `badge`, `carousel` or `grid`.
* `count`: 3 to 12 reviews.

Example: `[laudvi_reviews layout="grid" count="6"]`

== External services ==

This plugin relies on the Laudvi service (https://www.laudvi.com), operated by Laudvi, to provide the reviews it displays. Your site's server never contacts Laudvi; the request below is made by each visitor's browser.

* **When:** each time a page that contains the Laudvi Reviews block or shortcode is viewed, and a widget key is saved.
* **Where:** `https://www.laudvi.com/api/widget/v1/{your widget key}` (optionally with `?count=` when you set a number of reviews).
* **What is sent:** your public widget key and the review count, plus what any browser request carries: the visitor's IP address, user agent and, under the browser's usual referrer policy, your site's address (normally just the domain) in the Referer header. The request is made without cookies or credentials, and no visitor identifier, page content or form data is sent. Laudvi doesn't use the Referer for the widget.
* **What Laudvi does with it:** it returns your published reviews, your Google rating and review count, your business name and your appearance settings. To protect the service from abuse, Laudvi briefly counts requests per IP address in memory, using a one-way hash of the address; the Laudvi application does not store visitors' IP addresses. Laudvi's hosting and network providers (Vercel and Cloudflare) process requests as part of serving them and may keep standard request logs.
* **What is returned:** only what you chose to publish in Laudvi: reviewer display names, star ratings, review text and dates as they appear on Google, and, if you turned them on, your replies.
* **No tracking:** the widget sets no cookies, uses no local storage, and loads no analytics or advertising code.

Laudvi terms of service: https://www.laudvi.com/terms
Laudvi privacy policy: https://www.laudvi.com/privacy

== Installation ==

1. Install and activate the plugin.
2. In Laudvi, open Settings → Website widget, publish your Review Showcase and copy its widget key.
3. In WordPress, open Settings → Laudvi Reviews, paste the key and save. Optionally, turn on the "Powered by Laudvi.com" link.
4. Add the "Laudvi Reviews" block, or the `[laudvi_reviews]` shortcode, to a page.

== Frequently Asked Questions ==

= Do I need a Laudvi account? =

Yes. The plugin displays the Review Showcase published from your Laudvi account; it doesn't collect or store reviews itself.

= Nothing shows on my page =

* Check that publishing is on in your Laudvi account and that the key is saved in Settings → Laudvi Reviews.
* Administrators see a reminder where the widget would be if no key is saved.
* After you change something in Laudvi, it can take up to about 25 minutes to appear because of caching.

= Is the "Powered by Laudvi.com" link required? =

No. It is optional and off by default. Turn it on or off at any time in Settings → Laudvi Reviews.

= Does the plugin slow my site down? =

It adds one deferred script from your own site, only on pages that show the widget. The reviews load in the visitor's browser, so your page cache is unaffected.

= What is removed when I delete the plugin? =

Both of its settings (the widget key and the link choice). It creates no other data in WordPress.

== Changelog ==

= 0.3.1 =
* The "Powered by Laudvi.com" link remains off by default, for new and existing installs, and appears only after an administrator ticks the setting in Settings → Laudvi Reviews; the setting now says plainly that it adds a public link to www.laudvi.com. Without it, the widget shows no Laudvi link or credit; only the Google source links (your Google reviews and "Write a review" on Google) appear.

= 0.3.0 =
* Show any of your Laudvi widgets: the block and the shortcode take an optional widget key (`[laudvi_reviews key="…"]`). Without one, the key in Settings is used, as before.

= 0.2.0 =
* The widget script is now included in the plugin and loaded from your site; only review data is requested from Laudvi.
* The "Powered by Laudvi.com" link is optional and off by default, with a new setting to turn it on.
* Clearer description of the external service and the data involved.

= 0.1.0 =
* First release: block, shortcode and widget key setting.
