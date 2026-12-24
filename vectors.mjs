import fs from "node:fs";
import assert from "node:assert/strict";
import { version, valid } from "./corpus.mjs";
import docs from "./content/index.json" with { type: "json" };
import cache from "./content/vectors.json" with { type: "json" };
const corpus = version(docs);
const rows = docs.map(({ q, a }, doc_id) => ({
  corpus,
  doc_id,
  embedding: cache[q + " " + a],
}));
const mode = process.argv[2] ?? "test";
if (mode !== "test")
  assert(
    rows.every((r) => valid(r.embedding)),
    "Run node index.mjs --embed with server credentials first",
  );
if (mode === "publish") {
  const { SUPABASE_URL: host, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  assert(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(host) && key);
  const post = async (path, data) => {
    const r = await fetch(host + "/rest/v1/" + path, {
      method: "POST",
      headers: {
        apikey: key,
        ...(key.startsWith("ey") ? { Authorization: "Bearer " + key } : {}),
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify(data),
      redirect: "error",
      signal: AbortSignal.timeout(30000),
    });
    if (!r.ok) throw Error("Vector service HTTP " + r.status);
    return r;
  };
  await post("kai_vectors?on_conflict=corpus,doc_id", rows);
  const hits = await (
    await post("rpc/kai_match", {
      version_key: corpus,
      query_vector: rows[0].embedding,
    })
  ).json();
  assert(hits[0].similarity > 0.999);
  console.log(rows.length, "hosted vectors verified");
} else {
  assert(["test", "local"].includes(mode));
  const { PGlite } = await import("@electric-sql/pglite");
  const { vector } = await import("@electric-sql/pglite-pgvector");
  fs.mkdirSync(".local", { recursive: true });
  const db = await PGlite.create({
    dataDir: mode === "local" ? ".local/pgvector" : undefined,
    extensions: { vector },
  });
  try {
    await db.exec(
      "do $$ begin if not exists(select from pg_roles where rolname='service_role') then create role anon; create role authenticated; create role service_role bypassrls; end if; end $$;",
    );
    for (const path of [
      "supabase.sql",
      "catalogue.sql",
      "vectors.sql",
      "vectors.sql",
    ])
      await db.exec(fs.readFileSync(path, "utf8"));
    const items =
      mode === "test"
        ? [0, 1].map((doc_id) => ({
            doc_id,
            corpus,
            embedding: Array.from({ length: 768 }, (_, i) =>
              Number(i === doc_id),
            ),
          }))
        : rows;
    await db.query(
      "insert into public.kai_vectors select * from jsonb_populate_recordset(null::public.kai_vectors,$1::jsonb) on conflict(corpus,doc_id) do update set embedding=excluded.embedding",
      [JSON.stringify(items)],
    );
    const match = (key) =>
      db.query("select * from public.kai_match($1,$2)", [
        key,
        JSON.stringify(items[1].embedding),
      ]);
    assert.equal((await match(corpus)).rows[0].doc_id, 1);
    assert.equal((await match("obsolete")).rows.length, 0);
    await db.exec("set role anon");
    await assert.rejects(match(corpus), /permission denied/);
    console.log(
      items.length,
      "PostgreSQL vectors, version isolation and permissions verified",
    );
  } finally {
    await db.close();
  }
}
