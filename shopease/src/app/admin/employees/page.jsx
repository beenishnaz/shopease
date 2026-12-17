
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";

import {
    FaArrowLeft,
    FaPlus,
    FaEdit,
    FaTrash,
    FaUsers
} from "react-icons/fa";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const initialFormData = {
    name: "",
    email: "",
    password: "",
    phone: "",
    department: "",
    designation: "",
    salary: "",
    joiningDate: "",
    status: "Active"
};

export default function EmployeesPage() {
    const [employees, setEmployees] = useState([]);
    const [formData, setFormData] = useState(initialFormData);
    const [editId, setEditId] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    // Admin token har protected API request ke sath send hoga
    const getHeaders = () => {
        const token = localStorage.getItem("token");

        return {
            Authorization: `Bearer ${token}`
        };
    };

    // Employees fetch karna
    const fetchEmployees = async () => {
        try {
            setFetching(true);

            const response = await axios.get(
                `${API_URL}/api/employees`,
                { headers: getHeaders() }
            );

            const data = response.data;

            setEmployees(
                Array.isArray(data)
                    ? data
                    : data.employees || []
            );
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch employees"
            );
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    // Input values update karna
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Form reset karna
    const resetForm = () => {
        setFormData(initialFormData);
        setEditId(null);
        setMessage("");
    };

    // Employee add ya update karna
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            if (!editId && formData.password.length < 8) {
                setMessage(
                    "Employee password must be at least 8 characters."
                );
                return;
            }

            if (editId) {
                // Existing employee update
                const { password, ...updateData } = formData;

                const response = await axios.put(
                    `${API_URL}/api/employees/${editId}`,
                    updateData,
                    { headers: getHeaders() }
                );

                setMessage(
                    response.data.message ||
                    "Employee updated successfully"
                );
            } else {
                // New employee aur login account create karna
                const response = await axios.post(
                    `${API_URL}/api/employees`,
                    formData,
                    { headers: getHeaders() }
                );

                setMessage(
                    response.data.message ||
                    "Employee and login account created successfully"
                );
            }

            resetForm();
            await fetchEmployees();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    // Employee edit karna
    const handleEdit = (employee) => {
        setEditId(employee._id);

        setFormData({
            name: employee.name || "",
            email: employee.email || "",
            password: "",
            phone: employee.phone || "",
            department: employee.department || "",
            designation: employee.designation || "",
            salary: employee.salary ?? "",
            joiningDate: employee.joiningDate
                ? new Date(employee.joiningDate)
                    .toISOString()
                    .split("T")[0]
                : "",
            status: employee.status || "Active"
        });

        setMessage("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Employee delete karna
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this employee?"
        );

        if (!confirmDelete) return;

        try {
            const response = await axios.delete(
                `${API_URL}/api/employees/${id}`,
                { headers: getHeaders() }
            );

            setMessage(
                response.data.message ||
                "Employee deleted successfully"
            );

            await fetchEmployees();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to delete employee"
            );
        }
    };

    return (
        <main className="min-h-screen bg-[#F5F1E9] p-5 md:p-8">

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">

                <div>
                    <Link
                        href="/admin"
                        className="flex items-center gap-2 text-[#B18B4D] mb-3 font-medium"
                    >
                        <FaArrowLeft />
                        Back to Dashboard
                    </Link>

                    <h1 className="text-3xl font-bold text-[#172B3F]">
                        Employee Management
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Manage your company employees and their login accounts.
                    </p>
                </div>

                <div className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm">
                    <FaUsers className="text-2xl text-[#B18B4D]" />

                    <div>
                        <p className="text-sm text-gray-500">
                            Total Employees
                        </p>

                        <h2 className="text-2xl font-bold text-[#172B3F]">
                            {employees.length}
                        </h2>
                    </div>
                </div>
            </div>

            {/* Employee Form */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">

                <h2 className="text-xl font-bold text-[#172B3F] mb-2">
                    {editId ? "Update Employee" : "Add New Employee"}
                </h2>

                <p className="text-sm text-gray-500 mb-6">
                    {editId
                        ? "Update employee information."
                        : "Create an employee record and login credentials."}
                </p>

                <form onSubmit={handleSubmit}>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                        {/* Name */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Employee Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter employee name"
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter employee email"
                                required
                                disabled={!!editId}
                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D] disabled:bg-gray-100"
                            />
                        </div>

                        {/* Password */}
                        {!editId && (
                            <div>
                                <label className="block text-sm font-semibold mb-2 text-gray-700">
                                    Login Password
                                </label>

                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Create employee password"
                                    minLength="8"
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                                />

                                <p className="text-xs text-gray-500 mt-1">
                                    Minimum 8 characters. Share these credentials with the employee.
                                </p>
                            </div>
                        )}

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                            />
                        </div>

                        {/* Department */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Department
                            </label>

                            <select
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                            >
                                <option value="">Select Department</option>
                                <option value="HR">HR</option>
                                <option value="Sales">Sales</option>
                                <option value="Marketing">Marketing</option>
                                <option value="IT">IT</option>
                                <option value="Finance">Finance</option>
                                <option value="Inventory">Inventory</option>
                                <option value="Operations">Operations</option>
                            </select>
                        </div>

                        {/* Designation */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Designation
                            </label>

                            <input
                                type="text"
                                name="designation"
                                value={formData.designation}
                                onChange={handleChange}
                                placeholder="e.g. Manager"
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                            />
                        </div>

                        {/* Salary */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Monthly Salary (Rs.)
                            </label>

                            <input
                                type="number"
                                name="salary"
                                value={formData.salary}
                                onChange={handleChange}
                                placeholder="Enter salary"
                                min="0"
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                            />
                        </div>

                        {/* Joining Date */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Joining Date
                            </label>

                            <input
                                type="date"
                                name="joiningDate"
                                value={formData.joiningDate}
                                onChange={handleChange}
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                            />
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-gray-700">
                                Employee Status
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                    </div>

                    {/* Buttons */}
                    <div className="flex flex-wrap gap-3 mt-6">

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[#172B3F] text-white px-6 py-3 rounded-lg hover:bg-[#243F59] transition disabled:opacity-60"
                        >
                            <span className="flex items-center gap-2">
                                <FaPlus />
                                {loading
                                    ? "Please wait..."
                                    : editId
                                        ? "Update Employee"
                                        : "Add Employee"}
                            </span>
                        </button>

                        {editId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                        )}

                    </div>
                </form>

                {/* Message */}
                {message && (
                    <p className="mt-4 text-sm font-medium text-[#172B3F]">
                        {message}
                    </p>
                )}
            </div>

            {/* Employees Table */}
            <div className="bg-white rounded-2xl shadow-sm p-6">

                <h2 className="text-xl font-bold text-[#172B3F] mb-6">
                    All Employees
                </h2>

                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead>
                            <tr className="border-b text-gray-500 text-sm">
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Department</th>
                                <th className="p-3">Designation</th>
                                <th className="p-3">Salary</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {fetching ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="text-center p-8 text-gray-500"
                                    >
                                        Loading employees...
                                    </td>
                                </tr>
                            ) : employees.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="text-center p-8 text-gray-500"
                                    >
                                        No employees found. Add your first employee.
                                    </td>
                                </tr>
                            ) : (
                                employees.map((employee) => (
                                    <tr
                                        key={employee._id}
                                        className="border-b last:border-0 text-sm"
                                    >
                                        <td className="p-3 font-semibold text-[#172B3F]">
                                            {employee.name}
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            {employee.email}
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            {employee.department}
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            {employee.designation}
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            Rs. {employee.salary}
                                        </td>

                                        <td className="p-3">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs ${
                                                    employee.status === "Active"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {employee.status}
                                            </span>
                                        </td>

                                        <td className="p-3">
                                            <div className="flex gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(employee)}
                                                    className="text-blue-600 hover:text-blue-800"
                                                    title="Edit Employee"
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(employee._id)}
                                                    className="text-red-600 hover:text-red-800"
                                                    title="Delete Employee"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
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
