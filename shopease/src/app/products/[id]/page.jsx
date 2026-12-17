
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import products from "../../data/products";
import { FaStar, FaArrowLeft } from "react-icons/fa";
import ProductDetailsActions from "../../components/ProductDetailsActions";

export default async function ProductDetails({ params }) {

    const { id } = await params;

    const product = products.find(
        (item) => item.id === Number(id)
    );

    if (!product) {
        notFound();
    }

    return (
        <main className="max-w-7xl mx-auto px-6 py-16">

            <Link
                href="/"
                className="flex items-center gap-2 text-[#172B3F] hover:text-[#B18B4D] mb-10"
            >
                <FaArrowLeft />
                Back to Home
            </Link>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

                <div className="bg-white rounded-2xl p-8 shadow-sm">
                    <Image
                        src={product.image}
                        alt={product.name}
                        width={500}
                        height={500}
                        className="w-full h-[400px] object-contain"
                    />
                </div>

                <div>

                    <p className="text-[#B18B4D] font-semibold">
                        {product.category}
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold text-[#172B3F] mt-4">
                        {product.name}
                    </h1>

                    <p className="text-3xl font-bold text-[#B18B4D] mt-6">
                        ${product.price}
                    </p>

                    <div className="flex items-center gap-2 mt-4 text-gray-600">
                        <FaStar className="text-yellow-500" />
                        {product.rating} / 5
                    </div>

                    <p className="text-gray-600 leading-7 mt-6">
                        Explore our premium {product.category} collection.
                        Quality and style come together at ShopEase.
                    </p>

                    <ProductDetailsActions product={product} />

                </div>

            </div>

        </main>
    );
}
