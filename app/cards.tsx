import Link from "next/link";
import Image from "next/image";
import { Save } from "./ui";
export type Card = {
  id: number;
  name: string;
  variants: { price: number; size: string; stock: boolean }[];
};
export function startingPrice(p: Card) {
  return Math.min(
    ...p.variants.filter((v) => v.stock).map((v) => v.price),
    Infinity,
  );
}
export function Cards({ items }: { items: Card[] }) {
  return (
    <div className="cards">
      {items.map((p) => (
        <article key={p.id}>
          <Link prefetch={false} href={"/product/" + p.id}>
            <Image
              src={"/" + p.id + ".webp"}
              width={444}
              height={444}
              sizes="(max-width:700px) 46vw,23vw"
              alt={p.name}
            />
            <h3>{p.name}</h3>
            {Number.isFinite(startingPrice(p))
              ? "From ₹" + startingPrice(p)
              : "Sold out"}
          </Link>
          <Save id={p.id} />
        </article>
      ))}
    </div>
  );
}
