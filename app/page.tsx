import { catalogue } from "../lib/catalogue";
import { Hero } from "./ui";
import { Cards } from "./cards";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
export default async function Home() {
  const { products, categories } = await catalogue();
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/mobile0.webp"
        media="(max-width:700px)"
      />
      <link
        rel="preload"
        as="image"
        href="/scene0.webp"
        media="(min-width:701px)"
      />
      <Hero />
      <div className="wrap">
        <div className="row spread">
          <h2>Shop by category</h2>
          <Link href="/shop">
            View all <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="cats">
          {[1, 2, 3, 4, 0, 5].map((i, j) => (
            <Link
              prefetch={false}
              key={i}
              href={"/shop?category=" + categories[i]}
            >
              <Image
                src={"/" + [8, 18, 26, 33, 1, 43][j] + ".webp"}
                width={444}
                height={444}
                alt={categories[i] + " collection"}
              />
              {categories[i]}
            </Link>
          ))}
        </div>
        {["Bestsellers", "New arrivals"].map((t, i) => (
          <section className="block" key={t} id={t.toLowerCase()}>
            <h2>{t}</h2>
            <Cards
              items={(i ? [41, 6, 13, 30] : [17, 9, 25, 34]).map(
                (x) => products[x],
              )}
            />
          </section>
        ))}
        <section className="pair block">
          <Image
            src="/scene3.webp"
            width={800}
            height={534}
            alt="Cream smoothed over an arm"
          />
          <div>
            <small>Our philosophy</small>
            <h2>A quieter shelf.</h2>
            <p>
              Kai began with a small bathroom shelf and a question. Which
              bottles do we reach for every day? We build our collection around
              those familiar moments, from the first splash of water to the last
              layer of cream.
            </p>
            <Link href="/guides">Read the journal →</Link>
          </div>
        </section>
      </div>
    </>
  );
}
