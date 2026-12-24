import { refreshCopy } from "../../lib/product-copy";
import { catalogue } from "../../lib/catalogue";
import data from "../../content/journal.json";
const { guides, glossary, routines } = data;
import Link from "next/link";
import Image from "next/image";
export default async function Page() {
  const { products, categories } = await catalogue();
  return (
    <div className="wrap read">
      <h1>The journal</h1>
      <Image
        width={780}
        height={390}
        src="/scene4.webp"
        alt="Kai on a sunlit bathroom shelf"
        className="w-full h-72 object-cover rounded-xl"
      />
      <h2 className="block">Routines</h2>
      {routines.map((r) => (
        <details key={r.skin}>
          <summary>{r.skin} skin</summary>
          {r.ids.map((id) => (
            <div key={id}>
              <Link href={"/product/" + id}>{products[id].name}</Link> ·{" "}
              {products[id].use}
            </div>
          ))}
        </details>
      ))}
      <h2 className="block">Guides</h2>
      {guides.map((g, i) => (
        <div key={i}>
          <Link href={"/guides/" + i}>{refreshCopy(g.title, products)}</Link>
        </div>
      ))}
      <h2 className="block">Ingredient glossary</h2>
      {glossary.map((g) => (
        <p key={g.name}>
          <strong>{g.name}</strong> — {g.role}.
        </p>
      ))}
    </div>
  );
}
