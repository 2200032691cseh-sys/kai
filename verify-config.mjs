import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import config from "./next.config.mjs";
const files = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split(
  "\n",
);
for (const path of files)
  assert(
    !/(^|\/)(?:\.env(?!\.example$)|\.local\/|vectors\.json$|.*\.(?:pem|key|dump|backup|safetensors)$)/.test(
      path,
    ),
    "Private artifact: " + path,
  );
const headers = (await config.headers())[0].headers;
assert.equal(config.poweredByHeader, false);
assert(headers.some((h) => h.key === "X-Frame-Options" && h.value === "DENY"));
assert(
  headers.some(
    (h) =>
      h.key === "Content-Security-Policy" &&
      h.value.includes("object-src 'none'"),
  ),
);
