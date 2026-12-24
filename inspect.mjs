import { chromium } from "playwright";
import sharp from "sharp";
import AxeBuilder from "@axe-core/playwright";
let b = await chromium.launch({ channel: "msedge" });
for (let width of [1440, 390, 320]) {
  let p = await (
    await b.newContext({ viewport: { width, height: 900 } })
  ).newPage();
  p.on("pageerror", (e) => console.log(e.message.slice(0, 120)));
  await p.goto(process.env.URL || "http://localhost:3000");
  await p.waitForTimeout(800);
  await sharp(await p.screenshot())
    .resize(Math.min(width, 900))
    .jpeg()
    .toFile(".local/" + width + ".jpg");
  console.log(width, await p.evaluate(() => document.body.scrollWidth));
  if (width === 320)
    for (let url of ["/", "/shop", "/product/8", "/help"]) {
      await p.goto("http://localhost:3000" + url);
      let a = await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      console.log(
        url,
        a.violations.map((v) => [v.id, v.nodes[0].target]),
      );
    }
}
await b.close();
