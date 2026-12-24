import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (let wait of [1200, 5000]) {
    let context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    let p = await context.newPage();
    let cdp = await context.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.goto("http://localhost:3000");
    await p.addScriptTag({
      path: "node_modules/web-vitals/dist/web-vitals.attribution.iife.js",
    });
    await p.evaluate(() => {
      window.metrics = [];
      webVitals.onINP(
        (v) => window.metrics.push([v.value, v.attribution.interactionTarget]),
        { reportAllChanges: true },
      );
    });
    await p.waitForTimeout(wait);
    for (let button of ["Slide 2", "Slide 1", "Chat with Kai"]) {
      await p.getByLabel(button, { exact: true }).tap();
      await p.waitForTimeout(600);
    }
    await p.getByText("Shipping cost", { exact: true }).tap();
    await p.waitForTimeout(1200);
    console.log(wait, await p.evaluate(() => window.metrics));
    await context.close();
  }
} finally {
  await browser.close();
}
