import { test, expect } from "@playwright/test";
test("request-time HTML reflects catalogue filters", async ({ request }) => {
  for (const [path, count, first] of [
    ["/shop?category=Serum", 8, 16],
    ["/shop?q=Cloud%20Rinse", 1, 8],
    ["/shop?page=2", 12, 12],
    ["/shop?category=Lip&sort=Price%20%E2%86%93", 8, 7],
  ] as const) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    const html = (await response.text()).replace(
      /<script\b[^>]*>[\s\S]*?<\/script>/g,
      "",
    );
    const products = [
      ...html.matchAll(/<article><a[^>]*href="\/product\/(\d+)"/g),
    ];
    expect(products.length, path).toBe(count);
    expect(products[0][1]).toBe(String(first));
  }
});
test("shareable filters survive refresh", async ({ page }) => {
  await page.goto("/shop");
  await page.getByLabel("Category", { exact: true }).selectOption("Serum");
  await expect(page).toHaveURL(/category=Serum/);
  await page.reload();
  await expect(page.locator("article")).toHaveCount(8);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page).toHaveURL(/\/shop$/);
});
