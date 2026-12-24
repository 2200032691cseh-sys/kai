"use client";
import { useRef, useState } from "react";
import Inventory from "./inventory";
type Row = {
  id: string;
  session?: string;
  q: string;
  a: string;
  tag: string;
  feedback: number;
  ms: number;
  summary: string;
  unknown: boolean;
  time?: string;
};
export default function Admin() {
  let [password, P] = useState(""),
    [rows, R] = useState<Row[]>(),
    [error, E] = useState(""),
    [filter, F] = useState("Live");
  const revision = useRef(0);
  async function load(action: string) {
    const current = ++revision.current;
    E("Loading…");
    try {
      let res = await fetch("/api/admin", {
        method: "POST",
        body: JSON.stringify({ password, action }),
        signal: AbortSignal.timeout(8000),
      });
      if (current !== revision.current) return;
      if (!res.ok) {
        E(
          res.status === 503
            ? "Storage unavailable. Check project status."
            : res.status === 429
              ? "Wait one minute."
              : "Access denied.",
        );
        return;
      }
      let d = await res.json();
      if (current !== revision.current) return;
      R([...d.rows, ...d.sample]);
      E("");
    } catch {
      if (current === revision.current) E("Could not connect.");
    }
  }

  const groups = new Map<string, Row[]>();
  for (const row of rows ?? []) {
    if ((filter === "Sample") !== (row.tag === "sample")) continue;
    const key = row.session || row.id;
    const turns = groups.get(key) ?? [];
    turns.push(row);
    groups.set(key, turns);
  }
  const stamp = (row: Row) => Date.parse(row.time || "") || 0;
  const shown = Array.from(groups.entries())
    .filter(([, turns]) =>
      turns.some((r) =>
        filter === "Handoffs"
          ? !!r.summary
          : filter === "Unanswered"
            ? r.unknown
            : filter === "Feedback"
              ? !!r.feedback
              : true,
      ),
    )
    .map(([key, turns]) => {
      turns.sort((a, b) => stamp(a) - stamp(b));
      return { key, turns, latest: turns[turns.length - 1] };
    })
    .sort((a, b) => stamp(b.latest) - stamp(a.latest));
  const count = shown.reduce((sum, g) => sum + g.turns.length, 0);
  const date = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return (
    <div className="wrap read">
      <h1>Support desk</h1>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          load("list");
        }}
      >
        <input
          type="password"
          aria-label="Admin password"
          required
          value={password}
          onChange={(e) => P(e.target.value)}
        />
        <button className="btn">{rows ? "Refresh" : "Sign in"}</button>
      </form>
      <p role="status">{error}</p>
      {rows && (
        <>
          <div className="row">
            {["Live", "Unanswered", "Handoffs", "Feedback", "Sample"].map(
              (x) => (
                <button
                  key={x}
                  className="option"
                  aria-pressed={filter === x}
                  onClick={() => {
                    F(x);
                  }}
                >
                  {x}
                </button>
              ),
            )}
            <button
              onClick={() => {
                if (confirm("Delete every live chat and feedback entry?"))
                  load("erase");
              }}
            >
              Delete all logs
            </button>
            <button
              onClick={() => {
                revision.current++;
                E("");
                F("Live");
                R(undefined);
                P("");
              }}
            >
              Sign out
            </button>
          </div>
          <Inventory password={password} />

          <p role="status">
            {shown.length}{" "}
            {shown.length === 1 ? "conversation" : "conversations"} · {count}{" "}
            {count === 1 ? "exchange" : "exchanges"}
          </p>
          {!shown.length && <p>No conversations in this view yet.</p>}
          {shown.map(({ key, turns, latest }, index) => (
            <details
              className="conversation"
              key={filter + key}
              open={index === 0}
            >
              <summary>
                <span className="min-w-0">
                  <span className="block text-sm">
                    {latest.tag === "sample"
                      ? "Sample chat"
                      : stamp(latest)
                        ? date.format(stamp(latest))
                        : "Guest chat"}{" "}
                    ? {turns.length}{" "}
                    {turns.length === 1 ? "exchange" : "exchanges"}
                  </span>
                  <span className="conversation-title">{turns[0].q}</span>
                  <span className="flex flex-wrap gap-2 text-sm">
                    {turns.some((r) => r.unknown) && <span>Unanswered</span>}
                    {turns.some((r) => r.summary) && <span>Handoff</span>}
                    {turns.some((r) => r.feedback) && <span>Feedback</span>}
                  </span>
                </span>
              </summary>
              <ol aria-label="Conversation history">
                {turns.map((r) => (
                  <li key={r.id}>
                    <div className="shopper-turn">
                      <strong>Shopper</strong>
                      <div>{r.q}</div>
                    </div>
                    <div className="kai-turn">
                      <strong>Kai</strong>
                      <div>{r.a}</div>
                      <div className="mt-2 text-xs">
                        {stamp(r) ? date.format(stamp(r)) + " ? " : ""}
                        {r.ms} ms ?{" "}
                        {r.feedback === 1
                          ? "Helpful"
                          : r.feedback === -1
                            ? "Unhelpful"
                            : "No vote"}
                        {r.unknown ? " ? Unanswered" : ""}
                      </div>
                    </div>
                    {r.summary && (
                      <div className="handoff-note">
                        <strong>Handoff</strong>
                        <div>{r.summary}</div>
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </details>
          ))}
        </>
      )}
    </div>
  );
}
