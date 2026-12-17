
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
    FaHome,
    FaCalendarCheck,
    FaCalendarAlt,
    FaUser,
    FaSignOutAlt,
    FaBars,
    FaTimes,
    FaClock
} from "react-icons/fa";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const navLinks = [
    {
        name: "Dashboard",
        href: "/employee/dashboard",
        icon: FaHome
    },
    {
        name: "My Attendance",
        href: "/employee/attendance",
        icon: FaCalendarCheck
    },
    {
        name: "Leave Management",
        href: "/employee/leave",
        icon: FaCalendarAlt
    },
    {
        name: "My Profile",
        href: "/employee/profile",
        icon: FaUser
    }
];

export default function EmployeeDashboard() {
    const [attendance, setAttendance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // Load today's attendance
    useEffect(() => {
        let ignore = false;

        async function loadAttendance() {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    window.location.href = "/employee/login";
                    return;
                }

                const response = await axios.get(
                    `${API_URL}/api/attendance/today`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!ignore) {
                    setAttendance(response.data.attendance);
                }

            } catch (error) {
                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");

                    window.location.href = "/employee/login";
                    return;
                }

                if (!ignore) {
                    setMessage(
                        error.response?.data?.message ||
                        "Unable to load attendance."
                    );
                }

            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadAttendance();

        return () => {
            ignore = true;
        };
    }, []);

    // Check In / Check Out
    const markAttendance = async (type) => {
        try {
            setActionLoading(true);
            setMessage("");

            const token = localStorage.getItem("token");

            if (!token) {
                window.location.href = "/employee/login";
                return;
            }

            const response = await axios.post(
                `${API_URL}/api/attendance/${type}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage(response.data.message);

            const updated = await axios.get(
                `${API_URL}/api/attendance/today`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setAttendance(updated.data.attendance);

        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                window.location.href = "/employee/login";
                return;
            }

            setMessage(
                error.response?.data?.message ||
                "Something went wrong."
            );

        } finally {
            setActionLoading(false);
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "/employee/login";
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F5F1E9]">
                <p className="text-lg font-semibold text-[#172B3F]">
                    Loading Employee Dashboard...
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F5F1E9] md:flex">

            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between bg-[#172B3F] text-white p-5">
                <h1 className="text-xl font-bold text-[#D4AF70]">
                    ShopEase
                </h1>

                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="text-2xl"
                    aria-label="Toggle navigation"
                >
                    {sidebarOpen ? <FaTimes /> : <FaBars />}
                </button>
            </div>

            {/* Sidebar */}
            <aside
                className={`fixed md:sticky top-0 left-0 z-40 w-72 h-screen bg-[#172B3F] text-white p-6 flex flex-col transition-transform duration-300 md:translate-x-0 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >

                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-[#D4AF70]">
                        ShopEase
                    </h1>

                    <p className="text-gray-300 text-sm mt-2">
                        Employee Portal
                    </p>
                </div>

                <p className="text-xs uppercase tracking-wider text-gray-400 mb-4">
                    Main Menu
                </p>

                <nav className="space-y-2">

                    {navLinks.map((link) => {
                        const Icon = link.icon;

                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-4 px-4 py-3 rounded-lg transition ${
                                    link.href === "/employee/dashboard"
                                        ? "bg-[#D4AF70] text-[#172B3F] font-semibold"
                                        : "text-gray-200 hover:bg-[#29435B]"
                                }`}
                            >
                                <Icon />
                                <span>{link.name}</span>
                            </Link>
                        );
                    })}

                </nav>

                <div className="mt-auto border-t border-gray-600 pt-5">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 text-gray-300 hover:text-[#D4AF70] transition"
                    >
                        <FaSignOutAlt />
                        Logout
                    </button>

                    <p className="text-xs text-gray-500 mt-6">
                        © {new Date().getFullYear()} ShopEase ERP
                    </p>
                </div>

            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/40 z-30 md:hidden"
                />
            )}

            {/* Main Content */}
            <main className="flex-1 min-w-0 p-5 md:p-10">

                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">

                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-[#B18B4D]">
                            Employee Portal
                        </p>

                        <h2 className="text-3xl font-bold text-[#172B3F] mt-2">
                            Employee Dashboard
                        </h2>

                        <p className="text-gray-500 mt-2">
                            Manage your attendance, leaves and personal information.
                        </p>
                    </div>

                    <div className="bg-white rounded-xl px-5 py-3 shadow-sm">
                        <p className="text-xs text-gray-400">
                            Today's Date
                        </p>

                        <p className="font-semibold text-[#172B3F]">
                            {new Date().toLocaleDateString("en-PK", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            })}
                        </p>
                    </div>

                </div>

                {/* Message */}
                {message && (
                    <div className="mb-6 rounded-lg bg-white border border-gray-200 p-4 text-sm text-[#172B3F] shadow-sm">
                        {message}
                    </div>
                )}

                {/* Attendance Statistics */}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                    <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-gray-500 text-sm">
                                    Today's Attendance
                                </p>

                                <h3 className="mt-3 text-2xl font-bold text-[#172B3F]">
                                    {attendance?.status || "Not Marked"}
                                </h3>
                            </div>

                            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-xl">
                                <FaCalendarCheck />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-gray-500 text-sm">
                                    Check In
                                </p>

                                <h3 className="mt-3 text-2xl font-bold text-[#172B3F]">
                                    {attendance?.checkIn
                                        ? new Date(attendance.checkIn).toLocaleTimeString()
                                        : "--"}
                                </h3>
                            </div>

                            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xl">
                                <FaClock />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-gray-500 text-sm">
                                    Check Out
                                </p>

                                <h3 className="mt-3 text-2xl font-bold text-[#172B3F]">
                                    {attendance?.checkOut
                                        ? new Date(attendance.checkOut).toLocaleTimeString()
                                        : "--"}
                                </h3>
                            </div>

                            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xl">
                                <FaClock />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Attendance Actions */}
                <div className="mt-8 rounded-2xl bg-white p-7 shadow-sm border border-gray-100">

                    <h3 className="text-xl font-bold text-[#172B3F]">
                        Daily Attendance
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                        Mark your attendance when you start and finish work.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-4">

                        <button
                            onClick={() => markAttendance("check-in")}
                            disabled={actionLoading || !!attendance?.checkIn}
                            className="rounded-lg bg-[#172B3F] px-7 py-3 font-semibold text-white hover:bg-[#263F58] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {actionLoading ? "Please Wait..." : "Check In"}
                        </button>

                        <button
                            onClick={() => markAttendance("check-out")}
                            disabled={
                                actionLoading ||
                                !attendance?.checkIn ||
                                !!attendance?.checkOut
                            }
                            className="rounded-lg bg-[#B18B4D] px-7 py-3 font-semibold text-white hover:bg-[#98733C] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Check Out
                        </button>

                    </div>
                </div>

                {/* Quick Access */}
                <div className="mt-8">
                    <h3 className="text-xl font-bold text-[#172B3F] mb-5">
                        Quick Access
                    </h3>

                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                        <Link
                            href="/employee/attendance"
                            className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition"
                        >
                            <FaCalendarCheck className="text-3xl text-[#B18B4D] mb-4" />

                            <h4 className="font-bold text-[#172B3F]">
                                My Attendance
                            </h4>

                            <p className="mt-2 text-sm text-gray-500">
                                View your daily attendance history.
                            </p>
                        </Link>

                        <Link
                            href="/employee/leave"
                            className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition"
                        >
                            <FaCalendarAlt className="text-3xl text-[#B18B4D] mb-4" />

                            <h4 className="font-bold text-[#172B3F]">
                                Leave Management
                            </h4>

                            <p className="mt-2 text-sm text-gray-500">
                                Apply for leave and track your requests.
                            </p>
                        </Link>

                        <Link
                            href="/employee/profile"
                            className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition"
                        >
                            <FaUser className="text-3xl text-[#B18B4D] mb-4" />

                            <h4 className="font-bold text-[#172B3F]">
                                My Profile
                            </h4>

                            <p className="mt-2 text-sm text-gray-500">
                                View your employee information.
                            </p>
                        </Link>

                    </div>
                </div>

                {/* Footer */}
                <div className="text-center text-sm text-gray-400 mt-12">
                    © {new Date().getFullYear()} ShopEase ERP. All Rights Reserved.
                </div>

            </main>
        </div>
    );
}
