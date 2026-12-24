import shop from "../content/shop.json";
export function refreshCopy(text: string, products: typeof shop.products) {
  const replacements = new Map<string, string>();
  for (const p of shop.products)
    for (const key of ["name", "description"] as const) {
      const value = products[p.id][key];
      if (value !== p[key]) replacements.set(p[key], value);
    }
  if (!replacements.size) return text;
  const pattern = [...replacements.keys()]
    .sort((a, b) => b.length - a.length)
    .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  return text.replace(new RegExp(pattern, "g"), (s) => replacements.get(s)!);
}
