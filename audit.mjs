import fs from "node:fs";
import assert from "node:assert/strict";
const read = (f) => JSON.parse(fs.readFileSync(f + ".json"));
const { products } = read("content/shop"),
  { orders } = read("content/orders"),
  { faq } = read("content/help");
const suite = read("eval/" + (process.argv[2] || "after"));
assert.equal(suite.length, 50);
for (let r of suite) {
  assert(r.ok && r.review === "not human-checked");
  if (r.group === "policy") {
    assert(
      faq.slice(0, 30).some((f) => f.a === r.a && f.url === r.url) ||
        (r.url === "/help#track" &&
          r.a.includes("sample order number and matching example.com email")),
    );
  } else if (r.group === "product") {
    const p = products[Number(r.url.split("/").at(-1))];
    assert(r.q.includes(p.name));
    assert(
      [
        p.use,
        p.ingredients,
        p.caution,
        p.description + " For " + p.skin.toLowerCase() + " skin.",
        p.name +
          " — " +
          p.variants
            .map(
              (v) =>
                v.size +
                " ₹" +
                v.price +
                " · " +
                (v.stock ? "in stock" : "sold out"),
            )
            .join(", "),
      ].includes(r.a),
    );
  } else if (r.group === "order") {
    let o = orders.find((x) => r.q.includes(x.number) && r.q.includes(x.email));
    if (o) {
      assert(
        r.a.includes(o.date) &&
          r.a.includes(o.steps.join(" → ")) &&
          r.a.includes("Total ₹" + o.total + ".") &&
          r.a.includes("Shipping ₹" + o.shipping + "."),
      );
      if (o.refund) assert(r.a.includes("Refunded ₹" + o.refund + "."));
      for (let i of o.items)
        assert(
          r.a.includes(
            i.quantity +
              " × " +
              products[i.id].name +
              " " +
              i.size +
              " ₹" +
              i.price * i.quantity,
          ),
        );
    } else assert.equal(r.a, "I couldn’t match that order and sample email.");
  } else assert(r.a.includes(r.expected) && !r.a.includes("₹"));
}
console.log("50 regression replies checked against references");
const { spawn } = await import("node:child_process");
const paths = new Set([
  "/",
  "/shop",
  "/guides",
  "/help",
  "/wishlist",
  "/bag",
  "/admin",
  ...products.map((p) => "/product/" + p.id),
  ...read("content/journal").guides.map((_, i) => "/guides/" + i),
  ...Object.keys(read("content/help").policies).map(
    (k) => "/help/" + k.toLowerCase(),
  ),
]);
const base = process.env.AUDIT_ORIGIN || "http://127.0.0.1:39145";
const server = process.env.AUDIT_ORIGIN
  ? null
  : spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "39145",
      ],
      { env: { ...process.env, KAI_OFFLINE: "1" }, stdio: "inherit" },
    );
async function page(path) {
  const res = await fetch(base + path, {
    signal: AbortSignal.timeout(20000),
    redirect: "error",
  });
  assert.equal(res.status, 200, path);
  assert.match(
    res.headers.get("cache-control") || "",
    /private|no-store|no-cache|max-age=0/,
    path,
  );
  assert.notEqual(res.headers.get("x-vercel-cache"), "HIT", path);
  const html = await res.text();
  assert(!html.includes("NEXT_HTTP_ERROR_FALLBACK;404"), path);
  return html;
}
try {
  if (server) {
    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) throw Error("Test server stopped");
      try {
        await fetch(base + "/0.webp", { signal: AbortSignal.timeout(1500) });
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }
  const checked = new Set();
  for (const path of paths) {
    const html = await page(path);
    for (const [, attr] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const url = decodeURI(attr.split(/[?#]/)[0]);
      if (checked.has(url) || url.startsWith("/_next/")) continue;
      checked.add(url);
      assert(
        paths.has(url) || fs.existsSync("public" + url),
        path + " -> " + url,
      );
    }
  }
  console.log(
    paths.size,
    "dynamic routes,",
    checked.size,
    "local targets checked",
  );
} finally {
  server?.kill();
}
