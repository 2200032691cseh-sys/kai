import shop from "../content/shop.json";
export function refreshCopy(text: string, products: typeof shop.products) {
  for (const old of shop.products) {
    const current = products[old.id];
    if (old.name !== current.name)
      text = text.replaceAll(old.name, () => current.name);
    if (old.description !== current.description)
      text = text.replaceAll(old.description, () => current.description);
  }
  return text;
}
