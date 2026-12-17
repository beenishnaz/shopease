
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminSignupPage() {
    const router = useRouter();

    const [form, setForm] = useState({
        name: "",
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
                `${API_URL}/api/admin/signup`,
                form
            );

            alert(response.data.message);
            router.replace("/admin/login");

        } catch (err) {
            setError(
                err.response?.data?.message || "Admin signup failed"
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
                    Create Admin Account
                </h2>

                <p className="text-center text-gray-500 text-sm mt-2 mb-7">
                    Register your first ShopEase administrator.
                </p>

                {error && (
                    <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block font-medium mb-2 text-gray-700">
                            Full Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            placeholder="Enter your name"
                            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                        />
                    </div>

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
                            minLength={8}
                            placeholder="Minimum 8 characters"
                            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#172B3F] text-white py-3 rounded-lg font-semibold hover:bg-[#B18B4D] transition disabled:opacity-60"
                    >
                        {loading ? "Creating Account..." : "Create Admin Account"}
                    </button>
                </form>
            </div>
        </div>
    );
}
