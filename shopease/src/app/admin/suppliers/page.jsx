
"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
    FaBuilding,
    FaUsers,
    FaCheckCircle,
    FaBan,
    FaPlus,
    FaSearch,
    FaEdit,
    FaTrash,
    FaTimes,
    FaPhone,
    FaEnvelope,
    FaMapMarkerAlt,
    FaTruck
} from "react-icons/fa";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const emptyForm = {
    companyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    category: "",
    taxId: "",
    notes: "",
    status: "Active"
};

export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch Suppliers
    const fetchSuppliers = useCallback(async () => {
        try {
            const response = await axios.get(
                `${API_URL}/api/suppliers`
            );

            setSuppliers(response.data.suppliers || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch suppliers"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSuppliers();
    }, [fetchSuppliers]);

    // Search and Filter
    const filteredSuppliers = suppliers.filter((supplier) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            supplier.companyName?.toLowerCase().includes(searchText) ||
            supplier.contactPerson?.toLowerCase().includes(searchText) ||
            supplier.phone?.toLowerCase().includes(searchText) ||
            supplier.supplierCode?.toLowerCase().includes(searchText) ||
            supplier.city?.toLowerCase().includes(searchText);

        const matchesStatus =
            statusFilter === "All" ||
            supplier.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Summary
    const totalSuppliers = suppliers.length;

    const activeSuppliers = suppliers.filter(
        (supplier) => supplier.status === "Active"
    ).length;

    const inactiveSuppliers = suppliers.filter(
        (supplier) => supplier.status === "Inactive"
    ).length;

    // Open Add Modal
    const openAddModal = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setError("");
        setShowModal(true);
    };

    // Open Edit Modal
    const openEditModal = (supplier) => {
        setEditingId(supplier._id);

        setForm({
            companyName: supplier.companyName || "",
            contactPerson: supplier.contactPerson || "",
            phone: supplier.phone || "",
            email: supplier.email || "",
            address: supplier.address || "",
            city: supplier.city || "",
            category: supplier.category || "",
            taxId: supplier.taxId || "",
            notes: supplier.notes || "",
            status: supplier.status || "Active"
        });

        setError("");
        setShowModal(true);
    };

    // Handle Input
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Save Supplier
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            if (editingId) {
                await axios.put(
                    `${API_URL}/api/suppliers/${editingId}`,
                    form
                );

                setSuccess("Supplier updated successfully!");
            } else {
                await axios.post(
                    `${API_URL}/api/suppliers`,
                    form
                );

                setSuccess("Supplier added successfully!");
            }

            setShowModal(false);
            setForm({ ...emptyForm });
            setEditingId(null);

            await fetchSuppliers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete Supplier
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this supplier?"
        );

        if (!confirmed) return;

        try {
            await axios.delete(
                `${API_URL}/api/suppliers/${id}`
            );

            setSuccess("Supplier deleted successfully!");
            await fetchSuppliers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete supplier"
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F1E9] p-4 md:p-7">

            {/* Header */}
            <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <p className="mb-1 text-sm font-semibold text-[#B18B4D]">
                        SHOP MANAGEMENT
                    </p>

                    <h1 className="text-2xl font-bold text-[#172B3F] md:text-3xl">
                        Suppliers Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage your suppliers and their contact information.
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#172B3F] px-5 py-3 font-semibold text-white transition hover:bg-[#243D55]"
                >
                    <FaPlus />
                    Add Supplier
                </button>
            </div>

            {/* Messages */}
            {success && (
                <div className="mb-4 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                    <button onClick={() => setSuccess("")}>
                        <FaTimes />
                    </button>
                </div>
            )}

            {error && !showModal && (
                <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                    <button onClick={() => setError("")}>
                        <FaTimes />
                    </button>
                </div>
            )}

            {/* Summary Cards */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                <SummaryCard
                    title="Total Suppliers"
                    value={totalSuppliers}
                    icon={<FaBuilding />}
                    color="bg-blue-50 text-blue-700"
                />

                <SummaryCard
                    title="Active Suppliers"
                    value={activeSuppliers}
                    icon={<FaCheckCircle />}
                    color="bg-green-50 text-green-700"
                />

                <SummaryCard
                    title="Inactive Suppliers"
                    value={inactiveSuppliers}
                    icon={<FaBan />}
                    color="bg-orange-50 text-orange-700"
                />

            </div>

            {/* Supplier Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

                <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">

                    <div>
                        <h2 className="text-lg font-bold text-[#172B3F]">
                            All Suppliers
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage your registered suppliers.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">

                        <div className="relative">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                            <input
                                type="text"
                                placeholder="Search suppliers..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#B18B4D] sm:w-64"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#B18B4D]"
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>

                    </div>
                </div>

                <div className="overflow-x-auto">

                    <table className="w-full min-w-[900px] text-left">

                        <thead className="bg-[#F8F7F4] text-xs uppercase text-gray-500">
                            <tr>
                                <th className="px-5 py-4">Supplier</th>
                                <th className="px-5 py-4">Contact Person</th>
                                <th className="px-5 py-4">Phone</th>
                                <th className="px-5 py-4">Category</th>
                                <th className="px-5 py-4">City</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">

                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-gray-500">
                                        Loading suppliers...
                                    </td>
                                </tr>
                            ) : filteredSuppliers.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center">
                                        <FaTruck className="mx-auto mb-3 text-3xl text-gray-300" />

                                        <p className="font-semibold text-gray-600">
                                            No suppliers found
                                        </p>

                                        <p className="mt-1 text-sm text-gray-400">
                                            Add your first supplier to get started.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredSuppliers.map((supplier) => (
                                    <tr
                                        key={supplier._id}
                                        className="transition hover:bg-gray-50"
                                    >

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F1E9] text-[#172B3F]">
                                                    <FaBuilding />
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-[#172B3F]">
                                                        {supplier.companyName}
                                                    </p>

                                                    <p className="text-xs text-gray-400">
                                                        {supplier.supplierCode}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {supplier.contactPerson}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {supplier.phone}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {supplier.category}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {supplier.city}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    supplier.status === "Active"
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-orange-50 text-orange-700"
                                                }`}
                                            >
                                                {supplier.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-center gap-2">

                                                <button
                                                    onClick={() => openEditModal(supplier)}
                                                    title="Edit Supplier"
                                                    className="rounded-lg bg-blue-50 p-2.5 text-blue-600 transition hover:bg-blue-100"
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(supplier._id)}
                                                    title="Delete Supplier"
                                                    className="rounded-lg bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100"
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

                <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
                    Showing {filteredSuppliers.length} of {totalSuppliers} suppliers
                </div>

            </div>

            {/* Add / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="my-5 w-full max-w-3xl rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-gray-100 p-5">

                            <div>
                                <h2 className="text-xl font-bold text-[#172B3F]">
                                    {editingId ? "Update Supplier" : "Add New Supplier"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Enter supplier information below.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowModal(false)}
                                className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"
                            >
                                <FaTimes />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit} className="p-5">

                            {error && (
                                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                                <FormField
                                    label="Company Name *"
                                    name="companyName"
                                    value={form.companyName}
                                    onChange={handleChange}
                                    placeholder="ABC Electronics"
                                    required
                                />

                                <FormField
                                    label="Contact Person *"
                                    name="contactPerson"
                                    value={form.contactPerson}
                                    onChange={handleChange}
                                    placeholder="Ali Ahmed"
                                    required
                                />

                                <FormField
                                    label="Phone Number *"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="03001234567"
                                    required
                                />

                                <FormField
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="abc@gmail.com"
                                />

                                <FormField
                                    label="City *"
                                    name="city"
                                    value={form.city}
                                    onChange={handleChange}
                                    placeholder="Faisalabad"
                                    required
                                />

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Product Category *
                                    </label>

                                    <select
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B18B4D]"
                                    >
                                        <option value="">Select Category</option>
                                        <option value="Electronics">Electronics</option>
                                        <option value="Clothing">Clothing</option>
                                        <option value="Jewelry">Jewelry</option>
                                        <option value="Accessories">Accessories</option>
                                        <option value="Furniture">Furniture</option>
                                        <option value="Grocery">Grocery</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <FormField
                                    label="Tax ID / Registration Number"
                                    name="taxId"
                                    value={form.taxId}
                                    onChange={handleChange}
                                    placeholder="Optional"
                                />

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Supplier Status
                                    </label>

                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B18B4D]"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Complete Address *
                                    </label>

                                    <textarea
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        required
                                        rows="2"
                                        placeholder="Enter complete address"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B18B4D]"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Additional Notes
                                    </label>

                                    <textarea
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        rows="2"
                                        placeholder="Optional notes about supplier"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B18B4D]"
                                    />
                                </div>

                            </div>

                            <div className="mt-6 flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-[#172B3F] px-6 py-3 font-semibold text-white transition hover:bg-[#243D55] disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Supplier"
                                            : "Save Supplier"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

// Summary Card
function SummaryCard({ title, value, icon, color }) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>

                    <h3 className="mt-2 text-3xl font-bold text-[#172B3F]">
                        {value}
                    </h3>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${color}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

// Form Field
function FormField({
    label,
    name,
    value,
    onChange,
    placeholder,
    type = "text",
    required = false
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#B18B4D]"
            />
        </div>
    );
}
