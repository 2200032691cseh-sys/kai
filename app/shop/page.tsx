import { catalogue } from "../../lib/catalogue";
import Store from "../store";
import shop from "../../content/shop.json";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  function read(key: string, allowed?: string[]) {
    const raw = params[key];
    if (typeof raw !== "string") return "";
    const value = raw.trim().slice(0, 100);
    return allowed
      ? (allowed.find((x) => x.toLowerCase() === value.toLowerCase()) ?? "")
      : value;
  }
  const filters = {
    q: read("q"),
    category: read("category", shop.categories),
    skin: read("skin", shop.skins),
    need: read("need", shop.needs),
    sort: read("sort", ["Price ↑", "Price ↓"]),
    group: read(
      "group",
      [...shop.bundles, ...shop.collections].map((g) => g.name),
    ),
    page: /^[1-4]$/.test(read("page")) ? Number(read("page")) - 1 : 0,
  };
  return (
    <Store
      data={await catalogue()}
      key={JSON.stringify(filters)}
      initial={filters}
    />
  );
}
