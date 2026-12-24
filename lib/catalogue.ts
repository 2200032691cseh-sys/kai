import { z } from "zod";
import seed from "../content/shop.json";
import { cache } from "react";

export const variant = z
  .object({
    size: z.string().min(1).max(32),
    price: z.number().int().min(1).max(999999),
    stock: z.boolean(),
  })
  .strict();
const text = z.string().trim().min(1).max(2000);
export const product = z
  .object({
    id: z.number().int().min(0).max(47),
    name: text.max(100),
    category: z.enum(seed.categories),
    skin: z.enum(seed.skins),
    need: z.enum(seed.needs),
    description: text,
    ingredients: text,
    use: text,
    caution: text,
    related: z.array(z.number().int().min(0).max(47)),
    variants: z.array(variant).min(1).max(10),
    revision: z.number().int().positive(),
  })
  .strict();
export type Product = z.infer<typeof product>;
export const validate = z
  .array(product)
  .length(seed.products.length)
  .refine((rows) =>
    rows.every(
      (p, i) =>
        p.id === i &&
        p.variants.length === seed.products[i].variants.length &&
        p.variants.every(
          (v, j) => v.size === seed.products[i].variants[j].size,
        ),
    ),
  );
export const change = z
  .object({
    id: product.shape.id,
    revision: product.shape.revision,
    name: product.shape.name,
    description: text,
    variants: product.shape.variants,
  })
  .strict();
export type Change = z.infer<typeof change>;

export async function request(
  query: string,
  method: "GET" | "PATCH" | "POST" = "GET",
  body?: unknown,
) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY,
    host = process.env.SUPABASE_URL;
  if (!key || !host || process.env.KAI_OFFLINE === "1")
    throw Error("Catalogue not configured");
  const url = new URL("/rest/v1/kai_products" + query, host);
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url.origin))
    throw Error("Invalid project URL");
  for (let i = 0; i < 2; i++) {
    let r: Response;
    try {
      r = await fetch(url, {
        method,
        cache: "no-store",
        redirect: "error",
        headers: {
          apikey: key,
          ...(key.startsWith("ey") ? { Authorization: "Bearer " + key } : {}),
          "Content-Type": "application/json",
          Prefer:
            method === "POST"
              ? "resolution=ignore-duplicates,return=representation"
              : "return=representation",
        },
        ...(method === "GET" ? {} : { body: JSON.stringify(body) }),
        signal: AbortSignal.timeout(method === "GET" ? 1800 : 9000),
      });
    } catch {
      if (i === 0 && method === "GET") continue;
      throw Error("Catalogue unavailable");
    }
    if (r.ok) return (await r.json()) as unknown;
    if (r.status < 500 || method !== "GET")
      throw Error("Catalogue HTTP " + r.status);
  }
  throw Error("Catalogue unavailable");
}
export async function readProducts() {
  return (await snapshot()).rows;
}
export async function saveProduct(input: Change) {
  const row = change.parse(input);
  if (
    row.variants.length !== seed.products[row.id].variants.length ||
    row.variants.some(
      (v, j) => v.size !== seed.products[row.id].variants[j].size,
    )
  )
    throw Error("Invalid size");
  const { rows, version } = await snapshot();
  if (rows[row.id].revision !== row.revision) return undefined;
  if (version) {
    const next = { ...rows[row.id], ...row, revision: row.revision + 1 };
    if (
      rows.some(
        (p) =>
          p.id !== row.id && p.name.toLowerCase() === row.name.toLowerCase(),
      )
    )
      throw Error("Duplicate name");
    try {
      await publish(
        rows.map((p) => (p.id === row.id ? next : p)),
        version + 1,
      );
    } catch (e) {
      if ((await latest())?.version !== version) return undefined;
      throw e;
    }
    return next;
  }
  const data = await request(
    "?id=eq." + row.id + "&revision=eq." + row.revision,
    "PATCH",
    {
      name: row.name,
      description: row.description,
      variants: row.variants,
      revision: row.revision + 1,
    },
  );
  return product.array().max(1).parse(data)[0];
}
export function storefront(rows: unknown) {
  const byId = new Map<number, Product>();
  if (Array.isArray(rows))
    for (const item of rows) {
      const parsed = product.safeParse(item);
      if (!parsed.success) continue;
      const p = parsed.data,
        variants = seed.products[p.id].variants;
      if (
        p.variants.length === variants.length &&
        p.variants.every((v, i) => v.size === variants[i].size)
      )
        byId.set(p.id, p);
    }
  const live =
    byId.size === seed.products.length &&
    Array.isArray(rows) &&
    rows.length === byId.size;
  return {
    ...seed,
    live,
    products: seed.products.map(
      (p) =>
        byId.get(p.id) ?? {
          ...p,
          variants: p.variants.map((v) => ({ ...v, stock: false })),
        },
    ),
  };
}
export const catalogue = cache(async () => {
  if (
    process.env.KAI_OFFLINE === "1" ||
    (!process.env.SUPABASE_URL && !process.env.VERCEL)
  )
    return { ...seed, live: true };
  try {
    const data = await snapshot(true);
    return storefront(data.rows);
  } catch {
    return storefront([]);
  }
});
export const bucket = "kai-catalogue";
export async function storage(path: string, body?: unknown) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY,
    host = process.env.SUPABASE_URL;
  if (!key || !host || process.env.KAI_OFFLINE === "1")
    throw Error("Storage not configured");
  const url = new URL("/storage/v1/" + path, host);
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url.origin))
    throw Error("Invalid project URL");
  const reading = !body || path.startsWith("object/list/");
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, {
        method: body ? "POST" : "GET",
        cache: "no-store",
        redirect: "error",
        headers: {
          apikey: key,
          ...(key.startsWith("ey") ? { Authorization: "Bearer " + key } : {}),
          "Content-Type": "application/json",
          "x-upsert": "false",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(reading ? 2200 : 8000),
      });
      if (r.ok) return (await r.json()) as unknown;
      if (r.status < 500 || !reading) throw Error("Storage HTTP " + r.status);
    } catch (e) {
      if (
        !reading ||
        i === 1 ||
        (e instanceof Error && e.message.startsWith("Storage HTTP"))
      )
        throw e;
    }
  }
  throw Error("Storage unavailable");
}
export async function latest() {
  const files = z
    .array(z.object({ name: z.string().regex(/^v[0-9]{10}\.json$/) }))
    .parse(
      await storage("object/list/" + bucket, {
        prefix: "",
        limit: 1,
        sortBy: { column: "name", order: "desc" },
      }),
    );
  if (!files.length) return null;
  return {
    version: Number(files[0].name.slice(1, 11)),
    rows: validate.parse(
      await storage("object/authenticated/" + bucket + "/" + files[0].name),
    ),
  };
}
export async function publish(rows: Product[], version: number) {
  await storage(
    "object/" + bucket + "/v" + String(version).padStart(10, "0") + ".json",
    validate.parse(rows),
  );
}
let missingUntil = 0;
export async function snapshot(allowPartial = false) {
  if (Date.now() > missingUntil) {
    try {
      const data = await request("?select=*&order=id.asc");
      if (!Array.isArray(data) || data.length)
        return {
          rows: allowPartial ? (data as Product[]) : validate.parse(data),
          version: 0,
        };
    } catch (e) {
      if (!(e instanceof Error && e.message === "Catalogue HTTP 404")) throw e;
    }
    missingUntil = Date.now() + 60000;
  }
  const stored = await latest();
  if (!stored) throw Error("Missing catalogue");
  return stored;
}
