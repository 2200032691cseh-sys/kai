"use client";
import { useState } from "react";
import type { Product, Change } from "../../lib/catalogue";
export default function Inventory({ password }: { password: string }) {
  const [rows, set] = useState<Product[]>([]),
    [id, select] = useState(0),
    [pending, busy] = useState(false),
    [status, report] = useState("");
  const p = rows[id];
  async function run(product?: Change) {
    if (pending) return;
    busy(true);
    report(product ? "Saving…" : "Loading…");
    try {
      const r = await fetch("/api/admin", {
        method: "POST",
        body: JSON.stringify({
          password,
          action: product ? "saveProduct" : "products",
          product,
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!r.ok) {
        report(
          r.status === 409
            ? "Another edit was saved first. Reload the catalogue."
            : r.status === 429
              ? "Wait one minute and reload."
              : r.status === 403
                ? "Check your password."
                : "Catalogue unavailable. Reload to verify your changes.",
        );
        return;
      }
      const data = await r.json();
      if (product) {
        set(rows.map((row) => (row.id === product.id ? data.product : row)));
        report("Saved. Reload the shop to see the change.");
      } else {
        set(data.products);
        report(data.products.length + " products");
      }
    } catch {
      report("Could not confirm changes. Reload the catalogue.");
    } finally {
      busy(false);
    }
  }
  return (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open && !rows.length) void run();
      }}
    >
      <summary>Products & inventory</summary>
      <p role="status">{status}</p>
      <button disabled={pending} onClick={() => run()}>
        Reload catalogue
      </button>
      {p && (
        <>
          <select
            className="w-full"
            disabled={pending}
            aria-label="Choose a product"
            value={id}
            onChange={(e) => {
              select(Number(e.target.value));
              report("");
            }}
          >
            {rows.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name}
              </option>
            ))}
          </select>
          <form
            key={p.id + "-" + p.revision}
            onSubmit={(e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              void run({
                id: p.id,
                revision: p.revision,
                name: String(fields.get("name")),
                description: String(fields.get("description")),
                variants: p.variants.map((v, j) => ({
                  size: v.size,
                  price: Number(fields.get("price" + j)),
                  stock: fields.has("stock" + j),
                })),
              });
            }}
          >
            <fieldset disabled={pending} className="grid gap-4 my-5">
              <label>
                Product name
                <input
                  className="w-full"
                  name="name"
                  required
                  maxLength={100}
                  defaultValue={p.name}
                />
              </label>
              <label>
                Description
                <textarea
                  className="w-full"
                  rows={4}
                  name="description"
                  required
                  maxLength={2000}
                  defaultValue={p.description}
                />
              </label>
              {p.variants.map((v, j) => (
                <div className="row" key={v.size}>
                  <label>
                    {v.size} · INR{" "}
                    <input
                      name={"price" + j}
                      type="number"
                      required
                      min={1}
                      max={999999}
                      defaultValue={v.price}
                    />
                  </label>
                  <label className="row">
                    <input
                      type="checkbox"
                      name={"stock" + j}
                      defaultChecked={v.stock}
                    />{" "}
                    In stock
                  </label>
                </div>
              ))}
              <button className="btn">Save product</button>
            </fieldset>
          </form>
        </>
      )}
    </details>
  );
}
