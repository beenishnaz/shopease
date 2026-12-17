
"use client";

import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import Link from "next/link";

export default function CheckoutPage() {
  const { cartItems, totalPrice } = useContext(CartContext);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">

      <h1 className="text-3xl font-bold text-[#172B3F] mb-8">
        Checkout
      </h1>

      {cartItems.length === 0 ? (

        <div className="text-center py-16">
          <p className="text-gray-500 mb-5">
            Your cart is empty!
          </p>

          <Link
            href="/products"
            className="bg-[#172B3F] text-white px-6 py-3 rounded-lg"
          >
            Continue Shopping
          </Link>
        </div>

      ) : (

        <div className="border rounded-xl p-6">

          <h2 className="text-xl font-bold mb-5">
            Order Summary
          </h2>

          {cartItems.map((product) => (
            <div
              key={product.id}
              className="flex justify-between border-b py-4"
            >
              <div>
                <p className="font-semibold">
                  {product.name}
                </p>

                <p className="text-gray-500">
                  Quantity: {product.quantity}
                </p>
              </div>

              <p className="font-bold">
                ${product.price * product.quantity}
              </p>
            </div>
          ))}

          <div className="flex justify-between mt-6 text-xl font-bold">
            <span>Total:</span>
            <span>${totalPrice}</span>
          </div>

        </div>

      )}

    </div>
  );
}
