
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import {
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaArrowRight,
    FaShoppingBag,
} from "react-icons/fa";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function EmployeeLogin() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [error, setError] = useState("");

    // Sirf employee token ho to dashboard open karo
    useEffect(() => {
        const token = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");

        if (token && savedUser) {
            try {
                const user = JSON.parse(savedUser);

                if (user.role === "employee") {
                    router.replace("/employee/dashboard");
                    return;
                }

                // Customer ya admin token employee portal ke liye use nahi hoga
                localStorage.removeItem("token");
                localStorage.removeItem("user");

            } catch (error) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
            }
        }

        setCheckingAuth(false);
    }, [router]);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            // Employee-specific login API
            const response = await axios.post(
                `${API_URL}/api/auth/employee-login`,
                {
                    email: email.trim(),
                    password,
                }
            );

            const data = response.data;

            const token =
                data.token ||
                data.accessToken ||
                data.data?.token;

            const user =
                data.user ||
                data.data?.user ||
                data.employee ||
                null;

            if (!token) {
                setError(
                    "Login failed. Authentication token was not received."
                );
                return;
            }

            if (!user || user.role !== "employee") {
                setError(
                    "This account is not authorized for the Employee Portal."
                );
                return;
            }

            // Employee credentials save karna
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            // Employee Dashboard open karna
            window.location.replace("/employee/dashboard");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Invalid email or password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (checkingAuth) {
        return (
            <main className="min-h-screen bg-[#F5F1E9] flex items-center justify-center">
                <p className="text-[#172B3F] font-semibold">
                    Checking account...
                </p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F5F1E9] flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">

                {/* Left Side */}
                <div className="bg-[#172B3F] text-white p-8 md:p-12 flex flex-col justify-center relative overflow-hidden">

                    <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full border-[35px] border-[#D4AF70]/10"></div>

                    <div className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full border-[35px] border-[#D4AF70]/10"></div>

                    <div className="relative z-10">

                        <div className="flex items-center gap-3 mb-12">
                            <div className="bg-[#D4AF70] text-[#172B3F] p-3 rounded-xl">
                                <FaShoppingBag size={25} />
                            </div>

                            <h1 className="text-2xl font-bold tracking-wide">
                                ShopEase
                            </h1>
                        </div>

                        <p className="text-[#D4AF70] font-semibold tracking-widest text-sm mb-4">
                            EMPLOYEE PORTAL
                        </p>

                        <h2 className="text-3xl md:text-4xl font-bold leading-tight mb-5">
                            Welcome Back!
                        </h2>

                        <p className="text-gray-300 leading-7">
                            Access your employee dashboard, manage your
                            attendance, submit leave requests and view
                            your personal information.
                        </p>

                        <div className="mt-10 border-t border-white/20 pt-6">
                            <p className="text-sm text-gray-300">
                                Your workplace, organized in one place.
                            </p>
                        </div>

                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="p-8 md:p-12 flex flex-col justify-center">

                    <div className="mb-8">
                        <p className="text-[#B18B4D] font-semibold text-sm tracking-widest mb-3">
                            EMPLOYEE ACCESS
                        </p>

                        <h2 className="text-3xl font-bold text-[#172B3F]">
                            Employee Login
                        </h2>

                        <p className="text-gray-500 mt-2">
                            Enter your account details to continue.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-[#172B3F] mb-2">
                                Email Address
                            </label>

                            <div className="flex items-center border border-gray-200 rounded-xl px-4 bg-gray-50 focus-within:border-[#B18B4D] focus-within:ring-2 focus-within:ring-[#D4AF70]/20">
                                <FaEnvelope className="text-gray-400" />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    className="w-full bg-transparent outline-none px-3 py-4 text-gray-700"
                                    autoComplete="username"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-[#172B3F] mb-2">
                                Password
                            </label>

                            <div className="flex items-center border border-gray-200 rounded-xl px-4 bg-gray-50 focus-within:border-[#B18B4D] focus-within:ring-2 focus-within:ring-[#D4AF70]/20">
                                <FaLock className="text-gray-400" />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    className="w-full bg-transparent outline-none px-3 py-4 text-gray-700"
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-gray-400 hover:text-[#172B3F]"
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3">
                                {error}
                            </div>
                        )}

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#172B3F] hover:bg-[#243D56] disabled:opacity-60 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-3 transition duration-300 shadow-lg shadow-[#172B3F]/15"
                        >
                            {loading ? "Logging in..." : "Login"}

                            {!loading && <FaArrowRight />}
                        </button>

                    </form>

                    <p className="text-center text-sm text-gray-400 mt-8">
                        ShopEase Employee Portal
                    </p>

                </div>
            </div>
        </main>
    );
}
