import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("guest journey", async ({ page: p }) => {
  await p.goto("/");
  await p.locator(".hero .btn:visible").click();
  await p.getByPlaceholder("Search skincare").fill("Cloud Rinse");
  await p.getByText("Cloud Rinse Cleanser").click();
  await p.getByLabel("Save to wishlist").first().click();
  await p.getByText("Add to bag").click();
  await p.getByText("View bag", { exact: false }).click();
  await p.getByText("Checkout").click();
  await expect(p.getByRole("dialog")).toContainText("Review your order");
  await p.getByText("Continue to payment").click();
  await expect(p.getByRole("dialog")).toContainText("₹680");
  await expect(p.getByRole("dialog")).toContainText("no order has been placed");
  await p.getByText("Return to bag").click();
  await expect(p.getByText("Remove")).toHaveCount(1);
  await p.getByLabel("Wishlist", { exact: true }).click();
  await expect(p.locator("article")).toHaveCount(1);
});
test("payment cancellation preserves bag and free shipping", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 640 });
  await p.goto("/bag");
  await p.evaluate(() =>
    localStorage.setItem("bag", JSON.stringify(["8-0", "8-0"])),
  );
  await p.reload();
  await p.getByText("Checkout").click();
  const dialog = p.getByRole("dialog");
  await expect(dialog).toContainText("Free");
  await expect(dialog.locator("input")).toHaveCount(0);
  await p.getByText("Continue to payment").click();
  await expect(dialog).toContainText("₹1,240");
  await p.keyboard.press("Escape");
  await expect(p.getByText("Remove")).toHaveCount(2);
});
test("chat product, refusal, handoff and failure", async ({ page: p }) => {
  await p.goto("/product/8");
  await p.getByLabel("Chat with Kai").click();
  await p.getByText("How do I use this?").click();
  await expect(p.locator(".thread")).toContainText("Massage onto wet skin");
  await expect(p.getByText("View source", { exact: false })).toHaveAttribute(
    "href",
    "/product/8",
  );
  await p.getByLabel("Message", { exact: true }).fill("Is it vegan?");
  await p.getByLabel("Send", { exact: true }).click();
  await p.getByRole("button", { name: "Request a human" }).click();
  await expect(p.locator(".thread")).toContainText("No real person");
  await p.route("**/api/chat", (r) => r.abort());
  await p.getByLabel("Message", { exact: true }).fill("hello");
  await p.getByLabel("Send", { exact: true }).click();
  await expect(p.locator(".thread")).toContainText("can’t connect");
});
test("small screen and accessibility", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 650 });
  for (let path of ["/", "/shop", "/product/8", "/help", "/bag", "/guides"]) {
    await p.goto(path);
    await expect
      .poll(() => p.evaluate(() => document.body.scrollWidth))
      .toBe(320);
    let result = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect
      .soft(result.violations.map((v) => [path, v.id, v.nodes[0].target]))
      .toEqual([]);
  }
});
test("admin closed and rate limit", async ({ request }) => {
  expect(
    (
      await request.post("/api/admin", {
        data: { password: "incorrect", action: "list" },
      })
    ).status(),
  ).toBe(403);
  let status = 0;
  for (let i = 0; i < 21; i++)
    status = (
      await request.post("/api/chat", {
        data: { message: "hello", session: crypto.randomUUID() },
      })
    ).status();
  expect(status).toBe(429);
});

test("sold-out bags have zero shipping and no checkout", async ({ page }) => {
  await page.goto("/bag");
  await page.evaluate(() =>
    localStorage.setItem("bag", JSON.stringify(["20-0"])),
  );
  await page.reload();
  await expect(page.getByText("Shipping ₹0", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Checkout" })).toHaveCount(0);
});
