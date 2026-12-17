
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminLoginPage() {
    const router = useRouter();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await axios.post(
                `${API_URL}/api/admin/login`,
                form
            );

            const { token, user } = response.data;

            if (!token || user?.role !== "admin") {
                throw new Error("Invalid admin account");
            }

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            router.replace("/admin");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Admin login failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F1E9] flex items-center justify-center p-5">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl">
                <h1 className="text-3xl font-bold text-[#172B3F] text-center">
                    ShopEase
                </h1>

                <h2 className="text-xl font-semibold text-center mt-3 text-gray-700">
                    Admin Login
                </h2>

                <p className="text-center text-gray-500 text-sm mt-2 mb-7">
                    Login to manage your ERP system.
                </p>

                {error && (
                    <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block font-medium mb-2 text-gray-700">
                            Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            placeholder="Enter admin email"
                            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                        />
                    </div>

                    <div>
                        <label className="block font-medium mb-2 text-gray-700">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            placeholder="Enter password"
                            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#172B3F] text-white py-3 rounded-lg font-semibold hover:bg-[#B18B4D] transition disabled:opacity-60"
                    >
                        {loading ? "Logging In..." : "Login as Admin"}
                    </button>
                </form>
            </div>
        </div>
    );
}
