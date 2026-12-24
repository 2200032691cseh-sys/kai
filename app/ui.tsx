"use client";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useState, useRef } from "react";
import {
  Menu,
  Search,
  Heart,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  MessageCircle,
  X,
} from "lucide-react";
const Chat = dynamic(() => import("./chat"), { ssr: false });
export function Launcher({ names }: { names: string[] }) {
  const [open, set] = useState(false);
  return (
    <>
      <button
        aria-label="Chat with Kai"
        className="chat"
        onClick={() => set(true)}
      >
        <MessageCircle size={25} />
        <span>Ask Kai</span>
      </button>
      {open && <Chat names={names} close={() => set(false)} />}
    </>
  );
}
function read(key: string): string[] {
  try {
    let a = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(a) ? a.filter((i) => typeof i === "string") : [];
  } catch {
    return [];
  }
}
export function write(key: string, a: string[]) {
  localStorage.setItem(key, JSON.stringify(a));
  window.dispatchEvent(new Event("bag"));
}
export function useList(key: string) {
  let [v, set] = useState<string[]>([]);
  useEffect(() => {
    const update = () => set(read(key));
    update();
    window.addEventListener("bag", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("bag", update);
      window.removeEventListener("storage", update);
    };
  }, [key]);
  return v;
}
export function Header() {
  let bag = useList("bag"),
    saved = useList("saved"),
    [open, set] = useState(false);
  return (
    <>
      <div className="strip">
        Complimentary shipping on orders ₹999 and above
      </div>
      <header
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) set(false);
        }}
      >
        <button
          className="hamb"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "show" : ""}>
          <a href="/shop">Shop all</a>
          <Link href="/#bestsellers">Bestsellers</Link>
          <Link href="/guides">Journal</Link>
          <Link href="/help">Help</Link>
        </nav>
        <Link href="/" className="logo">
          kai
        </Link>
        <div className="tools">
          <a aria-label="Search" href="/shop?search=1">
            <Search />
          </a>
          <Link aria-label="Wishlist" href="/wishlist">
            <Heart fill={saved.length ? "currentColor" : "none"} />
          </Link>
          <Link aria-label={"Bag " + bag.length} href="/bag">
            <ShoppingBag />
            {bag.length || ""}
          </Link>
        </div>
      </header>
    </>
  );
}
export function Hero() {
  let group = useRef<HTMLElement>(null);
  function move(step: number) {
    const slides = Array.from(
      group.current!.querySelectorAll<HTMLInputElement>("input[type=radio]"),
    );
    slides[(slides.findIndex((s) => s.checked) + step + 3) % 3].click();
  }
  return (
    <section className="hero" ref={group} aria-label="Featured collections">
      <div className="dots" role="radiogroup" aria-label="Choose a slide">
        {[0, 1, 2].map((n) => (
          <label key={n}>
            <input
              type="radio"
              name="feature"
              aria-label={"Slide " + (n + 1)}
              defaultChecked={!n}
              value={n}
            />
            <i />
          </label>
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className={"panel slide" + i}>
          <picture>
            <source
              media="(max-width:700px)"
              srcSet={"/mobile" + i + ".webp"}
            />
            <Image
              src={"/scene" + i + ".webp"}
              alt={
                [
                  "Kai cleanser, amber serum and cream in morning sunlight",
                  "Rose lip balms on linen",
                  "Golden body oil on stone",
                ][i]
              }
              fill
              sizes="100vw"
              fetchPriority={i === 0 ? "high" : "low"}
              loading="eager"
            />
          </picture>
          <div className="copy">
            <small>{["Daily skincare", "Lip care", "Body care"][i]}</small>
            <h1>
              {["Soft skin,", "A touch", "Care beyond"][i]}
              <br />
              <em>{["simply.", "of colour.", "the face."][i]}</em>
            </h1>
            <p>
              {
                [
                  "Thoughtful essentials for your everyday ritual.",
                  "Discover balms in soft, sheer shades.",
                  "Make room for a slower ritual.",
                ][i]
              }
            </p>
            <Link
              prefetch={i === 0 ? null : false}
              className="btn"
              href={["/shop", "/shop?category=Lip", "/shop?category=Body"][i]}
            >
              Shop {["all", "lip care", "body care"][i]}{" "}
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      ))}
      <div className="arrows">
        <button aria-label="Previous slide" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <button aria-label="Next slide" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
export function Save({ id }: { id: number }) {
  let v = useList("saved"),
    k = String(id),
    yes = v.includes(k);
  return (
    <button
      className="save"
      aria-label="Save to wishlist"
      aria-pressed={yes}
      onClick={() => write("saved", yes ? v.filter((x) => x !== k) : [...v, k])}
    >
      <Heart size={20} fill={yes ? "currentColor" : "none"} />
    </button>
  );
}
export function Buy({
  id,
  variants,
}: {
  id: number;
  variants: { price: number; size: string; stock: boolean }[];
}) {
  let [n, set] = useState(() =>
      Math.max(
        0,
        variants.findIndex((v) => v.stock),
      ),
    ),
    [added, add] = useState(false),
    v = variants[n];
  return (
    <>
      <div className="row">
        {variants.map((x, i) => (
          <button
            key={i}
            className="option"
            aria-pressed={n === i}
            onClick={() => {
              set(i);
              add(false);
            }}
          >
            {x.size}
          </button>
        ))}
      </div>
      <p>
        ₹{v.price} INR · {v.stock ? "In stock" : "Sold out"}
      </p>
      <div className="row">
        <button
          disabled={!v.stock}
          className="btn"
          onClick={() => {
            write("bag", [...read("bag"), id + "-" + n]);
            add(true);
          }}
        >
          Add to bag <ShoppingBag size={18} />
        </button>
        <Save id={id} />
        {added && (
          <Link role="status" href="/bag">
            View bag →
          </Link>
        )}
      </div>
    </>
  );
}
export function Modal({
  children,
  close,
  title,
}: {
  children: React.ReactNode;
  close: () => void;
  title: string;
}) {
  let ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="row spread">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
