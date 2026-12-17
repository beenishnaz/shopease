
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
    FaWallet,
    FaArrowDown,
    FaArrowUp,
    FaPlus,
    FaSearch,
    FaEdit,
    FaTrash,
    FaTimes,
    FaMoneyBillWave,
    FaExchangeAlt
} from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const initialForm = {
    type: "Income",
    category: "",
    description: "",
    amount: "",
    paymentMethod: "Cash",
    reference: "",
    date: getToday()
};

const formatMoney = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

export default function FinancePage() {
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({
        totalIncome: 0,
        totalExpenses: 0,
        netBalance: 0,
        totalTransactions: 0
    });

    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState("All");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchData = useCallback(async () => {
        try {
            setError("");

            const [transactionResponse, summaryResponse] =
                await Promise.all([
                    axios.get(`${API_URL}/api/finance`),
                    axios.get(`${API_URL}/api/finance/summary`)
                ]);

            setTransactions(
                transactionResponse.data.transactions || []
            );

            setSummary(
                summaryResponse.data.summary || {
                    totalIncome: 0,
                    totalExpenses: 0,
                    netBalance: 0,
                    totalTransactions: 0
                }
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load finance data. Please check backend."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let ignore = false;

        const loadData = async () => {
            try {
                const [transactionResponse, summaryResponse] =
                    await Promise.all([
                        axios.get(`${API_URL}/api/finance`),
                        axios.get(`${API_URL}/api/finance/summary`)
                    ]);

                if (!ignore) {
                    setTransactions(
                        transactionResponse.data.transactions || []
                    );

                    setSummary(
                        summaryResponse.data.summary || {
                            totalIncome: 0,
                            totalExpenses: 0,
                            netBalance: 0,
                            totalTransactions: 0
                        }
                    );
                }
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load finance data."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            ignore = true;
        };
    }, []);

    const filteredTransactions = useMemo(() => {
        return transactions.filter((item) => {
            const matchesType =
                filterType === "All" || item.type === filterType;

            const searchText = search.toLowerCase();

            const matchesSearch =
                item.category?.toLowerCase().includes(searchText) ||
                item.description?.toLowerCase().includes(searchText) ||
                item.reference?.toLowerCase().includes(searchText);

            return matchesType && matchesSearch;
        });
    }, [transactions, filterType, search]);

    const openAddForm = () => {
        setEditingId(null);
        setForm({ ...initialForm, date: getToday() });
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEditForm = (transaction) => {
        setEditingId(transaction._id);

        setForm({
            type: transaction.type,
            category: transaction.category,
            description: transaction.description,
            amount: transaction.amount,
            paymentMethod: transaction.paymentMethod,
            reference: transaction.reference || "",
            date: new Date(transaction.date).toISOString().split("T")[0]
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm({ ...initialForm, date: getToday() });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !form.category.trim() ||
            !form.description.trim() ||
            !form.amount ||
            Number(form.amount) <= 0 ||
            !form.date
        ) {
            setError("Please enter valid information in all required fields.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                ...form,
                amount: Number(form.amount)
            };

            if (editingId) {
                await axios.put(
                    `${API_URL}/api/finance/${editingId}`,
                    payload
                );
                setSuccess("Transaction updated successfully.");
            } else {
                await axios.post(
                    `${API_URL}/api/finance`,
                    payload
                );
                setSuccess("Transaction added successfully.");
            }

            closeForm();
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Transaction could not be saved."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await axios.delete(`${API_URL}/api/finance/${id}`);

            setSuccess("Transaction deleted successfully.");
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete transaction."
            );
        }
    };

    const statCards = [
        {
            title: "Total Income",
            amount: summary.totalIncome,
            icon: <FaArrowDown />,
            color: "bg-green-50 text-green-600",
            amountColor: "text-green-700"
        },
        {
            title: "Total Expenses",
            amount: summary.totalExpenses,
            icon: <FaArrowUp />,
            color: "bg-red-50 text-red-600",
            amountColor: "text-red-600"
        },
        {
            title: "Net Balance",
            amount: summary.netBalance,
            icon: <FaWallet />,
            color: "bg-blue-50 text-blue-600",
            amountColor:
                summary.netBalance >= 0
                    ? "text-blue-800"
                    : "text-red-600"
        }
    ];

    return (
        <div className="min-h-screen bg-[#F5F1E9] p-4 sm:p-6 lg:p-8">

            {/* Page Header */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-sm font-bold uppercase tracking-wider text-[#B18B4D]">
                        Accounts & Finance
                    </p>

                    <h1 className="text-3xl font-bold text-[#172B3F]">
                        Finance Management
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Track your company income, expenses and balance.
                    </p>
                </div>

                <button
                    onClick={openAddForm}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#172B3F] px-6 py-3 font-semibold text-white transition hover:bg-[#263F59]"
                >
                    <FaPlus />
                    Add Transaction
                </button>
            </div>

            {/* Messages */}
            {error && !showForm && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                    {success}
                </div>
            )}

            {/* Summary Cards */}
            <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                {statCards.map((card) => (
                    <div
                        key={card.title}
                        className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    {card.title}
                                </p>

                                <h2 className={`mt-3 text-2xl font-bold ${card.amountColor}`}>
                                    {formatMoney(card.amount)}
                                </h2>
                            </div>

                            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-xl ${card.color}`}>
                                {card.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Transaction Count */}
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#E8E1D5] bg-white p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F1E9] text-[#B18B4D]">
                    <FaExchangeAlt />
                </div>

                <div>
                    <p className="text-sm text-gray-500">
                        Total Transactions
                    </p>
                    <p className="text-xl font-bold text-[#172B3F]">
                        {summary.totalTransactions}
                    </p>
                </div>
            </div>

            {/* Transactions Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="text-xl font-bold text-[#172B3F]">
                            Transaction History
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            View and manage all financial records.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search transactions..."
                                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 outline-none focus:border-[#B18B4D] sm:w-64"
                            />
                        </div>

                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-[#B18B4D]"
                        >
                            <option value="All">All Transactions</option>
                            <option value="Income">Income</option>
                            <option value="Expense">Expenses</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead className="bg-[#F8F7F4] text-sm text-gray-500">
                            <tr>
                                <th className="px-5 py-4">Date</th>
                                <th className="px-5 py-4">Category</th>
                                <th className="px-5 py-4">Description</th>
                                <th className="px-5 py-4">Type</th>
                                <th className="px-5 py-4">Payment</th>
                                <th className="px-5 py-4">Amount</th>
                                <th className="px-5 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center text-gray-500">
                                        Loading transactions...
                                    </td>
                                </tr>
                            ) : filteredTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center">
                                        <FaMoneyBillWave className="mx-auto mb-3 text-3xl text-gray-300" />
                                        <p className="font-semibold text-gray-600">
                                            No transactions found
                                        </p>
                                        <p className="mt-1 text-sm text-gray-400">
                                            Add your first income or expense.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredTransactions.map((item) => (
                                    <tr
                                        key={item._id}
                                        className="transition hover:bg-gray-50"
                                    >
                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                                            {new Date(item.date).toLocaleDateString("en-PK")}
                                        </td>

                                        <td className="px-5 py-4 font-semibold text-[#172B3F]">
                                            {item.category}
                                        </td>

                                        <td className="max-w-[220px] px-5 py-4 text-sm text-gray-600">
                                            <p className="truncate">
                                                {item.description}
                                            </p>
                                            {item.reference && (
                                                <p className="mt-1 text-xs text-gray-400">
                                                    Ref: {item.reference}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    item.type === "Income"
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-red-50 text-red-700"
                                                }`}
                                            >
                                                {item.type}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-gray-600">
                                            {item.paymentMethod}
                                        </td>

                                        <td className={`whitespace-nowrap px-5 py-4 font-bold ${
                                            item.type === "Income"
                                                ? "text-green-700"
                                                : "text-red-600"
                                        }`}>
                                            {item.type === "Income" ? "+" : "-"}
                                            {formatMoney(item.amount)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openEditForm(item)}
                                                    title="Edit"
                                                    className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(item._id)}
                                                    title="Delete"
                                                    className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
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

            {/* Add / Edit Form */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#172B3F]/60 p-4">
                    <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-gray-100 p-5">
                            <div>
                                <h2 className="text-xl font-bold text-[#172B3F]">
                                    {editingId ? "Edit Transaction" : "Add Transaction"}
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Enter your financial transaction details.
                                </p>
                            </div>

                            <button
                                onClick={closeForm}
                                className="rounded-lg bg-gray-100 p-2 text-gray-600 hover:bg-gray-200"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-5">

                            {error && (
                                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Transaction Type *
                                </label>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, type: "Income" })}
                                        className={`rounded-xl border p-3 font-semibold ${
                                            form.type === "Income"
                                                ? "border-green-600 bg-green-50 text-green-700"
                                                : "border-gray-200 text-gray-500"
                                        }`}
                                    >
                                        <FaArrowDown className="mr-2 inline" />
                                        Income
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, type: "Expense" })}
                                        className={`rounded-xl border p-3 font-semibold ${
                                            form.type === "Expense"
                                                ? "border-red-500 bg-red-50 text-red-600"
                                                : "border-gray-200 text-gray-500"
                                        }`}
                                    >
                                        <FaArrowUp className="mr-2 inline" />
                                        Expense
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Category *
                                    </label>
                                    <input
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        placeholder="e.g. Sales, Rent, Salary"
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#B18B4D]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Amount (PKR) *
                                    </label>
                                    <input
                                        name="amount"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={form.amount}
                                        onChange={handleChange}
                                        placeholder="Enter amount"
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#B18B4D]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Description *
                                    </label>
                                    <input
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        placeholder="Write transaction details"
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#B18B4D]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Payment Method
                                    </label>
                                    <select
                                        name="paymentMethod"
                                        value={form.paymentMethod}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#B18B4D]"
                                    >
                                        <option>Cash</option>
                                        <option>Bank Transfer</option>
                                        <option>Card</option>
                                        <option>Online</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Transaction Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        value={form.date}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#B18B4D]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Reference (Optional)
                                    </label>
                                    <input
                                        name="reference"
                                        value={form.reference}
                                        onChange={handleChange}
                                        placeholder="Invoice number or transaction ID"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#B18B4D]"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-[#172B3F] px-7 py-3 font-semibold text-white hover:bg-[#263F59] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Transaction"
                                            : "Save Transaction"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
