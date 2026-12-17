
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaShoppingBag } from "react-icons/fa";

export default function EmployeeLogout() {
    const router = useRouter();

    useEffect(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        router.replace("/employee/dashboard");
    }, [router]);

    return (
        <main className="min-h-screen bg-[#F5F1E9] flex items-center justify-center p-5">

            <div className="bg-white rounded-3xl shadow-xl p-12 text-center max-w-md w-full">

                <div className="w-20 h-20 bg-[#172B3F] rounded-2xl flex items-center justify-center mx-auto">

                    <FaShoppingBag className="text-[#D4AF70] text-3xl" />

                </div>

                <h1 className="text-3xl font-bold text-[#172B3F] mt-7">
                    Signing You Out
                </h1>

                <p className="text-gray-500 mt-3">
                    Thank you for using ShopEase Employee Portal.
                </p>

                <div className="flex justify-center mt-7">

                    <div className="w-9 h-9 border-4 border-[#D4AF70] border-t-transparent rounded-full animate-spin"></div>

                </div>

            </div>

        </main>
    );
}
