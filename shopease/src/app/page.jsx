import Featuredproducts from "./components/FeaturedProducts";
import Link from "next/link";
import categories from "./data/categories";

export default function Home() {
    return (
        <main>

            {/* Hero Section */}
            <section className="bg-[#F5F1E9]">
                <div className="max-w-7xl mx-auto px-6 py-20 flex flex-col md:flex-row items-center justify-between gap-12">

                    <div className="flex-1">

                        <p className="text-[#B18B4D] font-semibold mb-4">
                            WELCOME TO SHOPEASE
                        </p>

                        <h1 className="text-4xl md:text-6xl font-bold text-[#172B3F] leading-tight">
                            Discover Your
                            <span className="text-[#B18B4D]">
                                {" "}Perfect Style
                            </span>
                        </h1>

                        <p className="text-gray-600 mt-6 text-lg leading-8">
                            Explore our latest collection of amazing products.
                            Quality, style and affordability all in one place.
                        </p>

                        <Link
                            href="/products"
                            className="inline-block mt-8 bg-[#172B3F] text-white px-8 py-4 rounded-lg hover:bg-[#D4AF70] hover:text-[#172B3F] transition"
                        >
                            Shop Now
                        </Link>

                    </div>

                    {/* Hero Image */}
                    <div className="flex-1">
                        <img
                            src="/images/products.png"
                            alt="Shopping store"
                            className="w-full h-[350px] md:h-[450px] object-cover rounded-2xl shadow-lg"
                        />
                    </div>

                </div>
            </section>

             <Featuredproducts/>


            {/* Categories Section */}
            <section className="max-w-7xl mx-auto px-6 py-20">

                <div className="text-center mb-12">

                    <p className="text-[#B18B4D] font-semibold">
                        EXPLORE COLLECTIONS
                    </p>

                    <h2 className="text-3xl md:text-4xl font-bold text-[#172B3F] mt-3">
                        Shop By Category
                    </h2>

                    <p className="text-gray-500 mt-3">
                        Find everything you need in one place.
                    </p>

                </div>


                {/* Category Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                    {categories.map((category) => (

                        <div
                            key={category.id}
                            className="bg-white p-5 rounded-xl shadow-sm hover:shadow-lg transition border border-gray-100"
                        >

                            {/* Category Image */}
                            <div className="mb-5">
                                <img
                                    src={category.image}
                                    alt={category.name}
                                    className="w-full h-48 object-cover rounded-lg"
                                />
                            </div>

                            <h3 className="text-xl font-bold text-[#172B3F]">
                                {category.name}
                            </h3>

                            <p className="text-gray-500 text-sm mt-3">
                                {category.description}
                            </p>

                        </div>

                    ))}

                </div>

            </section>

        </main>
    );
}
