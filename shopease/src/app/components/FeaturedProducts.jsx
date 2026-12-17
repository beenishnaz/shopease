
import Image from "next/image";
import products from "../data/products";
import { FaStar } from "react-icons/fa";
import Link from "next/link";

export default function FeaturedProducts() {

    return (
        <section className="max-w-7xl mx-auto px-6 py-20">

            <div className="text-center mb-12">

                <p className="text-[#B18B4D] font-semibold">
                    OUR COLLECTION
                </p>

                <h2 className="text-3xl md:text-4xl font-bold text-[#172B3F] mt-3">
                    Featured Products
                </h2>

                <p className="text-gray-500 mt-3">
                    Explore our latest products and collections.
                </p>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                {products.map((product) => (

                    <div
                        key={product.id}
                        className="bg-white rounded-xl shadow-sm hover:shadow-lg transition p-4 border border-gray-100"
                    >

                        <div className="bg-[#F5F1E9] rounded-lg p-3">

                            <Image
                                src={product.image}
                                alt={product.name}
                                width={300}
                                height={250}
                                className="w-full h-48 object-cover rounded-lg"
                            />

                        </div>

                        <p className="text-sm text-[#B18B4D] mt-4">
                            {product.category}
                        </p>

                        <h3 className="text-lg font-bold text-[#172B3F] mt-2">
                            {product.name}
                        </h3>

                        <div className="flex justify-between items-center mt-4">

                            <p className="text-xl font-bold text-[#172B3F]">
                                ${product.price}
                            </p>

                            <p className="flex items-center gap-1 text-sm text-gray-600">
                                <FaStar className="text-yellow-500" />
                                {product.rating}
                            </p>

                        </div>
                        <Link
    href={`/products/${product.id}`}
    className="block text-center w-full mt-5 bg-[#172B3F] text-white py-3 rounded-lg hover:bg-[#D4AF70] hover:text-[#172B3F] transition"
>
    View Product
</Link>

                        {/* <button className="w-full mt-5 bg-[#172B3F] text-white py-3 rounded-lg hover:bg-[#D4AF70] hover:text-[#172B3F] transition">
                            View Product
                        </button> */}

                    </div>

                ))}

            </div>

        </section>
    );
}
