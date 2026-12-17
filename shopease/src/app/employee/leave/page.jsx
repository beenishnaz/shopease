
"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function EmployeeLeavePage() {
    const [form, setForm] = useState({
        leaveType: "Casual",
        startDate: "",
        endDate: "",
        reason: ""
    });

    const [leaves, setLeaves] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);

    // Load leave requests when page opens
    useEffect(() => {
        let ignore = false;

        async function loadLeaves() {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    window.location.href = "/login";
                    return;
                }

                const response = await axios.get(
                    `${API_URL}/api/leaves/my`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!ignore) {
                    setLeaves(response.data.leaves || []);
                }

            } catch (error) {
                if (!ignore) {
                    setMessage(
                        error.response?.data?.message ||
                        "Unable to load leave requests"
                    );
                }
            } finally {
                if (!ignore) {
                    setPageLoading(false);
                }
            }
        }

        loadLeaves();

        return () => {
            ignore = true;
        };
    }, []);

    // Submit leave application
    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                window.location.href = "/login";
                return;
            }

            const response = await axios.post(
                `${API_URL}/api/leaves/apply`,
                form,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage(response.data.message);

            setForm({
                leaveType: "Casual",
                startDate: "",
                endDate: "",
                reason: ""
            });

            // Refresh leave records after submission
            const updated = await axios.get(
                `${API_URL}/api/leaves/my`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setLeaves(updated.data.leaves || []);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to submit leave"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#F5F1E9] p-6 md:p-10">
            <div className="mx-auto max-w-6xl">

                {/* Page Header */}
                <div className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wider text-[#B18B4D]">
                        Employee Portal
                    </p>

                    <h1 className="mt-2 text-3xl font-bold text-[#172B3F]">
                        Leave Management
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Submit and track your leave applications.
                    </p>
                </div>

                {/* Leave Application Form */}
                <form
                    onSubmit={handleSubmit}
                    className="grid gap-5 rounded-2xl bg-white p-7 shadow-sm md:grid-cols-2"
                >
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Leave Type
                        </label>

                        <select
                            value={form.leaveType}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    leaveType: e.target.value
                                })
                            }
                            className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#B18B4D]"
                        >
                            <option value="Casual">Casual</option>
                            <option value="Sick">Sick</option>
                            <option value="Annual">Annual</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Start Date
                        </label>

                        <input
                            type="date"
                            required
                            value={form.startDate}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    startDate: e.target.value
                                })
                            }
                            className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#B18B4D]"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            End Date
                        </label>

                        <input
                            type="date"
                            required
                            min={form.startDate || undefined}
                            value={form.endDate}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    endDate: e.target.value
                                })
                            }
                            className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#B18B4D]"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Reason
                        </label>

                        <input
                            type="text"
                            required
                            value={form.reason}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    reason: e.target.value
                                })
                            }
                            placeholder="Enter your reason"
                            className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#B18B4D]"
                        />
                    </div>

                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-[#172B3F] px-7 py-3 font-semibold text-white transition hover:bg-[#263F58] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading
                                ? "Submitting..."
                                : "Submit Leave Request"}
                        </button>
                    </div>

                    {message && (
                        <p className="md:col-span-2 rounded-lg bg-[#F5F1E9] p-3 text-sm text-[#172B3F]">
                            {message}
                        </p>
                    )}
                </form>

                {/* Leave History */}
                <div className="mt-8 overflow-x-auto rounded-2xl bg-white shadow-sm">

                    <div className="border-b p-6">
                        <h2 className="text-xl font-bold text-[#172B3F]">
                            My Leave Requests
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            View the status of your applications.
                        </p>
                    </div>

                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#172B3F] text-white">
                            <tr>
                                <th className="p-4">Type</th>
                                <th className="p-4">Start Date</th>
                                <th className="p-4">End Date</th>
                                <th className="p-4">Reason</th>
                                <th className="p-4">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {pageLoading ? (
                                <tr>
                                    <td colSpan="5" className="p-6 text-center">
                                        Loading leave requests...
                                    </td>
                                </tr>
                            ) : leaves.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-6 text-center text-gray-500">
                                        No leave requests found.
                                    </td>
                                </tr>
                            ) : (
                                leaves.map((leave) => (
                                    <tr
                                        key={leave._id}
                                        className="border-b border-gray-100"
                                    >
                                        <td className="p-4">
                                            {leave.leaveType}
                                        </td>

                                        <td className="p-4">
                                            {new Date(leave.startDate).toLocaleDateString()}
                                        </td>

                                        <td className="p-4">
                                            {new Date(leave.endDate).toLocaleDateString()}
                                        </td>

                                        <td className="p-4">
                                            {leave.reason}
                                        </td>

                                        <td className="p-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    leave.status === "Approved"
                                                        ? "bg-green-100 text-green-700"
                                                        : leave.status === "Rejected"
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-yellow-100 text-yellow-700"
                                                }`}
                                            >
                                                {leave.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </main>
    );
}
