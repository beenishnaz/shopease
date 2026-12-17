
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="bg-[#F8F6F1] text-[#172B3F]">

      {/* Hero with Background Image */}
      <section
        className="relative min-h-[600px] flex items-center justify-center px-6 py-24 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1800')",
        }}
      >
        <div className="absolute inset-0 bg-white/40" />

        <div className="relative z-10 max-w-4xl w-full text-center bg-white/80 backdrop-blur-md border border-white/70 rounded-2xl px-7 md:px-16 py-16 shadow-xl">

          <p className="text-[#B18B50] uppercase tracking-[5px] text-sm font-semibold mb-6">
            The Story Behind ShopEase
          </p>

          <h1 className="text-5xl md:text-7xl font-serif font-semibold leading-tight mb-7">
            Shopping Made
            <span className="block text-[#B18B50] italic">
              Beautiful.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-gray-600 leading-8 text-base md:text-lg">
            Discover a world of thoughtfully selected products,
            timeless style and a shopping experience designed
            around you.
          </p>

          <Link
            href="/products"
            className="inline-block mt-9 bg-[#172B3F] text-white px-9 py-4 rounded-full hover:bg-[#B18B50] transition duration-300"
          >
            Explore Collection
          </Link>

        </div>
      </section>

      {/* Brand Introduction */}
      <section className="max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-14 items-center">

        <div>
          <p className="text-[#B18B50] uppercase tracking-[4px] text-sm mb-5">
            More Than Shopping
          </p>

          <h2 className="text-4xl md:text-5xl font-serif leading-tight mb-7">
            A Little More Thought.
            <span className="block text-[#B18B50] italic">
              A Lot More Style.
            </span>
          </h2>

          <p className="text-gray-600 leading-8 mb-5">
            At ShopEase, we believe that finding the right
            products should feel effortless. Our platform
            brings together style, convenience and quality
            in one place.
          </p>

          <p className="text-gray-600 leading-8">
            Every detail of the shopping experience is
            designed to make discovering something special
            simple and enjoyable.
          </p>

        </div>

        <div className="relative">
          <img
            src="/images/men.png"
            alt="ShopEase lifestyle collection"
            className="w-full h-[430px] object-cover rounded-2xl"
          />

          <div className="absolute -bottom-7 -left-5 md:-left-8 bg-[#172B3F] text-white p-7 rounded-xl shadow-xl">
            <p className="text-[#D4AF70] text-sm tracking-widest">
              OUR PHILOSOPHY
            </p>
            <p className="text-xl font-serif mt-2">
              Simple. Thoughtful. Beautiful.
            </p>
          </div>
        </div>

      </section>

      {/* Mission Section */}
      <section className="bg-[#172B3F] text-white px-6 py-24">

        <div className="max-w-5xl mx-auto text-center">

          <p className="text-[#D4AF70] uppercase tracking-[4px] text-sm mb-6">
            What We Believe
          </p>

          <h2 className="text-4xl md:text-5xl font-serif leading-tight mb-8">
            Our Mission Is to Make
            <span className="block text-[#D4AF70] italic">
              Every Choice Feel Special.
            </span>
          </h2>

          <p className="text-gray-300 max-w-2xl mx-auto leading-8">
            We aim to create a convenient and enjoyable
            online shopping destination where discovering
            quality products feels natural and effortless.
          </p>

        </div>

      </section>

      {/* Why ShopEase */}
      <section className="max-w-7xl mx-auto px-6 py-24">

        <div className="text-center mb-14">
          <p className="text-[#B18B50] uppercase tracking-[4px] text-sm mb-4">
            The ShopEase Difference
          </p>

          <h2 className="text-4xl md:text-5xl font-serif">
            Why Shop With Us?
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-7">

          {[
            {
              number: "01",
              title: "Thoughtful Selection",
              description:
                "Explore products selected to bring value and style to your everyday life.",
            },
            {
              number: "02",
              title: "Effortless Experience",
              description:
                "Enjoy a simple, smooth and convenient online shopping journey.",
            },
            {
              number: "03",
              title: "Customer First",
              description:
                "Your shopping experience and satisfaction always matter to us.",
            },
          ].map((item) => (
            <div
              key={item.number}
              className="bg-white p-9 rounded-2xl border border-[#E9E3D8] hover:-translate-y-2 hover:shadow-xl transition duration-300"
            >
              <p className="text-[#B18B50] text-4xl font-serif mb-8">
                {item.number}
              </p>

              <h3 className="text-xl font-semibold mb-4">
                {item.title}
              </h3>

              <p className="text-gray-500 leading-7">
                {item.description}
              </p>
            </div>
          ))}

        </div>

      </section>

      {/* Final Banner */}
      <section className="px-6 pb-24">
        <div
          className="max-w-7xl mx-auto rounded-3xl overflow-hidden bg-cover bg-center relative"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800')",
          }}
        >

          <div className="absolute inset-0 bg-[#172B3F]/70" />

          <div className="relative z-10 text-center text-white py-24 px-6">

            <p className="text-[#D4AF70] tracking-[4px] uppercase text-sm mb-5">
              Your Journey Starts Here
            </p>

            <h2 className="text-4xl md:text-5xl font-serif mb-7">
              Discover Something Beautiful.
            </h2>

            <Link
              href="/products"
              className="inline-block bg-[#D4AF70] text-[#172B3F] px-9 py-4 rounded-full font-semibold hover:bg-white transition"
            >
              Shop Now
            </Link>

          </div>
        </div>
      </section>

    </main>
  );
}
