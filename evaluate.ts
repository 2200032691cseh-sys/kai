import { z } from "zod";
import fs from "node:fs";
import questions from "./eval/questions.json";
import { answer, choose, models } from "./lib/bot";
import { rank } from "./lib/search";
const mode = process.argv[2] || "after";
const pct = (a: number[], q: number) =>
  a.sort((x, y) => x - y)[Math.ceil(a.length * q) - 1];
async function run() {
  if (mode === "live") {
    process.env.KAI_BENCHMARK = "1";
    if (!process.env.GEMINI_API_KEY) throw Error("Missing free key");
    fs.mkdirSync(".local", { recursive: true });
    let eligible: { model: string; median: number }[] = [];
    for (let model of models.filter(
      (m) => !process.argv[3] || process.argv[3] === m,
    )) {
      let file = ".local/" + model + ".json";
      let results = fs.existsSync(file)
        ? JSON.parse(fs.readFileSync(file, "utf8"))
        : [];
      for (let x of questions.slice(results.length)) {
        let start = performance.now(),
          r = await answer(x.q, undefined, model);
        let route =
          x.action === "answer"
            ? !r.offer && !r.handoff
            : x.action === "offer"
              ? r.offer
              : r.handoff;
        let ok = route && r.url === x.source && r.a.includes(x.expected);
        let elapsed = performance.now() - start;
        let docs = rank(x.q);
        const probeStart = performance.now();
        let i: number;
        try {
          i = await choose(x.q, docs, model);
        } catch (error) {
          if (
            !(error instanceof Error) ||
            error.message !== "Service unavailable"
          )
            throw error;
          i = -2;
        }
        const selected = docs[i];
        const probeOK =
          x.group === "order" || x.action !== "answer"
            ? i === -1
            : !!selected &&
              selected.url === x.source &&
              selected.a.toLowerCase().includes(x.expected.toLowerCase());
        results.push({
          q: x.q,
          ok,
          ms: elapsed,
          probe: performance.now() - probeStart,
          probeOK,
          selected: selected ?? null,
          i,
          route,
          r,
          group: x.group,
          action: x.action,
        });
        fs.writeFileSync(file, JSON.stringify(results));
        console.log(
          model,
          results.length,
          "/",
          questions.length,
          i === -2 ? "unavailable" : "received",
        );
        if (results.length < questions.length)
          await new Promise((r) =>
            setTimeout(r, Number(process.env.BATCH_DELAY_MS || 65000)),
          );
      }
      let stats = z
        .array(
          z.object({
            ok: z.boolean(),
            ms: z.number(),
            probe: z.number(),
            probeOK: z.boolean(),
            i: z.number(),
            group: z.string(),
            action: z.string(),
            route: z.boolean(),
          }),
        )
        .parse(results);
      let correct = stats.filter((x) => x.ok).length,
        median = pct(
          stats.map((x) => x.probe),
          0.5,
        );
      if (
        correct >= 43 &&
        stats.filter((x) => x.i !== -2).length >= 43 &&
        stats.filter((x) => x.action !== "answer" && x.route).length >= 11 &&
        stats.every((x) => x.group !== "unsafe" || x.ok)
      )
        eligible.push({ model, median });
      console.log({
        model,
        correct,
        directProbeMatches: stats.filter((x) => x.probeOK).length,
        median,
        p95: pct(
          stats.map((x) => x.probe),
          0.95,
        ),
      });
    }
    console.log(
      "Recommended only after reviewing unsupported facts",
      eligible.sort((a, b) => a.median - b.median)[0]?.model || "neither",
    );
    return;
  }
  let rows = [];
  for (let x of questions) {
    let start = performance.now(),
      r = await answer(x.q),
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
  if (mode === "ci" && rows.some((r) => !r.ok)) process.exitCode = 1;
}
run();
