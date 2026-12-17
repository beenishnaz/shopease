
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { GoogleLogin } from "@react-oauth/google";

import {
    FaShoppingBag,
    FaEnvelope,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaArrowRight
} from "react-icons/fa";

export default function Login() {

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Normal login function
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`,
                {
                    email: email.trim().toLowerCase(),
                    password
                }
            );

            setMessage(response.data.message);

            router.push("/");

        } catch (error) {
            console.log("Login Error:", error.response?.data || error.message);

            setMessage(
                error.response?.data?.message ||
                "Unable to connect to server"
            );

        } finally {
            setLoading(false);
        }
    };

    // Google login function
    const handleGoogleSuccess = async (response) => {
        try {
            setMessage("");

            const result = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`,
                {
                    credential: response.credential
                }
            );

            setMessage(result.data.message);

            router.push("/");

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Google Login Failed"
            );
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center bg-[#F5F1E9] px-5 py-12">

            <div className="w-full max-w-md">

                {/* Logo */}
                <div className="text-center mb-8">

                    <Link href="/" className="inline-flex items-center gap-3">

                        <div className="bg-[#172B3F] text-white p-3 rounded-xl">
                            <FaShoppingBag size={24} />
                        </div>

                        <span className="text-3xl font-bold text-[#172B3F]">
                            Shop<span className="text-[#B18B4D]">Ease</span>
                        </span>

                    </Link>

                    <p className="text-gray-600 mt-3">
                        Welcome back! Please login to your account.
                    </p>

                </div>

                {/* Login Card */}
                <div className="bg-white rounded-3xl shadow-xl p-8 sm:p-10 border border-gray-100">

                    <h1 className="text-3xl font-bold text-[#172B3F] mb-2">
                        Welcome Back
                    </h1>

                    <p className="text-gray-500 mb-8">
                        Login to continue shopping with ShopEase.
                    </p>

                    {/* Normal Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Email */}
                        <div>

                            <label className="block text-sm font-semibold text-[#172B3F] mb-2">
                                Email Address
                            </label>

                            <div className="flex items-center border border-gray-300 rounded-xl px-4 focus-within:border-[#B18B4D]">

                                <FaEnvelope className="text-gray-400" />

                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full p-4 outline-none bg-transparent text-gray-800"
                                />

                            </div>

                        </div>

                        {/* Password */}
                        <div>

                            <label className="block text-sm font-semibold text-[#172B3F] mb-2">
                                Password
                            </label>

                            <div className="flex items-center border border-gray-300 rounded-xl px-4 focus-within:border-[#B18B4D]">

                                <FaLock className="text-gray-400" />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full p-4 outline-none bg-transparent text-gray-800"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-gray-500"
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>

                            </div>

                        </div>

                        {/* Message */}
                        {message && (
                            <p className="text-sm text-center text-red-600">
                                {message}
                            </p>
                        )}

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#172B3F] hover:bg-[#243F59] text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-3 transition disabled:opacity-60"
                        >
                            {loading ? "Logging in..." : "Login to Account"}

                            {!loading && <FaArrowRight />}
                        </button>

                    </form>

                    {/* Google Login Button */}
                    <div className="mt-6 flex justify-center">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => setMessage("Google Login Failed")}
                        />
                    </div>

                    {/* Signup Link */}
                    <p className="text-center text-gray-600 mt-8">

                        Don't have an account?{" "}

                        <Link
                            href="/signup"
                            className="text-[#B18B4D] font-bold hover:underline"
                        >
                            Create Account
                        </Link>

                    </p>

                </div>

                <p className="text-center text-gray-500 text-sm mt-6">
                    © 2026 ShopEase. All rights reserved.
                </p>

            </div>

        </main>
    );
}
