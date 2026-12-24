import { test, expect } from "@playwright/test";
test("keyboard carousel and zoom reflow", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("/");
  await page.evaluate(() => {
    document.body.style.zoom = "2";
  });
  await page.getByRole("radio", { name: "Slide 1" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("heading", { name: /A touch/ })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("heading", { name: /Soft skin/ })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(640);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => {
    document.body.style.zoom = "1";
  });
  await page.getByLabel("Next slide").click();
  await expect(page.getByRole("heading", { name: /A touch/ })).toBeVisible();
});
