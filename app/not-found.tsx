import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap">
      <h1>Page not found</h1>
      <Link href="/">Back home →</Link>
    </div>
  );
}
