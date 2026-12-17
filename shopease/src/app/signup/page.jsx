
"use client";

import { GoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";

export default function Signup() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const router = useRouter();

    // Normal signup function
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/auth/signup`,
                { name, email, password }
            );

            setMessage(response.data.message);

            setName("");
            setEmail("");
            setPassword("");

            router.push("/login");

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Signup failed"
            );
        }
    };

    // Google signup function
    const handleGoogleSuccess = async (response) => {
        try {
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
                error.response?.data?.message || "Google Signup Failed"
            );
        }
    };

    return (
        <main className="min-h-screen bg-[#F5F1E9] flex items-center justify-center px-5 py-12">

            <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">

                <h1 className="text-3xl font-bold text-[#172B3F] text-center">
                    Create Account
                </h1>

                <p className="text-gray-500 text-center mt-2 mb-8">
                    Join ShopEase and start shopping
                </p>

                {/* Normal Signup Form */}
                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full border rounded-lg p-3 mb-4 outline-none focus:border-[#B18B4D]"
                    />

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full border rounded-lg p-3 mb-4 outline-none focus:border-[#B18B4D]"
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full border rounded-lg p-3 mb-5 outline-none focus:border-[#B18B4D]"
                    />

                    <button
                        type="submit"
                        className="w-full bg-[#172B3F] text-white py-3 rounded-lg hover:bg-[#B18B4D] transition"
                    >
                        Create Account
                    </button>

                </form>

                {/* Google Signup Button */}
                <div className="mt-5 flex justify-center">
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setMessage("Google Signup Failed")}
                    />
                </div>

                {message && (
                    <p className="text-center text-sm mt-4 text-[#172B3F]">
                        {message}
                    </p>
                )}

                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account?

                    <Link
                        href="/login"
                        className="text-[#B18B4D] font-bold ml-1"
                    >
                        Login
                    </Link>
                </p>

            </div>

        </main>
    );
}
