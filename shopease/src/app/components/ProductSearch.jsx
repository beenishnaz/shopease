
"use client";

import { useContext } from "react";
import { CartContext } from "../context/CartContext";

import { useSearchParams, useRouter } from "next/navigation";
import { useState,useMemo, useCallback } from "react";
import products from "../data/products";
import ProductCard from "./ProductCard";

export default function ProductSearch() {
  
    const{cartCount, addToCart} = useContext(CartContext);
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(
    searchParams.get("q") || ""
  );

  const query = searchParams.get("q") || "";

  const filteredProducts = useMemo(() => {
    console.log("Filtering products...");

    return products.filter((product) =>
      product.name.toLowerCase().includes(query.toLowerCase())
    );
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (search.trim()) {
      router.push(`/products?q=${encodeURIComponent(search.trim())}`);
    } else {
      router.push("/products");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">

      <h1 className="text-3xl font-bold text-[#172B3F] mb-6">
        All Products
      </h1>

      <p className="text-[#B18B4D] font-semibold mb-5">
        Cart Items: {cartCount}
      </p>

      <form onSubmit={handleSubmit} className="flex gap-3 mb-10">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-3 w-full outline-none focus:border-[#D4AF70]"
        />

        <button
          type="submit"
          className="bg-[#172B3F] text-white px-6 rounded-lg"
        >
          Search
        </button>
      </form>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addToCart}
            />
          ))}

        </div>
      ) : (
        <p className="text-gray-500">
          No products found.
        </p>
      )}

    </div>
  );
}
