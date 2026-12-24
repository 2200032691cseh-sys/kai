import { catalogue } from "../../lib/catalogue";
import { refreshCopy } from "../../lib/product-copy";
import data from "../../content/help.json";
const { policies, faq } = data;
import Link from "next/link";
import Track from "./track";
export default async function Page() {
  const { products } = await catalogue();
  return (
    <div className="wrap read">
      <h1>How can we help?</h1>
      <div className="row">
        {Object.keys(policies).map((k) => (
          <Link key={k} href={"/help/" + k.toLowerCase()}>
            {k}
          </Link>
        ))}
      </div>
      <Track />
      <h2 className="block">Common questions</h2>
      {faq.map((f) => (
        <details key={f.q}>
          <summary>{refreshCopy(f.q, products)}</summary>
          <p>{refreshCopy(f.a, products)}</p>
          <Link href={f.url}>Read more</Link>
        </details>
      ))}
    </div>
  );
}
