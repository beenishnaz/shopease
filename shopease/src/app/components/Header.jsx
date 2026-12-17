"use client";

import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import Link from "next/link";
import navLinks from "../data/navLinks";
import { FaShoppingCart, FaSearch } from "react-icons/fa";

export default function Navbar() {
    const { cartCount } = useContext(CartContext);
    return (
        <header className="bg-[#172B3F] text-white shadow-md">
            <nav className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

                {/* Logo */}
                <Link href="/" className="text-2xl font-bold text-[#D4AF70]">
                    ShopEase
                </Link>

                {/* Navigation Links */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.path}
                            className="hover:text-[#D4AF70] transition"
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>


                {/* Icons */}
                <div className="flex items-center gap-5">
                    <FaSearch className="cursor-pointer hover:text-[#D4AF70]" />

                    <Link href="/cart" className="flex items-center gap-2">
    <FaShoppingCart className="cursor-pointer hover:text-[#D4AF70] text-xl" />

    <span className="bg-[#D4AF70] text-[#172B3F] rounded-full px-2 py-1 text-sm font-bold">
        {cartCount}
    </span>
</Link>
                </div>

            </nav>
        </header>
    );
}