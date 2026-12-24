import assert from "node:assert/strict";
import fs from "node:fs";
let read = (n) => JSON.parse(fs.readFileSync("content/" + n + ".json"));
let { products, bundles, collections } = read("shop"),
  { orders, customers } = read("orders"),
  { faq, policies } = read("help"),
  { guides, glossary, routines } = read("journal");
for (let [arr, n, key] of [
  [products, 48, "name"],
  [orders, 800, "number"],
  [customers, 300],
  [faq, 150, "q"],
  [guides, 40, "title"],
  [glossary, 80, "name"],
  [bundles, 12, "name"],
  [collections, 8, "name"],
  [routines, 6, "skin"],
  [read("sample"), 200, "id"],
]) {
  assert.equal(arr.length, n);
  assert.equal(new Set(arr.map((x) => (key ? x[key] : x))).size, n);
}
for (let p of products) {
  assert.equal(products[p.id], p);
  assert(p.related.every((i) => products[i]));
  assert(p.variants.every((v) => v.price > 0));
}
for (let g of [...guides, ...bundles, ...collections, ...routines])
  assert(g.ids.every((i) => products[i]));
let urls = new Set([
  "/guides",
  ...guides.map((_, i) => "/guides/" + i),
  ...products.map((p) => "/product/" + p.id),
  ...Object.keys(policies).map((k) => "/help/" + k.toLowerCase()),
]);
for (let d of read("index")) assert(d.q && d.a && urls.has(d.url));
for (let o of orders) {
  assert(customers.includes(o.email));
  assert.equal(o.steps.at(-1), o.status);
  let sum = o.items.reduce((s, x) => {
    assert(
      products[x.id].variants.some(
        (v) => v.price === x.price && v.size === x.size,
      ),
    );
    return s + x.price * x.quantity;
  }, 0);
  assert.equal(o.shipping, sum >= 999 ? 0 : 60);
  assert.equal(o.total, sum + o.shipping);
  assert.equal(o.refund, o.status === "Refunded" ? sum : 0);
}
for (let [prefix, n] of [
  ["", 48],
  ["scene", 5],
  ["texture", 6],
  ["mobile", 3],
])
  for (let i = 0; i < n; i++)
    assert(fs.statSync("public/" + prefix + i + ".webp").size > 500);
console.log("Content checks passed");
