// Private fallback for clean builds. Publish only the current public document vectors.
import fs from "node:fs";
import assert from "node:assert/strict";
import docs from "./content/index.json" with { type: "json" };
import { valid, version } from "./corpus.mjs";
const bucket = "kai-search-index";
const path = bucket + "/" + version(docs).split(":").at(-1) + ".json";
const file = "content/vectors.json";
const { SUPABASE_URL: host, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
const publish = process.argv[2] === "publish";
const fields = docs.map((d) => d.q + " " + d.a);
const current = JSON.parse(fs.readFileSync(file));
const complete = fields.every((f) => valid(current[f]));
if (!publish && (complete || !key || !host || process.env.KAI_OFFLINE === "1"))
  process.exit(0);
assert(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(host) && key);
async function request(resource, body) {
  const r = await fetch(host + "/storage/v1/" + resource, {
    method: body ? "POST" : "GET",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: {
      apikey: key,
      ...(key.startsWith("ey") ? { Authorization: "Bearer " + key } : {}),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error("Private index HTTP " + r.status);
  return r.json();
}
if (publish) {
  assert(complete, "Generate embeddings first");
  const existing = (await request("bucket")).find((b) => b.name === bucket);
  if (!existing)
    await request("bucket", {
      id: bucket,
      name: bucket,
      public: false,
      allowed_mime_types: ["application/json"],
      file_size_limit: 5242880,
    });
  const info = await request("bucket/" + bucket);
  assert.equal(info.public, false);
  try {
    await request(
      "object/" + path,
      fields.map((f) => current[f]),
    );
  } catch (err) {
    if (!err.message.endsWith("HTTP 409")) throw err;
  }
}
try {
  const rows = await request("object/authenticated/" + path);
  assert(
    Array.isArray(rows) && rows.length === docs.length && rows.every(valid),
  );
  if (publish)
    assert.deepEqual(
      rows,
      fields.map((f) => current[f]),
    );
  else
    fs.writeFileSync(
      file,
      JSON.stringify(Object.fromEntries(fields.map((f, i) => [f, rows[i]]))),
    );
  console.log(rows.length, "private snapshot vectors verified");
} catch (err) {
  if (publish) throw err;
  console.warn("Private vector snapshot unavailable. Using runtime retrieval.");
}
