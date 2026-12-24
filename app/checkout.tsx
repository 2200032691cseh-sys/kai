"use client";
import { useState } from "react";
import { Smartphone, ArrowRight, Package } from "lucide-react";
import { Modal } from "./ui";

type Summary = { subtotal: number; fee: number; count: number };
const money = (n: number) => "₹" + n.toLocaleString("en-IN");

export function Checkout({ subtotal, fee, count }: Summary) {
  const [stage, setStage] = useState<"bag" | "review" | "payment">("bag");
  const close = () => setStage("bag");
  if (!count) return null;
  if (stage === "bag")
    return (
      <button className="btn" onClick={() => setStage("review")}>
        Checkout <ArrowRight size={18} />
      </button>
    );
  const total = money(subtotal + fee);
  return (
    <Modal title="Checkout" close={close}>
      <div className="payment">
        <small>
          {stage === "review" ? "01 / 02 · Order summary" : "02 / 02 · Payment"}
        </small>
        <h3 role="status">
          {stage === "review" ? "Review your order" : "UPI payment"}
        </h3>
        {stage === "review" ? (
          <>
            <div className="payment-box">
              <Package aria-hidden="true" />
              <span>
                Standard delivery
                <br />
                Mumbai, Maharashtra
              </span>
            </div>
            <p>Guest checkout · guest1@example.com</p>
          </>
        ) : (
          <div className="payment-box">
            <Smartphone aria-hidden="true" />
            <span>
              Kai · UPI
              <br />
              <strong>{total}</strong>
            </span>
          </div>
        )}
        <dl>
          <div>
            <dt>Subtotal ({count})</dt>
            <dd>{money(subtotal)}</dd>
          </div>
          <div>
            <dt>Standard shipping</dt>
            <dd>{fee ? money(fee) : "Free"}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{total}</dd>
          </div>
        </dl>
        {stage === "review" ? (
          <button className="btn" onClick={() => setStage("payment")}>
            Continue to payment <ArrowRight size={18} />
          </button>
        ) : (
          <>
            <p>
              We’re not accepting payments. You haven’t been charged and no
              order has been placed. Your items are saved in your bag.
            </p>
            <button className="btn" onClick={close}>
              Return to bag
            </button>
            <button onClick={() => setStage("review")}>Review order</button>
          </>
        )}
      </div>
    </Modal>
  );
}
