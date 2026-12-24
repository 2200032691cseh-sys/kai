import { chromium } from "playwright";
import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
const b = await chromium.launch({ channel: "msedge" });
try {
  const context = await b.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const p = await context.newPage();
  const cdp = await context.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.addInitScript(() => {
    window.times = [];
    new PerformanceObserver((list) => {
      for (let e of list.getEntries())
        if (e.interactionId) window.times.push(e.duration);
    }).observe({ type: "event", durationThreshold: 16, buffered: true });
  });
  await p.goto("http://localhost:3000");
  await p.waitForTimeout(1200);
  await p.getByLabel("Slide 2").tap();
  await p.getByLabel("Slide 1").tap();
  await p.getByLabel("Chat with Kai").tap();
  await p.getByText("Shipping cost", { exact: true }).tap();
  await p.getByText("View source", { exact: false }).waitFor();
  await p.waitForTimeout(300);
  console.log("Home event durations", await p.evaluate(() => window.times));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  let result = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  console.log(
    "Chat axe",
    result.violations.map((v) => v.id),
  );
  await p.keyboard.press("Escape");
  await p.goto("http://localhost:3000/help");
  await p.getByLabel("Order number").fill("K10002");
  await p.getByLabel("Sample email").fill("guest2@example.com");
  await p.getByRole("button", { name: "Track", exact: true }).click();
  await p
    .getByText(/Delayed/)
    .first()
    .waitFor();
  console.log("Tracking UI verified");
  await p.goto("http://localhost:3000/admin");
  await p.getByLabel("Admin password").fill(process.env.ADMIN_PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.getByText("Sample", { exact: true }).click();
  await p.getByText("200 messages").waitFor();
  console.log("Admin verified");
  await p.goto("http://localhost:3000/shop");
  await p.getByLabel("Category", { exact: true }).selectOption("Serum");
  await p.getByText("8 products").waitFor();
  await p.getByLabel("Sort").selectOption("Price ↓");
  await p.getByText("Reset", { exact: true }).click();
  await p.getByRole("button", { name: "3", exact: true }).click();
  assert.equal(await p.locator("article").count(), 12);
  console.log("Filter and pagination verified");
} finally {
  await b.close();
}
