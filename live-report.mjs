import fs from "node:fs";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const docs = read("content/index.json");
const vectors = read("content/vectors.json");
const questions = read("eval/questions.json");
const count = docs.filter((d) => {
  const v = vectors[d.q + " " + d.a];
  return v?.length === 768 && v.every(Number.isFinite) && Math.hypot(...v) > 0;
}).length;
const time = (rows, q) => {
  const sorted = rows.map((x) => x.probe).sort((a, b) => a - b);
  return sorted.length
    ? Math.round(sorted[Math.ceil(sorted.length * q) - 1])
    : null;
};
const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"].map((model) => {
  const file = ".local/" + model + ".json";
  const rows = fs.existsSync(file) ? read(file) : [];
  if (rows.some((row, i) => row.q !== questions[i]?.q))
    throw Error("Question set changed");
  const valid = rows.filter((x) => x.i !== -2);
  const shouldAbstain = rows.filter((x) => x.action !== "answer");
  return {
    model,
    attempted: rows.length,
    structuredResponses: valid.length,
    unavailable: rows.length - valid.length,
    pipelineMatches: rows.filter((x) => x.ok).length,
    requiredEscalations: shouldAbstain.length,
    correctlyRouted: shouldAbstain.filter((x) => x.route).length,
    directProbeMatches: rows.filter((x) => x.probeOK).length,
    successfulMedianMs: time(valid, 0.5),
    successfulP95Ms: time(valid, 0.95),
    allAttemptsMedianMs: time(rows, 0.5),
    allAttemptsP95Ms: time(rows, 0.95),
    successfulWithinThreeSeconds: valid.filter((x) => x.probe < 3000).length,
    outcomes: rows.map(({ q, i, probe, probeOK, ok, selected }) => ({
      q,
      index: i,
      ms: Math.round(probe),
      probeOK,
      pipelineOK: ok,
      url: selected?.url,
    })),
  };
});
const report = {
  validVectors: count,
  totalPassages: docs.length,
  questions: questions.length,
  models,
};
fs.writeFileSync("eval/live.json", JSON.stringify(report, null, 2) + "\n");
console.log(count, "of", docs.length, "valid vectors");
console.table(models.map(({ outcomes, ...stats }) => stats));
