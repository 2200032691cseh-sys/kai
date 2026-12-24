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
export function rank(query: string, v?: number[]) {
  let t = tokens(query);
  const queryNorm = v ? Math.hypot(...v) : 0;
  return index
    .map((d) => ({
      q: d.q,
      a: d.a,
      url: d.url,
      score:
        (v && queryNorm && d.norm
          ? d.v.reduce((sum, n, i) => sum + n * v[i], 0) / (d.norm * queryNorm)
          : 0) +
        t.filter((w) => d.words.includes(w)).length /
          Math.sqrt((t.length || 1) * (d.words.length || 1)),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
