import { order, orderSchema } from "../../../lib/bot";
import { input, limited } from "../../../lib/log";
export async function POST(req: Request) {
  if (limited(req, 10))
    return new Response("Please wait one minute.", { status: 429 });
  let r = orderSchema.strict().safeParse(await input(req));
  return r.success
    ? new Response(order(r.data.number, r.data.email))
    : new Response("Please use a sample order number and sample email.", {
        status: 400,
      });
}
