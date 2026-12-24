import { catalogue } from "../lib/catalogue";
import "./style.css";
import "@fontsource/newsreader/latin-400.css";
import "@fontsource/newsreader/latin-400-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import { Header, Launcher } from "./ui";
import Link from "next/link";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "kai — Everyday skincare",
  description: "Explore the Kai skincare collection.",
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <footer className="row">
          <Link className="logo" href="/">
            kai
          </Link>
          <Link href="/shop">Shop</Link>
          <Link href="/guides">Journal</Link>
          <Link href="/help">Help</Link>
          <Link href="/help/privacy">Privacy</Link>
          <Link href="/help/terms">Terms</Link>
        </footer>
        <Launcher names={(await catalogue()).products.map((p) => p.name)} />
      </body>
    </html>
  );
}
