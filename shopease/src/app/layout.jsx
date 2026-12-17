import "./globals.css";
import GoogleProvider from "./components/GoogleProvider";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Header";
import Footer from "./components/Footer";

export const metadata = {
    title: "ShopEase - Online Shopping",
    description: "Your favorite online shopping store"
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className="bg-[#F5F1E9]">
                <CartProvider>

                <Navbar />

                <GoogleProvider>
    {children}
</GoogleProvider>

                <Footer />
                </CartProvider>


            </body>
        </html>
    );
}