import { version, valid } from "../corpus.mjs";
import docs from "../content/index.json";
import data from "../content/vectors.json";
const vectors: Record<string, number[]> = data;
export function cosine(a: number[], b: number[]) {
  return (
    a.reduce((s, x, i) => s + x * b[i], 0) /
    (Math.hypot(...a) * Math.hypot(...b) || 1)
  );
}
export const tokens = (s: string) =>
  s
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.filter(
      (w) =>
        !"a an is how do i for does what where the you my in to of with it can are and about"
          .split(" ")
          .includes(w),
    )
    .map((w) => w.replace(/s$/, "")) || [];
const index = docs.map((d) => ({
  ...d,
  words: tokens(d.q),
  v: vectors[d.q + " " + d.a],
  norm: Math.hypot(...(vectors[d.q + " " + d.a] || [])),
}));
export function rank(
  query: string,
  v?: number[],
  remote?: Map<number, number>,
) {
  let t = tokens(query);
  const queryNorm = v ? Math.hypot(...v) : 0;
  return index
    .map((d, id) => ({
      q: d.q,
      a: d.a,
      url: d.url,
      score:
        (remote
          ? (remote.get(id) ?? 0)
          : v && queryNorm && d.norm
            ? d.v.reduce((sum, n, i) => sum + n * v[i], 0) /
              (d.norm * queryNorm)
            : 0) +
        t.filter((w) => d.words.includes(w)).length /
          Math.sqrt((t.length || 1) * (d.words.length || 1)),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}

const corpus = version(docs);
export async function retrieve(query: string, embed: () => Promise<number[]>) {
  const host = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const hosted = !!(
    host &&
    key &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(host)
  );
  if (!hosted && !Object.keys(vectors).length) return rank(query);
  let v: number[];
  try {
    v = await embed();
    if (!valid(v)) return rank(query);
  } catch {
    return rank(query);
  }
  if (hosted && key && process.env.KAI_OFFLINE !== "1") {
    try {
      const res = await fetch(host + "/rest/v1/rpc/kai_match", {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(1200),
        headers: {
          apikey: key,
          ...(key.startsWith("ey") ? { Authorization: "Bearer " + key } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ version_key: corpus, query_vector: v }),
      });
      if (res.ok) {
        const hits = await res.json();
        if (
          Array.isArray(hits) &&
          hits.length &&
          hits.every(
            (h) =>
              Number.isInteger(h.doc_id) &&
              docs[h.doc_id] &&
              Number.isFinite(h.similarity) &&
              Math.abs(h.similarity) <= 1.00001,
          )
        )
          return rank(
            query,
            undefined,
            new Map(hits.map((h) => [h.doc_id, h.similarity])),
          );
      }
    } catch {
      /* Use the version-matched local index during service interruptions. */
    }
  }
  return rank(query, v);
}
