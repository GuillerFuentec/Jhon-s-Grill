"use client";

import { useState } from "react";
import Link from "next/link";
import { PhoneIcon, ShoppingCartIcon } from "@heroicons/react/24/outline";
import {
  Dialog,
  DialogBody,
  DialogTitle,
} from "@/components/interactive_components/dialog";
import { Divider2 } from "../common/Divider2"; 

export function HeroOrderButton() {
  const [orderOpen, setOrderOpen] = useState(false);
  const closeOrder = () => setOrderOpen(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOrderOpen(true)}
        className="hero-order-button flex cursor-pointer items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-lg font-bold text-white transition hover:bg-amber-600"
      >
        <span className="relative size-5 shrink-0" aria-hidden="true">
          <PhoneIcon className="hero-phone-icon absolute inset-0 size-5" />
          <ShoppingCartIcon className="hero-cart-icon absolute inset-0 size-5 opacity-0" />
        </span>
        Order now
      </button>

      <Dialog open={orderOpen} onClose={closeOrder}>
        <DialogTitle>How would you like to order?</DialogTitle>

        <DialogBody>
          <div className="grid gap-3">
            <a
              href="tel:+19727331439"
              className="rounded-full border border-amber-600 px-4 py-3 text-center font-semibold hover:bg-amber-50"
            >
              Call to order
            </a>
            <Divider2 message="or"/>
            <Link
              href="/menu"
              className="rounded-full bg-amber-500 px-4 py-3 text-center font-semibold hover:bg-amber-600"
            >
              Order for pickup
            </Link>
          </div>

          <button
            type="button"
            onClick={closeOrder}
            className="mt-4 cursor-pointer rounded-full px-4 py-2 text-sm font-medium hover:bg-gray-100"
          >
            Close
          </button>
        </DialogBody>
      </Dialog>
    </>
  );
}