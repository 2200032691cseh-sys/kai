import { test, expect } from "@playwright/test";
test("admin groups interleaved sessions and preserves context across filters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const turn = (id: number, session?: string) => ({
    id: String(id),
    session,
    q: "Question " + id,
    a: "Answer " + id,
    tag: session ? "live" : "sample",
    time: new Date(10000 * id).toISOString(),
    ms: 22,
    unknown: id === 1,
    summary: id === 4 ? "Review request" : "",
    feedback: id === 3 ? 1 : 0,
  });
  await page.route("**/api/admin", (r) =>
    r.fulfill({
      json: {
        rows: [turn(4, "a"), turn(2, "b"), turn(3, "a"), turn(1, "a")],
        sample: [turn(5), turn(6)],
      },
    }),
  );
  await page.goto("/admin");
  await page.getByLabel("Admin password").fill("test");
  await page.getByRole("button", { name: "Sign in" }).click();
  const chats = page.locator(".conversation");
  await expect(chats).toHaveCount(2);
  await expect(chats.first().locator(".shopper-turn div")).toHaveText([
    "Question 1",
    "Question 3",
    "Question 4",
  ]);
  await expect(chats.nth(1).locator("li")).toHaveCount(1);
  for (const name of ["Feedback", "Unanswered", "Handoffs"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(chats).toHaveCount(1);
    await expect(chats.locator(".kai-turn > div:first-of-type")).toHaveText([
      "Answer 1",
      "Answer 3",
      "Answer 4",
    ]);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByRole("button", { name: "Sample" }).click();
  await expect(chats).toHaveCount(2);
});
