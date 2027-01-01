// Looks for faults that web pages often have on an iPhone. Run it in the open page, 375 px wide.
// It only reads the page. It changes nothing and sends nothing. The result is a list of { fault, where }.
(() => {
  const found = [], all = [...document.querySelectorAll("body *")];
  const style = (e) => getComputedStyle(e);
  const name = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + [...e.classList].slice(0, 2).map((c) => "." + c).join("")
    + (e.textContent.trim() ? ` "${e.textContent.trim().replace(/\s+/g, " ").slice(0, 25)}"` : "");
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && style(e).visibility !== "hidden"; };
  const report = (fault, list) => { if (list.length) found.push({ fault, where: list.slice(0, 5).map((e) => typeof e === "string" ? e : name(e)), count: list.length }); };

  const viewport = document.querySelector('meta[name="viewport"]')?.content.replace(/\s/g, "").toLowerCase() ?? "";
  if (!viewport.includes("width=device-width")) report("No viewport tag with width=device-width: the page is shown tiny", ["head"]);
  if (/user-scalable=(no|0)|maximum-scale=1(\.0*)?(,|$)/.test(viewport)) report("The viewport tag blocks zooming", ["head"]);
  if (!document.documentElement.lang) report("No lang on the html tag", ["html"]);

  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > width + 1) {
    const inScroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(style(p).overflowX)) return true; return false; };
    const wide = all.filter((e) => visible(e) && e.getBoundingClientRect().right > width + 1 && !inScroller(e));
    report(`The page scrolls sideways, ${document.documentElement.scrollWidth - width} px too wide`, wide.filter((e) => !wide.some((o) => o !== e && e.contains(o))).concat(wide.length ? [] : ["unknown element"]));
  }

  report("Area that scrolls sideways (fine only for a wide table or a row of cards in its own box)", all.filter((e) => visible(e) && /auto|scroll/.test(style(e).overflowX) && e.scrollWidth > e.clientWidth + 1 && !e.matches("input, textarea, select")));

  const fields = all.filter((e) => e.matches("input:not([type=hidden],[type=checkbox],[type=radio],[type=range],[type=button],[type=submit],[type=reset],[type=file],[type=color],[type=image]), select, textarea") && visible(e));
  report("Text under 16 px in a field: Safari zooms in when it is tapped", fields.filter((e) => parseFloat(style(e).fontSize) < 16));
  report("Field without a label", fields.filter((e) => !e.labels?.length && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby")));

  const controls = all.filter((e) => e.matches("button, select, summary, [role=button], input[type=submit], input[type=button], input[type=checkbox], input[type=radio], nav a, a.button, a.btn") && visible(e));
  const target = (e) => (e.matches("[type=checkbox],[type=radio]") && e.labels?.[0] ? e.labels[0] : e).getBoundingClientRect();
  report("Smaller than 44 x 44 px: hard to hit with a finger", controls.filter((e) => { const r = target(e); return r.width < 43.5 || r.height < 43.5; }));
  report("Button without a name for VoiceOver", controls.filter((e) => e.matches("button, [role=button]") && !e.textContent.trim() && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby") && !e.title && !e.querySelector("img[alt]:not([alt='']), svg title")));
  report("Picture without alt", [...document.images].filter((e) => !e.hasAttribute("alt")));

  const css = [], read = (rules) => { for (const rule of rules) { if (rule.cssRules) read(rule.cssRules); if (rule.cssText) css.push(rule.cssText); } };
  for (const sheet of document.styleSheets) { try { read(sheet.cssRules); } catch { report("Style from another server, not checked and missing offline", [sheet.href ?? "unknown"]); } }
  const text = css.join("\n") + [...document.querySelectorAll("[style]")].map((e) => e.getAttribute("style")).join("\n");
  if (/\b100vh\b/.test(text) && !/\b100dvh\b/.test(text)) report("100vh: the bottom is hidden behind Safari's bar, use 100dvh", ["CSS"]);
  const fixed = all.filter((e) => /fixed|sticky/.test(style(e).position) && visible(e) && style(e).bottom !== "auto" && e.getBoundingClientRect().width > width * 0.8);
  if (fixed.length && !text.includes("safe-area-inset-bottom")) report("Bar at the bottom without env(safe-area-inset-bottom)", fixed);
  if (text.includes("safe-area-inset") && !viewport.includes("viewport-fit=cover")) report("The left and right safe-area-inset stay 0 without viewport-fit=cover in the viewport tag", ["head"]);
  if (!/dark/.test(document.querySelector('meta[name="color-scheme"]')?.content ?? "") && !/prefers-color-scheme:\s*dark|color-scheme:[^;]*dark/.test(text)) report("No dark mode (fine if the app has one fixed look)", ["CSS"]);
  const hidden = (e) => { const s = style(e); return s.visibility === "hidden" || s.opacity === "0" || s.display === "none"; };
  const onHover = css.filter((rule) => !rule.startsWith("@") && /:hover[^{]*\{[^}]*(visibility|opacity|display):/.test(rule))
    .flatMap((rule) => rule.split("{")[0].split(",")).filter((part) => part.includes(":hover")).map((part) => part.replace(/:hover/g, "").trim());
  const many = (selector) => { try { return [...document.querySelectorAll(selector)]; } catch { return []; } };
  report("Appears only on hover: a finger cannot hover", [...new Set(onHover.flatMap(many))].filter(hidden));
  const other = [...document.querySelectorAll("script[src]")].map((e) => e.src).filter((src) => new URL(src, location.href).origin !== location.origin && /^http/.test(src));
  report("Script from another server, missing offline", other);
  return found;
})();
