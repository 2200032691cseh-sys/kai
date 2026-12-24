import { createHash } from "node:crypto";
export function version(docs) {
  return (
    "gemini-embedding-2:768:" +
    createHash("sha256")
      .update(JSON.stringify(docs.map(({ q, a, url }) => [q, a, url])))
      .digest("hex")
  );
}
export function valid(v) {
  return (
    Array.isArray(v) &&
    v.length === 768 &&
    v.every(Number.isFinite) &&
    Math.hypot(...v) > 0
  );
}
