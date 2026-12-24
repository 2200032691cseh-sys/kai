import { refreshCopy } from "../../../lib/product-copy";
import { catalogue } from "../../../lib/catalogue";
import data from "../../../content/journal.json";
const { guides } = data;
import { Cards } from "../../cards";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { products, categories } = await catalogue();
  const { id } = await params;
  const g = guides.find((_, index) => String(index) === id);
  if (!g) notFound();
  return (
    <div className="wrap">
      <h1>{refreshCopy(g.title, products)}</h1>
      <p>{refreshCopy(g.body, products)}</p>
      <Cards items={g.ids.map((i) => products[i])} />
    </div>
  );
}
