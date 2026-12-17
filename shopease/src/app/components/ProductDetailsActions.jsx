
"use client";

import { useContext } from "react";
import { useRouter } from "next/navigation";
import { CartContext } from "../context/CartContext";

export default function ProductDetailsActions({ product }) {
    const { addToCart } = useContext(CartContext);
    const router = useRouter();

    const handleAddToCart = () => {
        addToCart(product);
        router.push("/cart");
    };

    return (
        <button
            onClick={handleAddToCart}
            className="mt-8 bg-[#172B3F] text-white px-10 py-4 rounded-lg hover:bg-[#D4AF70] hover:text-[#172B3F] transition"
        >
            Add to Cart
        </button>
    );
}
