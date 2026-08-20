/* eslint-disable @typescript-eslint/no-require-imports */
// Mobile audit: checks every page at multiple widths for horizontal overflow
// and in-element text clipping.
const puppeteer = require("puppeteer-core");

const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const PUBLIC_PAGES = ["/", "/about", "/ministries", "/events", "/give", "/contact", "/gallery"];
const ADMIN_PAGES = [
  "/admin",
  "/admin/events",
  "/admin/leadership",
  "/admin/inbox",
  "/admin/gallery",
  "/admin/settings",
];
const WIDTHS = [320, 360, 390, 414];

async function audit(page, route, width) {
  await page.setViewport({ width, height: 800, deviceScaleFactor: 1, isMobile: true });
  await page.goto("http://localhost:3000" + route, { waitUntil: "networkidle0", timeout: 30000 });
  await new Promise((r) => setTimeout(r, 500));

  const result = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const docW = document.documentElement.scrollWidth;
    const offenders = [];

    // 1) Elements extending past the right edge (excluding clipped decorative blobs)
    if (docW > vw) {
      const all = document.querySelectorAll("body *");
      for (const el of all) {
        const r = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        if (style.position === "absolute") {
          let p = el.parentElement;
          let clipped = false;
          while (p) {
            if (getComputedStyle(p).overflow === "hidden" && p.getBoundingClientRect().right <= vw + 1) {
              clipped = true;
              break;
            }
            p = p.parentElement;
          }
          if (clipped) continue;
        }
        if (r.right > vw + 1 && r.width > 0) {
          const cls = (el.getAttribute("class") || "").slice(0, 70);
          offenders.push(`${el.tagName}.${cls} right=${Math.round(r.right)} w=${Math.round(r.width)}`);
          if (offenders.length >= 10) break;
        }
      }
    }

    // 2) Text clipped inside its own box (scrollWidth > clientWidth)
    const clipped = [];
    for (const el of document.querySelectorAll("h1,h2,h3,p,span,a,button,label,td,th,div")) {
      if (el.children.length > 0) continue; // only leaf-ish text nodes
      const text = (el.textContent || "").trim();
      if (text.length < 3) continue;
      if (el.scrollWidth > el.clientWidth + 2) {
        const cls = (el.getAttribute("class") || "").slice(0, 60);
        const r = el.getBoundingClientRect();
        if (r.right > 0 && r.right <= vw) {
          clipped.push(
            `${el.tagName}.${cls} scrollW=${el.scrollWidth} clientW=${el.clientWidth} "${text.slice(0, 30)}"`
          );
        }
        if (clipped.length >= 8) break;
      }
    }

    return { vw, docW, overflow: docW > vw, offenders, clipped };
  });

  const problems = [];
  if (result.overflow) problems.push(`PAGE OVERFLOW docW=${result.docW}`);
  for (const o of result.offenders) problems.push("  > " + o);
  if (result.clipped.length) {
    problems.push("CLIPPED TEXT:");
    for (const c of result.clipped) problems.push("  > " + c);
  }

  if (problems.length) {
    console.log(`\n=== ${route} @${width}px [ISSUES] ===`);
    for (const p of problems) console.log(p);
    return true;
  }
  return false;
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const page = await browser.newPage();
  let bad = 0;

  // Log in as national admin for the admin audit
  await page.setViewport({ width: 360, height: 800, isMobile: true });
  await page.goto("http://localhost:3000/login", { waitUntil: "networkidle0" });
  await page.type("#email", "national@casauenr.org");
  await page.type("#password", "admin123");
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 4000));
  await page.goto("http://localhost:3000/admin", { waitUntil: "networkidle0" });
  const authed = await page.evaluate(() => document.body.textContent.includes("Welcome"));
  console.log("admin login:", authed ? "ok" : "FAILED");

  for (const width of WIDTHS) {
    for (const route of PUBLIC_PAGES.concat(ADMIN_PAGES)) {
      try {
        if (await audit(page, route, width)) bad++;
      } catch (e) {
        console.log(`\n=== ${route} @${width}px [ERROR] ${e.message.slice(0, 80)} ===`);
        bad++;
      }
    }
  }
  await browser.close();
  console.log(`\nDone. ${bad} issue(s) across ${WIDTHS.length * (PUBLIC_PAGES.length + ADMIN_PAGES.length)} checks.`);
  process.exit(bad === 0 ? 0 : 1);
})();
