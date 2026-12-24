"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, ThumbsUp, ThumbsDown } from "lucide-react";
import { Modal } from "./ui";
import Link from "next/link";
import Image from "next/image";
import type { Advice } from "../lib/discovery";

import guide from "../content/discovery.json";
type Message = {
  q: string;
  a: string;
  url?: string;
  id?: string;
  offer?: boolean;
  vote?: string;
  advice?: Advice;
  page?: string;
};
let history: Message[] = [],
  session = "";
export default function Chat({
  close,
  names,
}: {
  close: () => void;
  names: string[];
}) {
  let path = usePathname(),
    product = path.startsWith("/product/")
      ? Number(path.split("/")[2])
      : undefined;
  let [messages, set] = useState<Message[]>(history),
    [text, T] = useState(""),
    [busy, B] = useState(false),
    bottom = useRef<HTMLDivElement>(null),
    lock = useRef(false);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);
  function update(rows: Message[]) {
    history = rows;
    set(rows);
  }
  async function send(q: string) {
    if (!q.trim() || lock.current) return;
    lock.current = true;
    B(true);
    T("");
    let row: Message = { q, a: "", page: path };
    const last = messages.findLast((m) => m.advice);
    const prefs = last?.page === path ? last.advice?.prefs : undefined;
    let show = () => update([...messages, { ...row }]);
    show();
    try {
      session ||= crypto.randomUUID();
      let r = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ message: q, product, session, prefs }),
        signal: AbortSignal.timeout(18000),
      });
      if (!r.ok || !r.body) throw Error(String(r.status));
      let reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      while (true) {
        let c = await reader.read();
        if (c.done) break;
        row.a += c.value;
        show();
      }
      row.id = r.headers.get("x-chat") || undefined;
      row.advice =
        JSON.parse(decodeURIComponent(r.headers.get("x-advice") || "null")) ??
        undefined;
      row.url = r.headers.get("x-source") || "";
      row.offer = r.headers.get("x-offer") === "true";
    } catch (e) {
      row.a =
        e instanceof Error && e.message === "429"
          ? "Please wait a minute and try again."
          : "I can’t connect right now. Try again or visit Help.";
      row.url = "/help";
    } finally {
      show();
      B(false);
      lock.current = false;
    }
  }
  async function vote(m: Message, feedback: number) {
    let ok = await fetch("/api/feedback", {
      method: "POST",
      body: JSON.stringify({ id: m.id, feedback }),
      signal: AbortSignal.timeout(6000),
    })
      .then((r) => r.ok)
      .catch(() => false);
    update(
      history.map((x) =>
        x.id === m.id
          ? { ...x, vote: ok ? "Thank you." : "Feedback unavailable." }
          : x,
      ),
    );
  }
  return (
    <Modal title="Ask Kai" close={close}>
      <div className="text-sm">
        Please leave out personal and health details. In AI mode messages go to
        Google’s Gemini API and may improve Google products. Use sample emails
        only.
      </div>
      <div className="thread">
        <p>
          {product !== undefined
            ? "Curious about " +
              names[product] +
              "? I can explain what it adds to your routine or help you find another option."
            : "Let’s find one product that fits your routine. You can also tell me your budget. What would you like to focus on?"}
        </p>
        {!messages.length &&
          (product !== undefined
            ? [
                "Why this product?",
                "Find my match",
                "How do I use this?",
                "Ingredients",
                "Is this in stock?",
              ]
            : [...guide.goals, "Build a routine"]
          ).map((x) => (
            <button key={x} className="option" onClick={() => send(x)}>
              {x}
            </button>
          ))}
        {!messages.length && (
          <div className="help-links">
            <small>Order help</small>
            {["Shipping cost", "Returns", "Track my order"].map((x) => (
              <button key={x} onClick={() => send(x)}>
                {x}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i}>
            <p className="mine">{m.q}</p>
            <p>{m.a || "Typing…"}</p>
            {m.advice?.prefs.pick !== undefined && m.url && (
              <Link className="match-card" href={m.url} onClick={close}>
                <Image
                  src={"/" + m.advice.prefs.pick + ".webp"}
                  width={76}
                  height={76}
                  alt=""
                />
                <span>
                  {names[m.advice.prefs.pick]}
                  <br />
                  View product →
                </span>
              </Link>
            )}
            <div className="row">
              {m.url && m.advice?.prefs.pick === undefined && (
                <Link onClick={close} href={m.url}>
                  View source →
                </Link>
              )}
              {m.id &&
                (m.vote || (
                  <>
                    <button aria-label="Helpful" onClick={() => vote(m, 1)}>
                      <ThumbsUp size={18} />
                    </button>
                    <button
                      aria-label="Not helpful"
                      onClick={() => vote(m, -1)}
                    >
                      <ThumbsDown size={18} />
                    </button>
                  </>
                ))}
            </div>
            {i === messages.length - 1 &&
              m.advice?.choices.map((x) => (
                <button
                  key={x}
                  className="option"
                  disabled={busy}
                  onClick={() => send(x)}
                >
                  {x}
                </button>
              ))}
            {m.offer && (
              <button
                className="option"
                disabled={busy}
                onClick={() => send("Request a human")}
              >
                Request a human
              </button>
            )}
          </div>
        ))}
        <div role="status" className="sr-only">
          {busy ? "Typing" : messages.at(-1)?.a}
        </div>
        <div ref={bottom} />
      </div>
      <form
        className="row mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <input
          className="flex-1 min-w-0"
          maxLength={400}
          aria-label="Message"
          placeholder="Ask Kai…"
          value={text}
          onChange={(e) => T(e.target.value)}
        />
        <button
          className="option"
          disabled={busy || !text.trim()}
          aria-label="Send"
        >
          <ArrowUp />
        </button>
      </form>
    </Modal>
  );
}
