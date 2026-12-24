"use client";
import type Shop from "../content/shop.json";

import { useEffect, useState, useRef } from "react";
import { Cards, startingPrice } from "./cards";
import { Checkout } from "./checkout";
import { useList, write } from "./ui";
import Link from "next/link";
import Image from "next/image";
type Filters = {
  q: string;
  category: string;
  skin: string;
  need: string;
  sort: string;
  group: string;
  page: number;
};
export default function Store({
  data,
  mode = "Shop all",
  initial,
}: {
  data: typeof Shop & { live?: boolean };
  mode?: string;
  initial?: Filters;
}) {
  const { products, categories, skins, needs, bundles, collections } = data;
  let saved = useList("saved"),
    bag = useList("bag"),
    [q, Q] = useState(initial?.q ?? ""),
    [c, C] = useState(initial?.category ?? ""),
    [s, S] = useState(initial?.skin ?? ""),
    [n, N] = useState(initial?.need ?? ""),
    [sort, T] = useState(initial?.sort ?? ""),
    [requestedPage, P] = useState(initial?.page ?? 0),
    [group, G] = useState(initial?.group ?? ""),
    input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (new URLSearchParams(location.search).has("search"))
      input.current?.focus();
  }, []);
  useEffect(() => {
    if (!initial) return;
    const url = new URL(location.href);
    const values = {
      q,
      category: c,
      skin: s,
      need: n,
      sort,
      group,
      page: requestedPage ? String(requestedPage + 1) : "",
    };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) window.history.replaceState(null, "", url);
  }, [initial, q, c, s, n, sort, group, requestedPage]);
  let rows = bag.flatMap((key, i) => {
      let [id, j] = key.split("-").map(Number),
        p = products[id],
        v = p?.variants[j];
      return v ? [{ p, v, i }] : [];
    }),
    subtotal = rows.reduce((a, x) => a + (x.v.stock ? x.v.price : 0), 0),
    fee = subtotal === 0 || subtotal >= 999 ? 0 : 60;
  if (mode === "Bag")
    return (
      <div className="wrap">
        <h1>Your bag</h1>
        {rows.length ? (
          <>
            {rows.map(({ p, v, i }) => (
              <div key={i} className="row line">
                <Image
                  width={80}
                  height={80}
                  src={"/" + p.id + ".webp"}
                  alt=""
                />
                <Link href={"/product/" + p.id}>
                  {p.name} · {v.size}
                </Link>{" "}
                {v.stock ? "₹" + v.price : "Sold out"}
                <button
                  onClick={() =>
                    write(
                      "bag",
                      bag.filter((_, j) => j !== i),
                    )
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            <p>
              Subtotal ₹{subtotal} · Shipping ₹{fee}
            </p>
            <h2>Total ₹{subtotal + fee}</h2>
          </>
        ) : (
          <Link href="/shop">Your bag is empty. Shop all →</Link>
        )}
        <Checkout
          subtotal={subtotal}
          fee={fee}
          count={data.live === false ? 0 : rows.filter((x) => x.v.stock).length}
        />
      </div>
    );
  let groups = [...collections, ...bundles],
    g = groups.find((x) => x.name === group);
  let items = products.filter(
    (p) =>
      (mode !== "Wishlist" || saved.includes(String(p.id))) &&
      (!g || g.ids.includes(p.id)) &&
      (!c || c === p.category) &&
      (!s || s === p.skin) &&
      (!n || n === p.need) &&
      [p.name, p.description, p.category, p.ingredients, p.need]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort)
    items.sort(
      (a, b) =>
        (startingPrice(a) - startingPrice(b)) * (sort === "Price ↑" ? 1 : -1),
    );
  const page = Math.min(
    requestedPage,
    Math.max(0, Math.ceil(items.length / 12) - 1),
  );
  function select(
    label: string,
    options: string[],
    v: string,
    set: (v: string) => void,
  ) {
    return (
      <select
        aria-label={label}
        value={v}
        onChange={(e) => {
          set(e.target.value);
          P(0);
        }}
      >
        <option value="">{label}</option>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    );
  }
  return (
    <div className="wrap">
      <h1>{mode}</h1>
      <div className="row filters">
        <input
          ref={input}
          type="search"
          maxLength={100}
          placeholder="Search skincare"
          aria-label="Search skincare"
          value={q}
          onChange={(e) => {
            Q(e.target.value);
            P(0);
          }}
        />
        {select("Category", categories, c, C)}
        {select("Skin type", skins, s, S)}
        {select("Need", needs, n, N)}
        {select(
          "Collections & bundles",
          groups.map((x) => x.name),
          group,
          G,
        )}
        {select("Sort", ["Price ↑", "Price ↓"], sort, T)}
        <button
          onClick={() => {
            Q("");
            C("");
            S("");
            N("");
            T("");
            G("");
            P(0);
          }}
        >
          Reset
        </button>
      </div>
      <p role="status">
        {items.length ? items.length + " products" : "No products here yet."}
      </p>
      <Cards items={items.slice(page * 12, page * 12 + 12)} />
      <div className="row block">
        {Array.from({ length: Math.ceil(items.length / 12) }, (_, i) => (
          <button
            className="option"
            key={i}
            aria-pressed={page === i}
            onClick={() => {
              P(i);
              window.scrollTo(0, 0);
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
