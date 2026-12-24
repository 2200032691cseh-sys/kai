import { catalogue } from "../../../lib/catalogue";
import { Buy } from "../../ui";
import { Cards } from "../../cards";
import Image from "next/image";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { products, categories } = await catalogue();
  const { id } = await params;
  const p = products.find((item) => String(item.id) === id);
  if (!p) notFound();
  return (
    <div className="wrap">
      <div className="pair">
        <div>
          <Image
            src={"/" + p.id + ".webp"}
            width={600}
            height={600}
            alt={p.name}
            priority
          />
        </div>
        <div>
          <small>
            {p.category} / {p.need}
          </small>
          <h1>{p.name}</h1>
          <p>
            {p.description} For {p.skin.toLowerCase()} skin.
          </p>
          <Buy {...p} />
          <p>{p.use}</p>
          <details>
            <summary>Ingredients</summary>
            {p.ingredients}
            <Image
              src={"/texture" + categories.indexOf(p.category) + ".webp"}
              width={160}
              height={160}
              alt={p.category + " texture"}
            />
          </details>
          <details>
            <summary>Cautions</summary>
            {p.caution}
          </details>
        </div>
      </div>
      <section className="block">
        <h2>Pairs well with</h2>
        <Cards items={p.related.map((i) => products[i])} />
      </section>
    </div>
  );
}
