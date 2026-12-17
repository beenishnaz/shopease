

import React from "react";
import Image from "next/image";
import Link from "next/link";

function ProductCard({ product, onAddToCart }) {
  console.log("Product Card Rendered:", product.name);

  return (
    <div className="border rounded-xl p-4">
      <Image
        src={product.image}
        alt={product.name}
        width={300}
        height={250}
        className="w-full h-48 object-cover rounded-lg"
      />

      <h2 className="font-bold mt-4">
        {product.name}
      </h2>

      <p className="text-gray-500">
        ${product.price}
      </p>

      <Link
        href={`/products/${product.id}`}
        className="block text-center bg-[#172B3F] text-white py-2 rounded-lg mt-4"
      >
        View Product
      </Link>

      <button
        onClick={() => onAddToCart(product)}
        className="w-full bg-[#D4AF70] text-[#172B3F] py-2 rounded-lg mt-2"
      >
        Add to Cart
      </button>
    </div>
  );
}

export default React.memo(ProductCard);