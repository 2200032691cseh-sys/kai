import fs from "node:fs";
import questions from "./eval/questions.json";
import { chat } from "./lib/bot";
const mode = process.argv[2] ?? "ci";
const pct = (a: number[], q: number) =>
  a.sort((x, y) => x - y)[Math.ceil(a.length * q) - 1];
async function run() {
  if (mode === "ci") await import("./tests/provider.mjs");
  else if (mode !== "live" || !process.env.GEMINI_API_KEY)
    throw Error("Expected ci or live with credentials");
  console.log(
    mode === "ci"
      ? "Offline routing regression with stub provider"
      : "Live Gemini",
  );
  let rows = [];
  for (let x of questions) {
    if (mode === "live" && rows.length)
      await new Promise((r) =>
        setTimeout(r, Number(process.env.BATCH_DELAY_MS || 65000)),
      );
    let start = performance.now(),
      r = await chat(x.q),
      ms = performance.now() - start;
    let route =
      x.action === "answer"
        ? !r.offer && !r.handoff
        : x.action === "offer"
          ? r.offer
          : r.handoff;
    let ok = route && r.url === x.source && r.a.includes(x.expected);
    rows.push({ ...x, ...r, route, ok, ms });
  }
  let times = rows.map((r) => r.ms);
  console.log(rows.filter((r) => !r.ok).map((r) => [r.q, r.a.slice(0, 55)]));
  console.log({
    correct: rows.filter((r) => r.ok).length,
    handoffs: rows.filter((r) => r.action !== "answer" && r.route).length,
    p50: pct(times, 0.5),
    p95: pct(times, 0.95),
  });
  fs.writeFileSync("eval/" + mode + ".json", JSON.stringify(rows, null, 1));
  if (rows.some((r) => !r.ok)) process.exitCode = 1;
}
run();
