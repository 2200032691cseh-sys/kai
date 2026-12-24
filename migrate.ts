import {
  request,
  validate,
  bucket,
  storage,
  latest,
  publish,
} from "./lib/catalogue";
import seed from "./content/shop.json";
import assert from "node:assert/strict";
async function migrate() {
  const initial = validate.parse(
    seed.products.map((p) => ({ ...p, revision: 1 })),
  );
  const buckets = (await storage("bucket")) as {
    name: string;
    public: boolean;
  }[];
  const existing = buckets.find((b) => b.name === bucket);
  if (existing?.public) throw Error("Expected private bucket");
  const prior = existing ? await latest() : null;
  const source = prior?.rows ?? initial;
  let rows;
  try {
    await request("?on_conflict=id", "POST", source);
    rows = validate.parse(await request("?select=*&order=id.asc"));
    console.log("PostgreSQL catalogue verified");
  } catch (e) {
    if (!(e instanceof Error && e.message === "Catalogue HTTP 404")) throw e;
    if (!existing)
      await storage("bucket", {
        id: bucket,
        name: bucket,
        public: false,
        allowed_mime_types: ["application/json"],
        file_size_limit: 1048576,
      });
    if (!prior) await publish(initial, 1);
    rows = (await latest())?.rows;
    assert.deepEqual(rows, source);
    console.log("Private Storage catalogue verified");
  }
  console.log(
    rows.length,
    "products",
    rows.flatMap((p) => p.variants).length,
    "variants",
  );
}
migrate().catch((e) => {
  console.error(e.message.slice(0, 100));
  process.exitCode = 1;
});
