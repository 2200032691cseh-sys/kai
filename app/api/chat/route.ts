import { catalogue } from "../../../lib/catalogue";
import { z } from "zod";
import { chat, guard, safety } from "../../../lib/bot";
import { logs, input, limited } from "../../../lib/log";
import { preferences } from "../../../lib/discovery";

export async function POST(req: Request) {
  let start = Date.now();
  if (limited(req))
    return new Response("Please wait a minute before sending more messages.", {
      status: 429,
    });
  let data = z
    .object({
      message: z.string().trim().min(1).max(400),
      product: z.number().int().min(0).max(47).optional(),
      session: z.string().uuid(),
      prefs: preferences.optional(),
    })
    .strict()
    .safeParse(await input(req));
  if (!data.success)
    return new Response("Please check your message.", { status: 400 });
  let { message, product, session } = data.data;
  const respond = async () =>
    guard(message.toLowerCase()) ??
    chat(message, product, data.data.prefs, await catalogue());
  let timer: ReturnType<typeof setTimeout> | undefined;
  const r = await Promise.race([
    respond(),
    new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), 12500);
    }),
  ]).finally(() => clearTimeout(timer));
  if (!r) return new Response("Please try again shortly.", { status: 503 });
  let id: string = crypto.randomUUID();
  let q =
    r.url === "/help/privacy" || r.handoff || r.url === "/help#track"
      ? "[private]"
      : safety(message)
        ? "[Health question]"
        : message.replace(
            /\S+@\S+|\d{6,}|(?:my name is|i am|i'm) .*/gi,
            "[private]",
          );
  let summary = r.handoff
    ? [
        "Request — " + q.replace(/\s+/g, " ").slice(0, 100),
        "Context — " + (product === undefined ? "shop" : "product " + product),
        "Next step — review this conversation",
      ].join("\n")
    : "";
  try {
    await logs("save", {
      id,
      session,
      q,
      a: r.a,
      url: r.url,
      unknown: r.unknown,
      summary,
      feedback: 0,
      ms: Date.now() - start,
      time: new Date().toISOString(),
      tag: "live",
    });
  } catch {
    if (r.handoff)
      return new Response("Could not confirm your request. Please try again.", {
        status: 503,
      });
    id = "";
  }
  return new Response(r.a, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      ...("model" in r ? { "X-Model": String(r.model) } : {}),
      "X-Source": r.url,
      "X-Offer": String(r.offer),
      "X-Chat": id,
      "X-Advice": encodeURIComponent(JSON.stringify(r.advice ?? null)),
      "X-Handoff": String(r.handoff),
    },
  });
}
