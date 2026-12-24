import { z } from "zod";
import { logs, input, limited } from "../../../lib/log";
export async function POST(req: Request) {
  if (limited(req)) return new Response(null, { status: 429 });
  let r = z
    .object({
      id: z.string().uuid(),
      feedback: z.union([z.literal(-1), z.literal(1)]),
    })
    .strict()
    .safeParse(await input(req));
  if (!r.success) return new Response(null, { status: 400 });
  try {
    await logs("vote", undefined, r.data.id, r.data.feedback);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
