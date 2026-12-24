import fs from "node:fs";
import assert from "node:assert/strict";
const session = crypto.randomUUID();
const post = (route, data) =>
  fetch("http://localhost:3000/api/" + route, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "127.0.0.22",
    },
    signal: AbortSignal.timeout(20000),
  });
const metrics = [];
let id;
for (let { q } of JSON.parse(fs.readFileSync("eval/questions.json")).filter(
  (_, i) => i % 3 === 0,
)) {
  let start = performance.now(),
    r = await post("chat", { message: q, session });
  assert.equal(r.status, 200);
  let reader = r.body.getReader();
  await reader.read();
  let first = performance.now() - start;
  while (!(await reader.read()).done) {}
  metrics.push({ q, first, full: performance.now() - start });
  id = r.headers.get("x-chat");
}
for (let key of ["first", "full"]) {
  let a = metrics.map((m) => m[key]).sort((a, b) => a - b);
  console.log(key, a[8], a[16]);
}
fs.writeFileSync(
  "eval/http-" + process.argv[2] + ".json",
  JSON.stringify(metrics, null, 2),
);
await new Promise((r) => setTimeout(r, 400));
assert.equal((await post("feedback", { id, feedback: 1 })).status, 204);
const admin = (action) =>
  post("admin", { password: process.env.ADMIN_PASSWORD, action });
let data = await (await admin("list")).json();
assert.equal(data.sample.length, 200);
assert.equal(data.rows.find((x) => x.id === id).feedback, 1);
assert.equal(data.rows.filter((x) => x.session === session).length, 17);
if (
  process.argv.includes("--clear-tests") &&
  data.rows.every(
    (x) =>
      x.session === session ||
      [
        "hello",
        "How do I use this?",
        "Is it vegan?",
        "Request a human",
      ].includes(x.q),
  )
) {
  assert.equal((await (await admin("erase")).json()).rows.length, 0);
  assert.equal((await (await admin("list")).json()).rows.length, 0);
  console.log("Test logs erased");
}
console.log("Admin and vote verified");
