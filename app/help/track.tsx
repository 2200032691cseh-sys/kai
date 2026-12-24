"use client";
import { useState } from "react";
export default function Track() {
  let [a, set] = useState("");
  return (
    <>
      <h2 id="track" className="block">
        Track an order
      </h2>
      <p>Try K10002 with guest2@example.com. Use sample details only.</p>
      <form
        className="row"
        onSubmit={async (e) => {
          e.preventDefault();
          let f = new FormData(e.currentTarget);
          set("Checking…");
          try {
            let r = await fetch("/api/track", {
              method: "POST",
              signal: AbortSignal.timeout(8000),
              body: JSON.stringify(Object.fromEntries(f)),
            });
            set(await r.text());
          } catch {
            set("Please try again later.");
          }
        }}
      >
        <input
          required
          name="number"
          aria-label="Order number"
          placeholder="K10002"
        />
        <input
          required
          name="email"
          aria-label="Sample email"
          placeholder="guest2@example.com"
        />
        <button className="btn" disabled={a === "Checking…"}>
          Track
        </button>
      </form>
      <p role="status">{a}</p>
    </>
  );
}
