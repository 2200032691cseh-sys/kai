import data from "../../../content/help.json";
const { policies } = data;
import { notFound } from "next/navigation";
import Link from "next/link";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  let { slug } = await params,
    k = Object.keys(policies).find(
      (x) => x.toLowerCase() === slug,
    ) as keyof typeof policies;
  if (!k) notFound();
  return (
    <div className="wrap read">
      <Link href="/help">← Help</Link>
      <h1>{k}</h1>
      {policies[k].map((x) => (
        <p key={x}>{x}</p>
      ))}
    </div>
  );
}
