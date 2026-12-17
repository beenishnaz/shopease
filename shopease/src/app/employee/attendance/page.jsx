
"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AttendancePage() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAttendance = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await axios.get(
                    `${API_URL}/api/attendance/my`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                setRecords(response.data.attendance || []);
            } catch (error) {
                console.error(error.response?.data?.message || error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAttendance();
    }, []);

    return (
        <main className="min-h-screen bg-[#F5F1E9] p-6 md:p-10">
            <div className="mx-auto max-w-6xl">
                <h1 className="text-3xl font-bold text-[#172B3F]">My Attendance</h1>
                <p className="mt-2 text-gray-600">Your daily attendance records.</p>

                <div className="mt-8 overflow-x-auto rounded-2xl bg-white shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#172B3F] text-white">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Check In</th>
                                <th className="p-4">Check Out</th>
                                <th className="p-4">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" className="p-6 text-center">Loading...</td></tr>
                            ) : records.length === 0 ? (
                                <tr><td colSpan="4" className="p-6 text-center text-gray-500">No attendance records found.</td></tr>
                            ) : records.map((record) => (
                                <tr key={record._id} className="border-b">
                                    <td className="p-4">{record.dateKey}</td>
                                    <td className="p-4">{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : "--"}</td>
                                    <td className="p-4">{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : "--"}</td>
                                    <td className="p-4">
                                        <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                                            {record.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    );
}
