
import Image from "next/image";
import Link from "next/link";
import categories from "../data/categories";

export default function CategoriesPage() {
  return (
    <main className="bg-[#F8F6F1] min-h-screen">

      {/* Hero Section */}
      <section
        className="relative min-h-[420px] flex items-center justify-center bg-cover bg-center px-6"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1800')",
        }}
      >
        <div className="absolute inset-0 bg-white/50" />

        <div className="relative z-10 text-center bg-white/80 backdrop-blur-md rounded-2xl px-8 md:px-20 py-12 shadow-xl">

          <p className="text-[#B18B50] uppercase tracking-[4px] text-sm mb-5">
            Explore ShopEase
          </p>

          <h1 className="text-5xl md:text-6xl font-serif font-semibold">
            Our <span className="text-[#B18B50] italic">Collections</span>
          </h1>

          <p className="text-gray-600 mt-5 max-w-xl mx-auto leading-7">
            Explore our collections and discover products
            that match your everyday lifestyle.
          </p>

        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">

          <div>
            <p className="text-[#B18B50] uppercase tracking-[3px] text-sm mb-3">
              Find Your Favorites
            </p>

            <h2 className="text-3xl md:text-4xl font-serif text-[#172B3F]">
              Shop By Category
            </h2>
          </div>

          <p className="text-gray-500">
            Discover something special
          </p>

        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">

          {categories.map((category) => (

            <Link
              href={`/products?category=${encodeURIComponent(category.name)}`}
              key={category.id}
              className="group relative h-[380px] overflow-hidden rounded-2xl shadow-sm"
            >

              <Image
                src={category.image}
                alt={category.name}
                fill
                className="object-cover transition duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#172B3F]/90 via-[#172B3F]/10 to-transparent" />

              <div className="absolute bottom-0 left-0 p-8 text-white">

                <p className="text-[#D4AF70] uppercase tracking-[3px] text-xs mb-3">
                  Shop Collection
                </p>

                <h3 className="text-3xl font-serif mb-4">
                  {category.name}
                </h3>

                <span className="inline-block border-b border-[#D4AF70] pb-1 text-sm">
                  Explore Now →
                </span>

              </div>

            </Link>

          ))}

        </div>

      </section>

    </main>
  );
}
