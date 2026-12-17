
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminAccessPage() {
    const router = useRouter();

    useEffect(() => {
        let active = true;

        const checkAdmin = async () => {
            try {
                const response = await axios.get(
                    `${API_URL}/api/admin/status`
                );

                if (!active) return;

                if (response.data.adminExists) {
                    router.replace("/admin/login");
                } else {
                    router.replace("/admin/signup");
                }
            } catch (error) {
                if (active) {
                    alert("Unable to connect to server. Please try again.");
                }
            }
        };

        checkAdmin();

        return () => {
            active = false;
        };
    }, [router]);

    return (
        <div className="min-h-screen bg-[#F5F1E9] flex items-center justify-center">
            <div className="bg-white p-10 rounded-2xl shadow-lg text-center">
                <div className="w-12 h-12 border-4 border-[#D4AF70] border-t-transparent rounded-full animate-spin mx-auto mb-5"></div>
                <h2 className="text-xl font-bold text-[#172B3F]">
                    Checking Admin Account...
                </h2>
                <p className="text-gray-500 mt-2">
                    Please wait
                </p>
            </div>
        </div>
    );
}
