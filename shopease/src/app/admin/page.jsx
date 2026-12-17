
"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const formatCurrency = (amount = 0) =>
    new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);

const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

export default function AdminDashboard() {
    const [dashboardData, setDashboardData] = useState({
        employees: { total: 0 },
        products: { total: 0 },
        orders: { total: 0 },
        revenue: { total: 0 },
        monthlySales: [],
        recentOrders: [],
        lowStockProducts: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Dashboard API function
    const fetchDashboardData = useCallback(async () => {
        try {
            const response = await axios.get(
                `${API_URL}/api/dashboard/summary`
            );

            if (response.data.success) {
                setDashboardData(response.data.summary);
                setError("");
            } else {
                setError("Dashboard data could not be loaded.");
            }
        } catch (err) {
            console.error("Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Dashboard data could not be loaded. Please check your backend."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial data loading
    useEffect(() => {
        let ignore = false;

        const loadDashboard = async () => {
            try {
                const response = await axios.get(
                    `${API_URL}/api/dashboard/summary`
                );

                if (!ignore) {
                    if (response.data.success) {
                        setDashboardData(response.data.summary);
                        setError("");
                    } else {
                        setError("Dashboard data could not be loaded.");
                    }
                }
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        "Dashboard data could not be loaded. Please check your backend."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        loadDashboard();

        return () => {
            ignore = true;
        };
    }, []);

    // Manual refresh button
    const handleRefresh = () => {
        setLoading(true);
        setError("");
        fetchDashboardData();
    };

    const navLinks = [
        { name: "Dashboard", href: "/admin", icon: "📊" },
        { name: "Employees", href: "/admin/employees", icon: "👥" },
        { name: "Inventory", href: "/admin/inventory", icon: "📦" },
        { name: "Sales & Orders", href: "/admin/orders", icon: "🛒" },
        { name: "Suppliers", href: "/admin/suppliers", icon: "🚚" },
        { name: "Finance", href: "/admin/finance", icon: "💰" },
        { name: "Reports", href: "/admin/reports", icon: "📈" }
    ];

    const stats = [
        {
            title: "Total Revenue",
            value: formatCurrency(dashboardData.revenue?.total),
            icon: "💰",
            color: "bg-green-100"
        },
        {
            title: "Total Orders",
            value: dashboardData.orders?.total || 0,
            icon: "🛒",
            color: "bg-blue-100"
        },
        {
            title: "Total Employees",
            value: dashboardData.employees?.total || 0,
            icon: "👥",
            color: "bg-purple-100"
        },
        {
            title: "Total Products",
            value: dashboardData.products?.total || 0,
            icon: "📦",
            color: "bg-orange-100"
        }
    ];

    const monthlySales = dashboardData.monthlySales || [];
    const recentOrders = dashboardData.recentOrders || [];
    const lowStockProducts = dashboardData.lowStockProducts || [];

    const maxSales = Math.max(
        ...monthlySales.map(
            (item) => Number(item.totalSales) || 0
        ),
        0
    );

    const attendanceSummary = [
        {
            label: "Present",
            color: "bg-green-500",
            textColor: "text-green-600"
        },
        {
            label: "Absent",
            color: "bg-red-500",
            textColor: "text-red-600"
        },
        {
            label: "On Leave",
            color: "bg-orange-500",
            textColor: "text-orange-600"
        }
    ];

    return (
        <div className="min-h-screen bg-[#F5F1E9] flex flex-col md:flex-row">

            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-[#172B3F] text-white md:min-h-screen p-6 shrink-0">
                <h1 className="text-2xl font-bold mb-2">
                    ShopEase
                </h1>

                <p className="text-gray-300 text-sm mb-10">
                    ERP Management System
                </p>

                <nav className="space-y-2">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                                link.href === "/admin"
                                    ? "bg-[#D4AF70] text-[#172B3F] font-semibold"
                                    : "text-gray-200 hover:bg-[#29435B]"
                            }`}
                        >
                            <span>{link.icon}</span>
                            {link.name}
                        </Link>
                    ))}
                </nav>

                <div className="mt-10 border-t border-gray-600 pt-5">
                    <p className="text-sm text-gray-300">
                        ShopEase ERP
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                        Management Dashboard
                    </p>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0 p-5 md:p-8">

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-[#172B3F]">
                            Dashboard
                        </h2>
                        <p className="text-gray-500 mt-1">
                            Welcome to OUr ShopEase ERP Management
                        </p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={loading}
                        className="bg-[#172B3F] text-white px-5 py-3 rounded-lg hover:bg-[#29435B] transition disabled:opacity-60"
                    >
                        {loading ? "Loading..." : "↻ Refresh Data"}
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-100 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-gray-500 text-sm">
                                        {stat.title}
                                    </p>
                                    <h3 className="text-2xl font-bold text-[#172B3F] mt-3">
                                        {loading ? "Loading..." : stat.value}
                                    </h3>
                                </div>

                                <div className={`${stat.color} w-14 h-14 rounded-full flex items-center justify-center text-2xl`}>
                                    {stat.icon}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Middle Sections */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

                    {/* Sales Overview */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-xl font-bold text-[#172B3F] mb-2">
                            Sales Overview
                        </h3>

                        <p className="text-gray-500 text-sm mb-6">
                            Monthly sales performance for {new Date().getFullYear()}
                        </p>

                        <div className="h-56 flex items-end justify-around gap-2 sm:gap-3 border-b border-l border-gray-200 px-2 sm:px-3">
                            {MONTHS.map((month, index) => {
                                const monthData = monthlySales.find(
                                    (item) => item.month === index + 1
                                );

                                const salesAmount = Number(
                                    monthData?.totalSales || 0
                                );

                                const barHeight = maxSales > 0
                                    ? (salesAmount / maxSales) * 100
                                    : 0;

                                return (
                                    <div
                                        key={month}
                                        className="flex-1 h-full flex flex-col justify-end items-center group relative"
                                    >
                                        {salesAmount > 0 && (
                                            <div className="absolute bottom-full mb-2 hidden group-hover:block bg-[#172B3F] text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap z-10">
                                                {formatCurrency(salesAmount)}
                                            </div>
                                        )}

                                        <div
                                            className="w-full max-w-12 bg-[#D4AF70] hover:bg-[#B18B4D] rounded-t-md transition-all duration-300"
                                            style={{
                                                height: `${barHeight}%`,
                                                minHeight: salesAmount > 0 ? "5px" : "0px"
                                            }}
                                        />
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex justify-around gap-2 text-[10px] sm:text-xs text-gray-500 mt-3">
                            {MONTHS.map((month) => (
                                <span key={month} className="flex-1 text-center">
                                    {month}
                                </span>
                            ))}
                        </div>

                        <div className="mt-5 flex flex-col sm:flex-row justify-between gap-2">
                            <p className="text-xs text-gray-400">
                                Based on actual order records.
                            </p>

                            <p className="text-sm font-semibold text-[#172B3F]">
                                Total: {formatCurrency(
                                    monthlySales.reduce(
                                        (sum, item) =>
                                            sum + Number(item.totalSales || 0),
                                        0
                                    )
                                )}
                            </p>
                        </div>

                        {!loading && maxSales === 0 && (
                            <p className="text-center text-sm text-gray-400 mt-4">
                                No sales records available for this year.
                            </p>
                        )}
                    </div>

                    {/* Attendance Summary */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-xl font-bold text-[#172B3F] mb-2">
                            Attendance Summary
                        </h3>

                        <p className="text-gray-500 text-sm mb-6">
                            Employee attendance overview
                        </p>

                        {attendanceSummary.map((item) => (
                            <div key={item.label} className="mb-7">
                                <div className="flex justify-between mb-2">
                                    <span className="text-gray-600">
                                        {item.label}
                                    </span>
                                    <span className={`font-semibold ${item.textColor}`}>
                                        --
                                    </span>
                                </div>

                                <div className="h-3 bg-gray-100 rounded-full">
                                    <div className={`h-3 ${item.color} rounded-full w-0`} />
                                </div>
                            </div>
                        ))}

                        <p className="text-xs text-gray-400 mt-6">
                            Attendance records will appear here when the Attendance module is connected.
                        </p>
                    </div>
                </div>

                {/* Bottom Sections */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Recent Orders */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-5">
                            <h3 className="text-xl font-bold text-[#172B3F]">
                                Recent Orders
                            </h3>

                            <Link
                                href="/admin/orders"
                                className="text-sm text-[#B18B4D] font-semibold hover:underline"
                            >
                                View All
                            </Link>
                        </div>

                        {loading ? (
                            <p className="text-center py-10 text-gray-400">
                                Loading orders...
                            </p>
                        ) : recentOrders.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                <p className="text-4xl mb-3">🛒</p>
                                <p>No orders available yet.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b text-gray-500">
                                            <th className="py-3 pr-3">Order</th>
                                            <th className="py-3 pr-3">Customer</th>
                                            <th className="py-3 pr-3">Amount</th>
                                            <th className="py-3">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {recentOrders.map((order) => (
                                            <tr
                                                key={order._id}
                                                className="border-b last:border-0"
                                            >
                                                <td className="py-4 pr-3 font-semibold text-[#172B3F] whitespace-nowrap">
                                                    {order.orderNumber || "N/A"}
                                                </td>

                                                <td className="py-4 pr-3 text-gray-600">
                                                    {order.customer?.name || "N/A"}
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        {formatDate(order.createdAt)}
                                                    </p>
                                                </td>

                                                <td className="py-4 pr-3 font-medium text-[#172B3F] whitespace-nowrap">
                                                    {formatCurrency(order.totalAmount)}
                                                </td>

                                                <td className="py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                                                        order.orderStatus === "Delivered"
                                                            ? "bg-green-100 text-green-700"
                                                            : order.orderStatus === "Pending"
                                                            ? "bg-yellow-100 text-yellow-700"
                                                            : "bg-blue-100 text-blue-700"
                                                    }`}>
                                                        {order.orderStatus || "N/A"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Low Stock Products */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-5">
                            <h3 className="text-xl font-bold text-[#172B3F]">
                                Low Stock Products
                            </h3>

                            <Link
                                href="/admin/inventory"
                                className="text-sm text-[#B18B4D] font-semibold hover:underline"
                            >
                                View Inventory
                            </Link>
                        </div>

                        {loading ? (
                            <p className="text-center py-10 text-gray-400">
                                Loading products...
                            </p>
                        ) : lowStockProducts.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                <p className="text-4xl mb-3">📦</p>
                                <p>No low stock products found.</p>
                                <p className="text-xs mt-2">
                                    Products with 5 or fewer units will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b text-gray-500">
                                            <th className="py-3 pr-3">Product</th>
                                            <th className="py-3 pr-3">SKU</th>
                                            <th className="py-3">Quantity</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {lowStockProducts.map((product) => (
                                            <tr
                                                key={product._id}
                                                className="border-b last:border-0"
                                            >
                                                <td className="py-4 pr-3 font-medium text-[#172B3F]">
                                                    {product.name}
                                                </td>

                                                <td className="py-4 pr-3 text-gray-500">
                                                    {product.sku}
                                                </td>

                                                <td className="py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                        Number(product.quantity) === 0
                                                            ? "bg-red-100 text-red-700"
                                                            : "bg-orange-100 text-orange-700"
                                                    }`}>
                                                        {product.quantity} units
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center text-gray-400 text-sm mt-10">
                    © 2026 ShopEase ERP. All Rights Reserved.
                </div>
            </main>
        </div>
    );
}
