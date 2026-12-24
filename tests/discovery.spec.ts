import { test, expect } from "@playwright/test";
test("phone shopper discovers a product and checks it against a budget", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  await page.getByLabel("Chat with Kai").click();
  await page.getByRole("button", { name: "More hydration" }).click();
  await page.getByRole("button", { name: "Dry", exact: true }).click();
  await expect(page.locator(".match-card")).toHaveAttribute(
    "href",
    "/product/20",
  );
  await expect(page.locator(".thread")).toContainText("60 ml · ₹1892");
  await page.getByRole("button", { name: "How do I use this?" }).click();
  await expect(page.locator(".thread")).toContainText("Pat two drops");
  await page.getByLabel("Message", { exact: true }).fill("under ₹1000");
  await page.getByLabel("Send", { exact: true }).click();
  await expect(page.locator(".thread")).toContainText("couldn’t find");
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Softer lips" }).click();
  await page.getByRole("button", { name: "No preference" }).click();
  await expect(page.locator(".match-card")).toHaveCount(2);
  await page.getByRole("link", { name: /Petal Veil Lip Balm/ }).click();
  await expect(page).toHaveURL(/product\/0$/);
});
