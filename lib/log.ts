import fs from "node:fs";
import { z } from "zod";
import { remote } from "./bot";
export const record = z.object({
  id: z.string(),
  session: z.string(),
  q: z.string(),
  a: z.string(),
  url: z.string(),
  unknown: z.boolean(),
  summary: z.string(),
  feedback: z.number(),
  ms: z.number(),
  time: z.string(),
  tag: z.string(),
});
type Row = z.infer<typeof record>;
const file = ".local/logs.json";
const local = () =>
  fs.existsSync(file)
    ? record.array().parse(JSON.parse(fs.readFileSync(file, "utf8")))
    : [];
export async function logs(
  action: "save" | "vote" | "list" | "erase",
  row?: Row,
  id?: string,
  feedback?: number,
): Promise<Row[]> {
  let url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (process.env.KAI_OFFLINE !== "1" && url && key) {
    let method = { save: "POST", vote: "PATCH", list: "GET", erase: "DELETE" }[
      action
    ];
    let res = await remote(
      url +
        "/rest/v1/chats" +
        (action === "vote"
          ? "?id=eq." + id
          : action === "erase"
            ? "?id=not.is.null"
            : action === "list"
              ? "?order=time.desc&limit=1000"
              : ""),
      {
        method,
        headers: {
          apikey: key,
          ...(key.startsWith("ey") ? { Authorization: "Bearer " + key } : {}),
          "Content-Type": "application/json",
          Prefer: "resolution=ignore-duplicates",
        },
        body: JSON.stringify(action === "vote" ? { feedback } : row),
      },
    );
    if (!res.ok) throw Error();
    return action === "list" ? record.array().parse(await res.json()) : [];
  }
  if (process.env.VERCEL) throw Error();
  fs.mkdirSync(".local", { recursive: true });
  let rows = local();
  if (action === "list") return rows.reverse();
  if (row) rows.push(row);
  if (action === "vote")
    for (let r of rows) if (r.id === id) r.feedback = feedback || 0;
  fs.writeFileSync(file, JSON.stringify(action === "erase" ? [] : rows));
  return [];
}
const rates = new Map<string, { end: number; n: number }>();
export function limited(req: Request, max = 20) {
  let ip =
    req.headers.get("x-vercel-forwarded-for") ||
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for") ||
    "local";
  let k = new URL(req.url).pathname + ip,
    now = Date.now();
  if (rates.size > 5000)
    for (let [key, r] of rates) if (r.end <= now) rates.delete(key);
  let r = rates.get(k);
  if (!r || now >= r.end) {
    r = { end: now + 60000, n: 0 };
    rates.set(k, r);
  }
  return ++r.n > max;
}
export async function input(req: Request) {
  if (Number(req.headers.get("content-length")) > 4096) return null;
  try {
    return (await req.json()) as unknown;
  } catch {
    return null;
  }
}
