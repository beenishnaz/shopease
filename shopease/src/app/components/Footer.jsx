
import Link from "next/link";
import {
    FaFacebookF,
    FaInstagram,
    FaYoutube,
    FaLinkedinIn,
    FaWhatsapp
} from "react-icons/fa";

import {
    footerLinks,
    socialLinks
} from "../data/footerLinks";

const socialIcons = {
    Facebook: FaFacebookF,
    Instagram: FaInstagram,
    YouTube: FaYoutube,
    LinkedIn: FaLinkedinIn
};

export default function Footer() {
    const whatsappMessage = encodeURIComponent(
        "Hello ShopEase! I need some information."
    );

    const whatsappUrl = `https://wa.me/?text=${whatsappMessage}`;

    return (
        <>
            <footer className="bg-[#172B3F] text-white mt-16">

                <div className="max-w-7xl mx-auto px-6 pt-14 pb-8">

                    {/* Footer Main Section */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12">

                        {/* Brand Section */}
                        <div>
                            <h2 className="text-3xl font-bold text-[#D4AF70]">
                                ShopEase
                            </h2>

                            <p className="text-gray-300 text-sm leading-7 mt-5 max-w-xs">
                                Your One-Stop Online Shopping Destination.
                                Discover quality products, enjoy a smooth
                                shopping experience, and shop with confidence.
                            </p>

                            {/* Social Media */}
                            <div className="flex items-center gap-3 mt-6">

                                {socialLinks.map((social) => {
                                    const Icon = socialIcons[social.name];

                                    if (!Icon) return null;

                                    return (
                                        <a
                                            key={social.name}
                                            href={social.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={social.name}
                                            title={social.name}
                                            className="w-10 h-10 rounded-full bg-[#29435B] flex items-center justify-center text-white hover:bg-[#D4AF70] hover:text-[#172B3F] transition duration-300"
                                        >
                                            <Icon size={16} />
                                        </a>
                                    );
                                })}

                            </div>
                        </div>

                        {/* Footer Links */}
                        {footerLinks.map((section) => (
                            <div key={section.title}>

                                <h3 className="text-lg font-semibold text-[#D4AF70] mb-6">
                                    {section.title}
                                </h3>

                                <ul className="space-y-4">

                                    {section.links.map((link) => (
                                        <li key={link.name}>
                                            <Link
                                                href={link.href}
                                                className="text-gray-300 text-sm hover:text-[#D4AF70] hover:pl-1 transition-all duration-300"
                                            >
                                                {link.name}
                                            </Link>
                                        </li>
                                    ))}

                                </ul>

                            </div>
                        ))}

                        {/* Contact Section */}
                        <div>
                            <h3 className="text-lg font-semibold text-[#D4AF70] mb-6">
                                Get In Touch
                            </h3>

                            <p className="text-gray-300 text-sm leading-7">
                                Have questions or need assistance?
                                Our team is here to help you.
                            </p>

                            <Link
                                href="/contact"
                                className="inline-block mt-5 bg-[#D4AF70] text-[#172B3F] px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-white transition duration-300"
                            >
                                Contact Us
                            </Link>
                        </div>

                    </div>

                    {/* Bottom Footer */}
                    <div className="border-t border-gray-600 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">

                        <p className="text-gray-400 text-sm text-center">
                            © {new Date().getFullYear()} ShopEase.
                            All Rights Reserved.
                        </p>

                        <p className="text-gray-400 text-sm">
                            Designed for a better shopping experience.
                        </p>

                    </div>

                </div>

            </footer>

            {/* Floating WhatsApp Button */}
            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact us on WhatsApp"
                title="Chat with us on WhatsApp"
                className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 hover:scale-110 transition-all duration-300"
            >
                <FaWhatsapp size={30} />
            </a>
        </>
    );
}
