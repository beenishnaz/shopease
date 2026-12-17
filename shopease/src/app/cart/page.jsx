
"use client";

import { useContext } from "react";
import Image from "next/image";
import Link from "next/link";
import { CartContext } from "../context/CartContext";

export default function CartPage() {
  const {
    cartItems,
    removeFromCart,
    totalPrice,
    increaseQuantity,
    decreaseQuantity
  } = useContext(CartContext);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">

      <h1 className="text-3xl font-bold text-[#172B3F] mb-8">
        Shopping Cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg mb-5">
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
        <>
          <div className="grid gap-6">

            {cartItems.map((product, index) => (
              <div
                key={product.id}
                className="flex flex-col md:flex-row items-center gap-6 border p-4 rounded-xl"
              >

                <Image
                  src={product.image}
                  alt={product.name}
                  width={120}
                  height={120}
                  className="w-28 h-28 object-cover rounded-lg"
                />

                <div className="flex-1">

                  <h2 className="font-bold text-lg text-[#172B3F]">
                    {product.name}
                  </h2>

                  <p className="text-gray-600 mt-2">
                    Price: ${product.price}
                  </p>

                  {/* Quantity Buttons */}
                  <div className="flex items-center gap-3 mt-4">

                    <button
                      onClick={() => decreaseQuantity(product.id)}
                      className="bg-gray-200 px-3 py-1 rounded"
                    >
                      -
                    </button>

                    <span className="font-bold">
                      {product.quantity}
                    </span>

                    <button
                      onClick={() => increaseQuantity(product.id)}
                      className="bg-gray-200 px-3 py-1 rounded"
                    >
                      +
                    </button>

                  </div>

                  {/* Individual Subtotal */}
                  <p className="font-bold mt-3">
                    Subtotal: ${product.price * product.quantity}
                  </p>

                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromCart(index)}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg"
                >
                  Remove
                </button>

              </div>
            ))}

          </div>

          {/* Total Price */}
          <div className="border-t pt-6 mt-6 text-right">
            <h2 className="text-2xl font-bold text-[#172B3F]">
              Total: ${totalPrice}
            </h2>
            <Link
  href="/checkout"
  className="inline-block bg-[#172B3F] text-white px-8 py-3 rounded-lg mt-5 hover:bg-[#D4AF70] hover:text-[#172B3F] transition"
>
  Proceed to Checkout
</Link>
          </div>
        </>
      )}

    </div>
  );
}
