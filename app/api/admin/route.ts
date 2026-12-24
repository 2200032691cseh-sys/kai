import { z } from "zod";
import { timingSafeEqual, createHash } from "node:crypto";
import { logs, input, limited } from "../../../lib/log";
import sample from "../../../content/sample.json";
import { change, readProducts, saveProduct } from "../../../lib/catalogue";
const hash = (s: string) => createHash("sha256").update(s).digest();
export async function POST(req: Request) {
  if (limited(req, 10)) return new Response(null, { status: 429 });
  let d = z
    .object({
      password: z.string().min(1).max(256),
      action: z.enum(["list", "erase", "products", "saveProduct"]),
      product: change.optional(),
    })
    .strict()
    .safeParse(await input(req));
  if (
    !d.success ||
    !process.env.ADMIN_PASSWORD ||
    !timingSafeEqual(hash(d.data.password), hash(process.env.ADMIN_PASSWORD))
  )
    return new Response(null, { status: 403 });
  try {
    if (d.data.action === "products")
      return Response.json(
        { products: await readProducts() },
        { headers: { "Cache-Control": "no-store" } },
      );
    if (d.data.action === "saveProduct") {
      if (!d.data.product) return new Response(null, { status: 400 });
      const product = await saveProduct(d.data.product);
      return product
        ? Response.json(
            { product },
            { headers: { "Cache-Control": "no-store" } },
          )
        : new Response(null, { status: 409 });
    }
    return Response.json(
      { rows: await logs(d.data.action), sample },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}
