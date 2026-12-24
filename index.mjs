import fs from "node:fs";
import { createHash } from "node:crypto";
const read = (n) => JSON.parse(fs.readFileSync("content/" + n + ".json"));
let { products } = read("shop"),
  { faq } = read("help"),
  { guides, glossary, routines } = read("journal");
let docs = [
  ...faq,
  ...products.map((p) => ({
    q: p.name + " " + p.skin + " " + p.need + " " + p.category,
    a:
      p.description +
      " " +
      p.use +
      " " +
      p.caution +
      " Ingredients: " +
      p.ingredients +
      ". " +
      p.variants
        .map(
          (v) =>
            v.size +
            " ₹" +
            v.price +
            " " +
            (v.stock ? "available" : "sold out"),
        )
        .join(", "),
    url: "/product/" + p.id,
  })),
  ...guides.map((g, i) => ({ q: g.title, a: g.body, url: "/guides/" + i })),
  ...glossary.map((g) => ({
    q: g.name,
    a: g.name + " — " + g.role + ".",
    url: "/guides",
  })),
  ...routines.map((r) => ({
    q: r.skin + " skin routine",
    a: r.ids.map((i) => products[i].name).join(" → "),
    url: "/guides",
  })),
];
fs.writeFileSync("content/index.json", JSON.stringify(docs));
const file = "content/vectors.json";
if (!fs.existsSync(file)) fs.writeFileSync(file, "{}");
const cache = JSON.parse(fs.readFileSync(file));
if (process.argv.includes("--embed")) {
  if (!process.env.GEMINI_API_KEY) throw Error("Missing free key");
  for (let i = 0; i < docs.length; i += 5) {
    let batch = docs.slice(i, i + 5).filter((d) => !cache[d.q + " " + d.a]);
    if (!batch.length) continue;
    let model = "models/gemini-embedding-2";
    let requests = batch.map((d) => ({
      model,
      content: { parts: [{ text: d.q + " " + d.a }] },
      outputDimensionality: 768,
    }));
    let res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/" +
        model +
        ":batchEmbedContents",
      {
        method: "POST",
        headers: {
          "x-goog-api-key": process.env.GEMINI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requests }),
        signal: AbortSignal.timeout(20000),
      },
    );
    if (!res.ok) throw Error("Stopped at " + i + " HTTP " + res.status);
    let data = await res.json();
    batch.forEach((d, j) => {
      let v = data.embeddings[j].values;
      if (v.length !== 768 || !v.every(Number.isFinite))
        throw Error("Invalid vector");
      cache[d.q + " " + d.a] = v;
    });
    fs.writeFileSync(file, JSON.stringify(cache));
    console.log(i);
    await new Promise((r) =>
      setTimeout(r, Number(process.env.BATCH_DELAY_MS || 65000)),
    );
  }
}
console.log(
  docs.length,
  createHash("sha256").update(JSON.stringify(docs)).digest("hex").slice(0, 8),
);
