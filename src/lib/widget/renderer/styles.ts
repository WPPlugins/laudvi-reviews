// SPDX-License-Identifier: GPL-2.0-or-later — Laudvi Review Showcase renderer (see lib/widget/renderer/LICENSE.md).
// WEBREV-001 M3 — widget styles, scoped by the Shadow DOM (nothing leaks into or out of the
// merchant's site). Fonts are inherited from the host page. Layouts respond to the CONTAINER
// (container queries), so a widget in a narrow sidebar or page-builder column adapts too.
// These colours are the widget's own neutral palette for third-party pages (deliberately not
// Google's interface colours); the merchant's accent arrives as --lv-accent (contrast-checked).
export const WIDGET_CSS = `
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
