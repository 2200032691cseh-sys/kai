import seed from "../content/shop.json";
import guide from "../content/discovery.json";
import journal from "../content/journal.json";
import { z } from "zod";

export const preferences = z
  .object({
    goal: z.number().int().min(0).max(5).optional(),
    skin: z.number().int().min(0).max(5).optional(),
    budget: z.number().int().min(0).max(99999).optional(),
    pick: z.number().int().min(0).max(47).optional(),
    routine: z.boolean().optional(),
  })
  .strict();
export type Preferences = z.infer<typeof preferences>;
export type Advice = {
  prefs: Preferences;
  choices: string[];
  variant?: number;
};
const intents = [
  /\blips?\b|balm/,
  /cleanse|wash|clean skin/,
  /hydrat|serum|dewy|glow/,
  /moisturi|cream|comfort|tight|rich layer/,
  /makeup base|day fluid|under makeup/,
  /body|arms|legs/,
];
export function discover(
  t: string,
  prior: Preferences = {},
  product?: number,
  shop = seed,
) {
  function step(
    a: string,
    prefs: Preferences,
    choices: string[],
    variant?: number,
  ) {
    return {
      a,
      url: variant !== undefined ? "/product/" + prefs.pick : "",
      advice: { prefs, choices, variant },
    };
  }
  if (/^(start over|find my match|help me choose)$/.test(t))
    return step(
      "What would you like your skincare to do for you?",
      {},
      guide.goals,
    );
  const current = shop.products[prior.pick ?? product ?? -1];
  const why =
    /benefit|why (this|it|do i need)|what does (this|it) do|do i need this|is this for me|what.s special/.test(
      t,
    );
  const next = /another (option|one)|alternative|something else/.test(t);
  const skin = shop.skins.findIndex((s) =>
    new RegExp("\\b" + s.toLowerCase() + "\\b").test(t),
  );
  const category = intents.findIndex((re) => re.test(t));
  const limit = t.match(
    /(under|below|up to|budget(?: of)?|within|max)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/,
  );
  const budget = limit
    ? Math.max(
        0,
        Number(limit[2].replaceAll(",", "")) -
          Number(/under|below/.test(limit[1])),
      )
    : prior.budget;
  if (budget !== undefined && (!Number.isInteger(budget) || budget > 99999))
    return step("What’s your budget in rupees?", {}, [
      "Under ₹1,000",
      "Start over",
    ]);
  const skip = /^no preference|^skip/.test(t);
  if (/plump|fuller lips|lip volume/.test(t))
    return step(
      "Kai doesn’t list a lip-plumping effect. If you want a softer feel instead, I can match you with a balm.",
      { budget },
      ["Softer lips", "Start over"],
    );
  const wantsRoutine = /routine|full (pack|set|kit)|regimen/.test(t);
  if (
    wantsRoutine ||
    (prior.routine &&
      (skin >= 0 || /use these|which order|when to use|how to use/.test(t)))
  ) {
    const type = skin >= 0 ? skin : prior.skin;
    const prefs = { routine: true, skin: type, budget };
    if (type === undefined)
      return step(
        "Which skin type should I build your routine around?",
        prefs,
        shop.skins,
      );
    const items = journal.routines[type].ids.map((id) => shop.products[id]);
    const total = items.reduce(
      (sum, p) => sum + (p.variants.find((v) => v.stock)?.price ?? Infinity),
      0,
    );
    if (!Number.isFinite(total) || total > (budget ?? Infinity))
      return step(
        "I can’t fit the full routine into those preferences. Which single step would you like to focus on?",
        { skin: type, budget },
        guide.goals,
      );
    const how = /use these|which order|when to use|how to use/.test(t);
    const copy = items
      .map(
        (p, i) =>
          p.name +
          " — " +
          (how
            ? p.use
            : [
                "rinse off first",
                "add a light layer of hydration",
                "finish with cream for comfort",
              ][i]),
      )
      .join(how ? " " : ". ");
    return {
      ...step(
        "For " +
          shop.skins[type].toLowerCase() +
          " skin, try these in order. " +
          copy +
          " · ₹" +
          total +
          " total for the smallest in-stock size of each product.",
        prefs,
        ["How do I use these?", "Start over"],
      ),
      url: "/guides",
    };
  }
  if (
    current &&
    skin >= 0 &&
    /is this|does this|will this|would this/.test(t) &&
    current.skin !== shop.skins[skin]
  ) {
    return step(
      current.name +
        " is listed for " +
        current.skin.toLowerCase() +
        " skin. Would you like an option for " +
        shop.skins[skin].toLowerCase() +
        " skin?",
      { goal: shop.categories.indexOf(current.category), skin, budget },
      ["Another option", "Start over"],
    );
  }
  const shopping =
    /recommend|suggest|looking for|show me|best for|what suits|which product|what should i (buy|try|use)|help me (pick|choose)|what do i need|find me|i want|i need|new to skincare|where do i start|^(hi|hey|hello)[!. ]*$/.test(
      t,
    );
  if (!why && !next && !skip && !shopping && !limit && skin < 0 && category < 0)
    return;
  if (
    !shopping &&
    !why &&
    !next &&
    !limit &&
    !skip &&
    /\?|ingredient|price|stock|how to|caution|routine|use |contains?|size|apply|what is|compare/.test(
      t,
    )
  )
    return;
  const skinId = skin >= 0 ? skin : skip ? undefined : prior.skin;
  let goal =
    why && current
      ? shop.categories.indexOf(current.category)
      : category >= 0
        ? category
        : prior.goal;
  const prefs: Preferences = { skin: skinId, budget, goal };
  if (goal === undefined)
    return step(
      skinId === undefined
        ? "What would you like your skincare to do for you?"
        : "I’ll look for options for " +
            shop.skins[skinId].toLowerCase() +
            " skin. What matters most to you?",
      prefs,
      guide.goals,
    );
  if (skinId === undefined && !skip && !why && !next && !limit)
    return step("Which skin type should I match for you?", prefs, [
      ...shop.skins,
      "No preference",
    ]);
  const matches = shop.products.filter(
    (p) =>
      p.category === shop.categories[goal] &&
      (skinId === undefined || p.skin === shop.skins[skinId]),
  );
  const variant = (p: (typeof shop.products)[number]) =>
    p.variants.findIndex((v) => v.stock && v.price <= (budget ?? Infinity));
  const candidates = matches.filter((p) => variant(p) >= 0);
  const pick =
    why && current
      ? current
      : candidates.find((p) => !next || p.id !== prior.pick);
  if (!pick || variant(pick) < 0)
    return step(
      "I couldn’t find " +
        (next ? "another" : "an") +
        " in-stock match with those preferences. Want to try a different goal or budget?",
      prefs,
      ["Start over"],
    );
  const j = variant(pick),
    v = pick.variants[j];
  const choices = [
    "How do I use this?",
    ...(candidates.some((p) => p.id !== pick.id) ? ["Another option"] : []),
    "Start over",
  ];
  const detail = pick.description.split(". ")[0].split(" with ")[1];
  const copy =
    guide.benefits[goal] +
    " For " +
    pick.skin.toLowerCase() +
    " skin, I’d pick " +
    pick.name +
    (detail ? " with " + detail + ". " : ". " + pick.description + " ") +
    v.size +
    " · ₹" +
    v.price +
    ".";
  return step(copy, { ...prefs, pick: pick.id }, choices, j);
}
