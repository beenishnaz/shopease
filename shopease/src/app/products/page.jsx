import { Suspense } from "react";
import ProductSearch from "../components/ProductSearch";

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="text-center py-10">Loading products...</p>}>
      <ProductSearch />
    </Suspense>
  );
}