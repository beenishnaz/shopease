
"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
    FaShoppingBag,
    FaMoneyBillWave,
    FaClock,
    FaCheckCircle,
    FaPlus,
    FaSearch,
    FaEye,
    FaEdit,
    FaTrash,
    FaFilePdf,
    FaPrint,
    FaTimes
} from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const initialForm = {
    name: "",
    phone: "",
    email: "",
    address: "",
    productId: "",
    quantity: 1,
    discount: 0,
    paymentMethod: "Cash",
    paymentStatus: "Unpaid",
    notes: ""
};

export default function SalesPage() {
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fetchOrders = () => {
        axios.get(`${API_URL}/api/orders`)
            .then((res) => {
                if (res.data.success) {
                    setOrders(res.data.orders);
                }
            })
            .catch((err) => {
                console.log("Orders error:", err);
                setError("Orders load nahi ho sakay.");
            });
    };

    const fetchProducts = () => {
        axios.get(`${API_URL}/api/products`)
            .then((res) => {
                if (res.data.success) {
                    setProducts(res.data.products);
                }
            })
            .catch((err) => {
                console.log("Products error:", err);
                setError("Products load nahi ho sakay.");
            });
    };

    useEffect(() => {
        fetchOrders();
        fetchProducts();
    }, []);

    const selectedProduct = products.find(
        (product) => product._id === form.productId
    );

    const availableProducts = products.filter(
        (product) => product.status === "Active"
    );

    const subtotal = selectedProduct
        ? Number(selectedProduct.price) * Number(form.quantity || 0)
        : 0;

    const discount = Number(form.discount || 0);
    const totalAmount = Math.max(0, subtotal - discount);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const matchesSearch =
                order.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
                order.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
                order.customer?.phone?.includes(search);

            const matchesStatus =
                filterStatus === "All" ||
                order.orderStatus === filterStatus;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, filterStatus]);

    const totalSales = orders
        .filter((order) => order.orderStatus !== "Cancelled")
        .reduce((sum, order) => sum + order.totalAmount, 0);

    const pendingOrders = orders.filter(
        (order) => order.orderStatus === "Pending"
    ).length;

    const completedOrders = orders.filter(
        (order) => order.orderStatus === "Delivered"
    ).length;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        setError("");

        if (!selectedProduct) {
            setError("Please select a product.");
            return;
        }

        if (
            Number(form.quantity) < 1 ||
            Number(form.quantity) > selectedProduct.quantity
        ) {
            setError("Available stock se zyada quantity order nahi kar sakte.");
            return;
        }

        if (discount < 0 || discount > subtotal) {
            setError("Discount subtotal se zyada nahi ho sakta.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                customer: {
                    name: form.name,
                    phone: form.phone,
                    email: form.email,
                    address: form.address
                },
                items: [{
                    productId: form.productId,
                    quantity: Number(form.quantity)
                }],
                discount,
                paymentMethod: form.paymentMethod,
                paymentStatus: form.paymentStatus,
                notes: form.notes
            };

            const res = await axios.post(
                `${API_URL}/api/orders`,
                payload
            );

            if (res.data.success) {
                setShowForm(false);
                setForm(initialForm);
                fetchOrders();
                fetchProducts();
                setSelectedOrder(res.data.order);
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Order create nahi ho saka."
            );
        } finally {
            setSaving(false);
        }
    };

    const updateStatus = async (id, orderStatus) => {
        try {
            await axios.patch(
                `${API_URL}/api/orders/${id}/status`,
                { orderStatus }
            );

            fetchOrders();
            fetchProducts();
        } catch (err) {
            alert(err.response?.data?.message || "Status update failed.");
        }
    };

    const deleteOrder = async (id) => {
        if (!window.confirm("Kya aap ye order delete karna chahtay hain?")) {
            return;
        }

        try {
            await axios.delete(`${API_URL}/api/orders/${id}`);
            fetchOrders();
            fetchProducts();

            if (selectedOrder?._id === id) {
                setSelectedOrder(null);
            }
        } catch (err) {
            alert(err.response?.data?.message || "Order delete failed.");
        }
    };

    const updatePayment = async (order) => {
        const newStatus = window.prompt(
            "Payment status likhein: Paid, Unpaid, Partial",
            order.paymentStatus
        );

        if (!newStatus) return;

        const allowed = ["Paid", "Unpaid", "Partial"];

        if (!allowed.includes(newStatus)) {
            alert("Invalid payment status.");
            return;
        }

        try {
            await axios.put(`${API_URL}/api/orders/${order._id}`, {
                paymentStatus: newStatus
            });

            fetchOrders();
        } catch (err) {
            alert(err.response?.data?.message || "Payment update failed.");
        }
    };

    // Print and PDF both use the same A4 invoice design
    const openInvoice = (order, mode = "print") => {
        const escapeHTML = (value) => String(value ?? "").replace(
            /[&<>"']/g,
            (char) => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]
        );

        const invoiceRows = order.items.map((item) => `
            <tr>
                <td>${escapeHTML(item.productName)}</td>
                <td>${escapeHTML(item.sku)}</td>
                <td>${item.quantity}</td>
                <td>Rs. ${Number(item.price).toLocaleString()}</td>
                <td>Rs. ${Number(item.subtotal).toLocaleString()}</td>
            </tr>
        `).join("");

        const invoiceHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Invoice ${escapeHTML(order.orderNumber)}</title>
                <style>
                    * { box-sizing: border-box; }
                    body {
                        font-family: Arial, sans-serif;
                        color: #263445;
                        margin: 0;
                        padding: 30px;
                    }
                    .invoice {
                        max-width: 780px;
                        margin: auto;
                    }
                    .header {
                        display: flex;
                        justify-content: space-between;
                        border-bottom: 3px solid #B18B4D;
                        padding-bottom: 20px;
                    }
                    .brand {
                        color: #172B3F;
                        font-size: 28px;
                        font-weight: bold;
                    }
                    .gold { color: #B18B4D; }
                    .details {
                        display: flex;
                        justify-content: space-between;
                        margin: 28px 0;
                        gap: 20px;
                    }
                    .details p { margin: 7px 0; }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 25px;
                    }
                    th {
                        background: #172B3F;
                        color: white;
                        text-align: left;
                    }
                    th, td {
                        padding: 12px 9px;
                        border: 1px solid #ddd;
                        font-size: 12px;
                    }
                    .totals {
                        width: 300px;
                        margin: 25px 0 0 auto;
                    }
                    .total-row {
                        display: flex;
                        justify-content: space-between;
                        padding: 8px;
                    }
                    .grand {
                        background: #F5F1E9;
                        font-size: 18px;
                        font-weight: bold;
                        border-top: 2px solid #B18B4D;
                    }
                    .footer {
                        text-align: center;
                        border-top: 1px solid #ddd;
                        margin-top: 60px;
                        padding-top: 20px;
                        color: #777;
                    }
                    @page {
                        size: A4;
                        margin: 15mm;
                    }
                    @media print {
                        body { padding: 0; }
                        .invoice { max-width: none; }
                    }
                </style>
            </head>
            <body>
                <div class="invoice">
                    <div class="header">
                        <div>
                            <div class="brand">SHOPEASE</div>
                            <p class="gold">Sales Invoice</p>
                        </div>
                        <div>
                            <h2>INVOICE</h2>
                            <p><b>Invoice:</b> ${escapeHTML(order.orderNumber)}</p>
                            <p><b>Date:</b> ${new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div class="details">
                        <div>
                            <h3>Bill To</h3>
                            <p><b>${escapeHTML(order.customer.name)}</b></p>
                            <p>${escapeHTML(order.customer.phone)}</p>
                            <p>${escapeHTML(order.customer.email)}</p>
                            <p>${escapeHTML(order.customer.address)}</p>
                        </div>
                        <div>
                            <h3>Order Information</h3>
                            <p><b>Status:</b> ${escapeHTML(order.orderStatus)}</p>
                            <p><b>Payment:</b> ${escapeHTML(order.paymentStatus)}</p>
                            <p><b>Method:</b> ${escapeHTML(order.paymentMethod)}</p>
                        </div>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Qty</th>
                                <th>Price</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>${invoiceRows}</tbody>
                    </table>

                    <div class="totals">
                        <div class="total-row">
                            <span>Subtotal</span>
                            <b>Rs. ${Number(order.subtotal).toLocaleString()}</b>
                        </div>
                        <div class="total-row">
                            <span>Discount</span>
                            <b>Rs. ${Number(order.discount).toLocaleString()}</b>
                        </div>
                        <div class="total-row grand">
                            <span>Grand Total</span>
                            <span>Rs. ${Number(order.totalAmount).toLocaleString()}</span>
                        </div>
                    </div>

                    <div class="footer">
                        <h3>Thank You For Shopping With ShopEase!</h3>
                        <p>We appreciate your business.</p>
                    </div>
                </div>

                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                        }, 500);
                    };
                </script>
            </body>
            </html>
        `;

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            alert("Please allow pop-ups to print or save your invoice.");
            return;
        }

        printWindow.document.open();
        printWindow.document.write(invoiceHTML);
        printWindow.document.close();
    };

    const statusStyle = (status) => {
        const styles = {
            Delivered: "bg-green-100 text-green-700",
            Pending: "bg-yellow-100 text-yellow-700",
            Processing: "bg-blue-100 text-blue-700",
            Shipped: "bg-purple-100 text-purple-700",
            Cancelled: "bg-red-100 text-red-700"
        };

        return styles[status] || "bg-gray-100 text-gray-700";
    };

    return (
        <div className="min-h-screen bg-[#F5F1E9] p-4 md:p-8">

            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-[#172B3F]">
                        Sales & Orders
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Manage customer orders, payments and invoices.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setError("");
                        setShowForm(true);
                    }}
                    className="flex items-center justify-center gap-2 bg-[#172B3F] text-white px-5 py-3 rounded-xl hover:bg-[#263F59] transition"
                >
                    <FaPlus /> Add New Order
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                <SummaryCard
                    title="Total Orders"
                    value={orders.length}
                    icon={<FaShoppingBag />}
                />
                <SummaryCard
                    title="Total Sales"
                    value={`Rs. ${totalSales.toLocaleString()}`}
                    icon={<FaMoneyBillWave />}
                />
                <SummaryCard
                    title="Pending Orders"
                    value={pendingOrders}
                    icon={<FaClock />}
                />
                <SummaryCard
                    title="Delivered Orders"
                    value={completedOrders}
                    icon={<FaCheckCircle />}
                />
            </div>

            {/* Error */}
            {error && (
                <div className="mb-5 rounded-xl bg-red-100 text-red-700 p-4">
                    {error}
                </div>
            )}

            {/* Orders Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b flex flex-col lg:flex-row justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-[#172B3F]">
                            All Orders
                        </h2>
                        <p className="text-sm text-gray-500">
                            View and manage your customer orders.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search orders..."
                                className="border rounded-lg pl-9 pr-3 py-2.5 outline-none focus:border-[#B18B4D] w-full"
                            />
                        </div>

                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="border rounded-lg px-3 py-2.5 outline-none focus:border-[#B18B4D]"
                        >
                            <option value="All">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-left">
                        <thead className="bg-[#F8F7F4] text-gray-600 text-sm">
                            <tr>
                                <th className="p-4">Order ID</th>
                                <th className="p-4">Customer</th>
                                <th className="p-4">Date</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Payment</th>
                                <th className="p-4">Order Status</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredOrders.map((order) => (
                                <tr key={order._id} className="border-t hover:bg-gray-50">
                                    <td className="p-4 font-semibold text-[#172B3F]">
                                        {order.orderNumber}
                                    </td>
                                    <td className="p-4">
                                        <p className="font-medium">{order.customer.name}</p>
                                        <p className="text-xs text-gray-500">
                                            {order.customer.phone}
                                        </p>
                                    </td>
                                    <td className="p-4 text-sm text-gray-600">
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 font-semibold">
                                        Rs. {order.totalAmount.toLocaleString()}
                                    </td>
                                    <td className="p-4">
                                        <button
                                            onClick={() => updatePayment(order)}
                                            className="text-sm text-[#9A743A] font-medium hover:underline"
                                        >
                                            {order.paymentStatus}
                                        </button>
                                    </td>
                                    <td className="p-4">
                                        <select
                                            value={order.orderStatus}
                                            disabled={order.orderStatus === "Cancelled"}
                                            onChange={(e) => updateStatus(order._id, e.target.value)}
                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold border-0 ${statusStyle(order.orderStatus)}`}
                                        >
                                            <option>Pending</option>
                                            <option>Processing</option>
                                            <option>Shipped</option>
                                            <option>Delivered</option>
                                            <option>Cancelled</option>
                                        </select>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <button
                                                title="View invoice"
                                                onClick={() => setSelectedOrder(order)}
                                                className="text-blue-600 hover:scale-110"
                                            >
                                                <FaEye />
                                            </button>
                                            <button
                                                title="Save as PDF"
                                                onClick={() => openInvoice(order, "pdf")}
                                                className="text-red-600 hover:scale-110"
                                            >
                                                <FaFilePdf />
                                            </button>
                                            <button
                                                title="Direct print"
                                                onClick={() => openInvoice(order, "print")}
                                                className="text-[#9A743A] hover:scale-110"
                                            >
                                                <FaPrint />
                                            </button>
                                            <button
                                                title="Delete order"
                                                onClick={() => deleteOrder(order._id)}
                                                className="text-red-500 hover:scale-110"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredOrders.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center p-10 text-gray-500">
                                        No orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Order Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3">
                    <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[95vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-5 border-b">
                            <div>
                                <h2 className="text-xl font-bold text-[#172B3F]">
                                    Create New Order
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Enter customer and product details.
                                </p>
                            </div>
                            <button onClick={() => setShowForm(false)}>
                                <FaTimes className="text-gray-500 text-xl" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateOrder} className="p-5 space-y-5">
                            <div>
                                <h3 className="font-semibold text-[#172B3F] mb-3">
                                    Customer Information
                                </h3>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <FormInput
                                        label="Customer Name"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                    />
                                    <FormInput
                                        label="Phone Number"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                    <FormInput
                                        label="Email (Optional)"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                    />
                                    <FormInput
                                        label="Address"
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="border-t pt-5">
                                <h3 className="font-semibold text-[#172B3F] mb-3">
                                    Product Information
                                </h3>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Select Product
                                        </label>
                                        <select
                                            name="productId"
                                            value={form.productId}
                                            onChange={handleChange}
                                            required
                                            className="w-full border rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                                        >
                                            <option value="">Choose product</option>
                                            {availableProducts.map((product) => (
                                                <option key={product._id} value={product._id}>
                                                    {product.name} — Stock: {product.quantity}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <FormInput
                                        label="Quantity"
                                        name="quantity"
                                        type="number"
                                        min="1"
                                        max={selectedProduct?.quantity || 1}
                                        value={form.quantity}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {selectedProduct && (
                                    <div className="mt-4 rounded-xl bg-[#F5F1E9] p-4 grid grid-cols-3 gap-3">
                                        <div>
                                            <p className="text-xs text-gray-500">Unit Price</p>
                                            <p className="font-bold">
                                                Rs. {selectedProduct.price.toLocaleString()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Available Stock</p>
                                            <p className="font-bold">{selectedProduct.quantity}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Subtotal</p>
                                            <p className="font-bold text-[#9A743A]">
                                                Rs. {subtotal.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="border-t pt-5">
                                <h3 className="font-semibold text-[#172B3F] mb-3">
                                    Payment Information
                                </h3>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Discount (Rs.)
                                        </label>
                                        <input
                                            type="number"
                                            name="discount"
                                            min="0"
                                            max={subtotal}
                                            value={form.discount}
                                            onChange={handleChange}
                                            className="w-full border rounded-lg p-3 outline-none focus:border-[#B18B4D]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Payment Method
                                        </label>
                                        <select
                                            name="paymentMethod"
                                            value={form.paymentMethod}
                                            onChange={handleChange}
                                            className="w-full border rounded-lg p-3"
                                        >
                                            <option>Cash</option>
                                            <option>Bank Transfer</option>
                                            <option>Card</option>
                                            <option>COD</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Payment Status
                                        </label>
                                        <select
                                            name="paymentStatus"
                                            value={form.paymentStatus}
                                            onChange={handleChange}
                                            className="w-full border rounded-lg p-3"
                                        >
                                            <option>Unpaid</option>
                                            <option>Paid</option>
                                            <option>Partial</option>
                                        </select>
                                    </div>

                                    <FormInput
                                        label="Order Notes (Optional)"
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="bg-[#172B3F] text-white rounded-xl p-4 flex justify-between items-center">
                                <span className="font-medium">Grand Total</span>
                                <span className="text-2xl font-bold">
                                    Rs. {totalAmount.toLocaleString()}
                                </span>
                            </div>

                            {error && (
                                <p className="text-red-600 text-sm">{error}</p>
                            )}

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="px-5 py-3 border rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-6 py-3 rounded-lg bg-[#172B3F] text-white disabled:opacity-50"
                                >
                                    {saving ? "Saving..." : "Create Order"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Order Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3">
                    <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-center mb-5">
                            <div>
                                <h2 className="text-xl font-bold text-[#172B3F]">
                                    Order Details
                                </h2>
                                <p className="text-sm text-gray-500">
                                    {selectedOrder.orderNumber}
                                </p>
                            </div>
                            <button onClick={() => setSelectedOrder(null)}>
                                <FaTimes className="text-xl text-gray-500" />
                            </button>
                        </div>

                        <div className="space-y-2 text-sm">
                            <p><b>Customer:</b> {selectedOrder.customer.name}</p>
                            <p><b>Phone:</b> {selectedOrder.customer.phone}</p>
                            <p><b>Address:</b> {selectedOrder.customer.address}</p>
                            <p><b>Order Status:</b> {selectedOrder.orderStatus}</p>
                            <p><b>Payment:</b> {selectedOrder.paymentStatus}</p>
                        </div>

                        <div className="border-t border-b my-5 py-4 space-y-3">
                            {selectedOrder.items.map((item, index) => (
                                <div key={index} className="flex justify-between gap-3">
                                    <div>
                                        <p className="font-medium">{item.productName}</p>
                                        <p className="text-xs text-gray-500">
                                            {item.quantity} × Rs. {item.price.toLocaleString()}
                                        </p>
                                    </div>
                                    <p className="font-semibold">
                                        Rs. {item.subtotal.toLocaleString()}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-between text-sm">
                            <span>Subtotal</span>
                            <b>Rs. {selectedOrder.subtotal.toLocaleString()}</b>
                        </div>
                        <div className="flex justify-between text-sm mt-2">
                            <span>Discount</span>
                            <b>Rs. {selectedOrder.discount.toLocaleString()}</b>
                        </div>
                        <div className="flex justify-between mt-4 text-lg font-bold text-[#172B3F]">
                            <span>Grand Total</span>
                            <span>Rs. {selectedOrder.totalAmount.toLocaleString()}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mt-6">
                            <button
                                onClick={() => openInvoice(selectedOrder, "pdf")}
                                className="flex items-center justify-center gap-2 bg-red-50 text-red-700 rounded-lg p-3"
                            >
                                <FaFilePdf /> Save PDF
                            </button>
                            <button
                                onClick={() => openInvoice(selectedOrder, "print")}
                                className="flex items-center justify-center gap-2 bg-[#172B3F] text-white rounded-lg p-3"
                            >
                                <FaPrint /> Print A4
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function SummaryCard({ title, value, icon }) {
    return (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>
                    <h3 className="text-2xl font-bold text-[#172B3F] mt-2">
                        {value}
                    </h3>
                </div>
                <div className="bg-[#F5F1E9] text-[#B18B4D] p-4 rounded-xl text-xl">
                    {icon}
                </div>
            </div>
        </div>
    );
}

function FormInput({
    label,
    name,
    value,
    onChange,
    type = "text",
    required = false,
    min,
    max
}) {
    return (
        <div>
            <label className="block text-sm font-medium mb-2">
                {label}
            </label>
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                min={min}
                max={max}
                className="w-full border rounded-lg p-3 outline-none focus:border-[#B18B4D]"
            />
        </div>
    );
}
