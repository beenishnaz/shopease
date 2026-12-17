
"use client";

import { useState } from "react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Contact Form Data:", formData);

    alert("Your message has been submitted!");

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <main className="bg-[#F8F6F1]">

      {/* Hero */}
      <section
        className="relative min-h-[400px] bg-cover bg-center flex items-center justify-center px-6"
        style={{
          backgroundImage:
            "url('/images/products.png')",
        }}
      >
        <div className="absolute inset-0 bg-white/55" />

        <div className="relative z-10 text-center bg-white/80 backdrop-blur-md rounded-2xl px-8 md:px-20 py-12 shadow-xl">
          <p className="text-[#B18B50] uppercase tracking-[4px] text-sm mb-5">
            We'd Love To Hear From You
          </p>

          <h1 className="text-5xl md:text-6xl font-serif font-semibold">
            Get In <span className="text-[#B18B50] italic">Touch</span>
          </h1>

          <p className="text-gray-600 mt-5 max-w-xl leading-7">
            Have a question or need assistance? Send us a message.
            We're happy to help.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-5 gap-10">

        {/* Contact Information */}
        <div className="lg:col-span-2 bg-[#172B3F] text-white rounded-2xl p-9 md:p-12">

          <p className="text-[#D4AF70] uppercase tracking-[3px] text-sm mb-5">
            Contact Information
          </p>

          <h2 className="text-3xl font-serif mb-6">
            Let's Start a Conversation
          </h2>

          <p className="text-gray-300 leading-7 mb-12">
            Our team is here to help with your shopping questions
            and general enquiries.
          </p>

          <div className="space-y-8">
            <div>
              <p className="text-[#D4AF70] text-sm mb-2">Email</p>
              <p>support@shopease.com</p>
            </div>

            <div>
              <p className="text-[#D4AF70] text-sm mb-2">Phone</p>
              <p>+92 300 0000000</p>
            </div>

            <div>
              <p className="text-[#D4AF70] text-sm mb-2">Location</p>
              <p>Pakistan</p>
            </div>
          </div>

        </div>

        {/* Contact Form */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-[#E9E3D8]">

          <h2 className="text-3xl font-serif text-[#172B3F] mb-8">
            Send Us a Message
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="block mb-2 font-medium">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#B18B50]"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#B18B50]"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Subject
              </label>

              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Enter subject"
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#B18B50]"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Message
              </label>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message..."
                rows={5}
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#B18B50] resize-none"
              />
            </div>

            <button
              type="submit"
              className="bg-[#172B3F] text-white px-9 py-4 rounded-lg hover:bg-[#B18B50] transition duration-300"
            >
              Send Message
            </button>

          </form>

        </div>

      </section>

    </main>
  );
}
