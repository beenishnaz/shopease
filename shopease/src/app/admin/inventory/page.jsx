
"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const emptyProductForm = {
    name: "",
    category: "",
    description: "",
    price: "",
    quantity: "",
    lowStockLimit: 5,
    status: "Active"
};

const emptyStockForm = {
    quantity: "",
    supplierName: "",
    purchasePrice: "",
    reference: "",
    notes: ""
};

export default function InventoryPage() {
    const [products, setProducts] = useState([]);
    const [showProductForm, setShowProductForm] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [stockForm, setStockForm] = useState(emptyStockForm);
    const [productForm, setProductForm] = useState(emptyProductForm);
    const [historyProduct, setHistoryProduct] = useState(null);
    const [history, setHistory] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    // Fetch products
    const fetchProducts = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/products`);

            if (response.data.success) {
                setProducts(response.data.products);
            }
        } catch (error) {
            console.log("Products error:", error);
        }
    };
    useEffect(() => {
    let ignore = false;

    axios.get(`${API_URL}/api/products`)
        .then((response) => {
            if (!ignore && response.data.success) {
                setProducts(response.data.products);
            }
        })
        .catch((error) => {
            console.log("Products error:", error);
        });

    return () => {
        ignore = true;
    };
}, []);

   

    // Add new product
    const handleProductChange = (e) => {
        setProductForm({
            ...productForm,
            [e.target.name]: e.target.value
        });
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axios.post(
                `${API_URL}/api/products`,
                {
                    ...productForm,
                    price: Number(productForm.price),
                    quantity: Number(productForm.quantity),
                    lowStockLimit: Number(productForm.lowStockLimit)
                }
            );

            if (response.data.success) {
                alert(`Product added! SKU: ${response.data.product.sku}`);
                setProductForm(emptyProductForm);
                setShowProductForm(false);
                fetchProducts();
            }
        } catch (error) {
            alert(error.response?.data?.message || "Product could not be added");
        } finally {
            setLoading(false);
        }
    };

    // Open Stock In form
    const openStockForm = (product) => {
        setSelectedProduct(product);
        setStockForm(emptyStockForm);
    };

    // Handle Stock In inputs
    const handleStockChange = (e) => {
        setStockForm({
            ...stockForm,
            [e.target.name]: e.target.value
        });
    };

    // Submit Stock In
    const handleStockIn = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axios.post(
                `${API_URL}/api/products/${selectedProduct._id}/stock-in`,
                {
                    ...stockForm,
                    quantity: Number(stockForm.quantity),
                    purchasePrice: Number(stockForm.purchasePrice)
                }
            );

            if (response.data.success) {
                alert(
                    `Stock received successfully! New stock: ${response.data.product.quantity}`
                );

                setSelectedProduct(null);
                setStockForm(emptyStockForm);
                fetchProducts();
            }
        } catch (error) {
            alert(error.response?.data?.message || "Stock In failed");
        } finally {
            setLoading(false);
        }
    };

    // Delete product
    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this product?")) return;

        try {
            const response = await axios.delete(
                `${API_URL}/api/products/${id}`
            );

            if (response.data.success) {
                alert("Product deleted successfully");
                fetchProducts();
            }
        } catch (error) {
            alert(error.response?.data?.message || "Delete failed");
        }
    };

    // Fetch stock history
    const openHistory = async (product) => {
        try {
            const response = await axios.get(
                `${API_URL}/api/products/${product._id}/stock-history`
            );

            setHistory(response.data.history);
            setHistoryProduct(product);
        } catch (error) {
            alert(error.response?.data?.message || "Could not load stock history");
        }
    };

    // Search products
    const filteredProducts = products.filter((product) =>
        `${product.name} ${product.sku} ${product.category}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const totalUnits = products.reduce(
        (total, product) => total + Number(product.quantity || 0),
        0
    );

    const lowStockCount = products.filter(
        (product) => product.quantity <= product.lowStockLimit
    ).length;

    const inputClass =
        "w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-[#B18B4D] focus:ring-2 focus:ring-[#B18B4D]/20";

    return (
        <div className="min-h-screen bg-[#F5F1E9] p-5 md:p-8">

            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-8">
                <div>
                    <p className="text-sm text-[#B18B4D] font-semibold mb-2">
                        INVENTORY / STOCK CONTROL
                    </p>

                    <h1 className="text-3xl font-bold text-[#172B3F]">
                        Inventory Management
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Manage products, stock levels and incoming inventory.
                    </p>
                </div>

                <button
                    onClick={() => setShowProductForm(!showProductForm)}
                    className="bg-[#172B3F] hover:bg-[#263F58] text-white px-6 py-3 rounded-lg font-medium"
                >
                    {showProductForm ? "Close Form" : "+ Add New Product"}
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Total Products</p>
                    <h2 className="text-3xl font-bold text-[#172B3F] mt-3">
                        {products.length}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">
                        Registered products
                    </p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Total Stock Units</p>
                    <h2 className="text-3xl font-bold text-[#172B3F] mt-3">
                        {totalUnits}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">
                        Available units across products
                    </p>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-500">Low Stock Products</p>
                    <h2 className="text-3xl font-bold text-red-600 mt-3">
                        {lowStockCount}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">
                        Products needing attention
                    </p>
                </div>

            </div>

            {/* Add Product Form */}
            {showProductForm && (
                <form
                    onSubmit={handleAddProduct}
                    className="bg-white rounded-xl shadow-sm p-6 mb-8"
                >
                    <h2 className="text-xl font-bold text-[#172B3F] mb-6">
                        Register New Product
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <input
                            name="name"
                            placeholder="Product Name"
                            value={productForm.name}
                            onChange={handleProductChange}
                            required
                            className={inputClass}
                        />

                        <input
                            name="category"
                            placeholder="Category"
                            value={productForm.category}
                            onChange={handleProductChange}
                            required
                            className={inputClass}
                        />

                        <input
                            name="price"
                            type="number"
                            min="0"
                            placeholder="Selling Price (Rs.)"
                            value={productForm.price}
                            onChange={handleProductChange}
                            required
                            className={inputClass}
                        />

                        <input
                            name="quantity"
                            type="number"
                            min="0"
                            placeholder="Opening Stock Quantity"
                            value={productForm.quantity}
                            onChange={handleProductChange}
                            required
                            className={inputClass}
                        />

                        <input
                            name="lowStockLimit"
                            type="number"
                            min="0"
                            placeholder="Low Stock Limit"
                            value={productForm.lowStockLimit}
                            onChange={handleProductChange}
                            required
                            className={inputClass}
                        />

                        <select
                            name="status"
                            value={productForm.status}
                            onChange={handleProductChange}
                            className={inputClass}
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>

                        <textarea
                            name="description"
                            placeholder="Product Description"
                            value={productForm.description}
                            onChange={handleProductChange}
                            className={`${inputClass} md:col-span-2`}
                            rows="3"
                        />

                    </div>

                    <p className="text-xs text-gray-500 mt-4">
                        SKU will be generated automatically by the system.
                    </p>

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-5 bg-[#B18B4D] hover:bg-[#96733F] text-white px-8 py-3 rounded-lg font-semibold disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Save Product"}
                    </button>
                </form>
            )}

            {/* Product List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                <div className="p-5 md:p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-[#172B3F]">
                            Product Inventory
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            View and manage your registered products.
                        </p>
                    </div>

                    <input
                        type="text"
                        placeholder="Search product, SKU or category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-[#B18B4D] w-full md:w-80"
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left">

                        <thead className="bg-[#172B3F] text-white">
                            <tr>
                                <th className="px-5 py-4 text-sm">Product</th>
                                <th className="px-5 py-4 text-sm">SKU</th>
                                <th className="px-5 py-4 text-sm">Category</th>
                                <th className="px-5 py-4 text-sm">Price</th>
                                <th className="px-5 py-4 text-sm">Stock</th>
                                <th className="px-5 py-4 text-sm">Status</th>
                                <th className="px-5 py-4 text-sm">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredProducts.map((product) => (
                                <tr
                                    key={product._id}
                                    className="border-b border-gray-100 hover:bg-[#FAF9F6]"
                                >
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-[#172B3F]">
                                            {product.name}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {product.description || "No description"}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4 text-sm text-gray-600">
                                        {product.sku}
                                    </td>

                                    <td className="px-5 py-4 text-sm text-gray-600">
                                        {product.category}
                                    </td>

                                    <td className="px-5 py-4 text-sm font-medium">
                                        Rs. {product.price}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className={
                                            product.quantity <= product.lowStockLimit
                                                ? "bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-semibold"
                                                : "bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-semibold"
                                        }>
                                            {product.quantity} units
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className={
                                            product.status === "Active"
                                                ? "text-green-700 bg-green-50 px-3 py-1 rounded-full text-xs"
                                                : "text-gray-600 bg-gray-100 px-3 py-1 rounded-full text-xs"
                                        }>
                                            {product.status}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => openStockForm(product)}
                                                className="text-[#172B3F] font-semibold text-sm hover:text-[#B18B4D]"
                                            >
                                                + Stock In
                                            </button>

                                            <button
                                                onClick={() => openHistory(product)}
                                                className="text-blue-600 text-sm hover:underline"
                                            >
                                                History
                                            </button>

                                            <button
                                                onClick={() => handleDelete(product._id)}
                                                className="text-red-500 text-sm hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center py-12 text-gray-500">
                                        No products found.
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </div>

            {/* Stock In Modal */}
            {selectedProduct && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <form
                        onSubmit={handleStockIn}
                        className="bg-white rounded-2xl w-full max-w-xl p-6 md:p-8 shadow-xl max-h-[90vh] overflow-y-auto"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <p className="text-xs text-[#B18B4D] font-semibold">
                                    INVENTORY RECEIVING
                                </p>
                                <h2 className="text-2xl font-bold text-[#172B3F] mt-1">
                                    Receive New Stock
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {selectedProduct.name} · {selectedProduct.sku}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedProduct(null)}
                                className="text-gray-400 text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="bg-[#F5F1E9] rounded-lg p-4 mb-5 flex justify-between">
                            <div>
                                <p className="text-xs text-gray-500">Current Stock</p>
                                <p className="text-xl font-bold text-[#172B3F]">
                                    {selectedProduct.quantity} units
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">After Receiving</p>
                                <p className="text-xl font-bold text-green-700">
                                    {selectedProduct.quantity + (Number(stockForm.quantity) || 0)} units
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Supplier Name *
                                </label>
                                <input
                                    name="supplierName"
                                    value={stockForm.supplierName}
                                    onChange={handleStockChange}
                                    placeholder="Enter supplier or company name"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Received Quantity *
                                    </label>
                                    <input
                                        name="quantity"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={stockForm.quantity}
                                        onChange={handleStockChange}
                                        placeholder="e.g. 15"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Purchase Price / Unit *
                                    </label>
                                    <input
                                        name="purchasePrice"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={stockForm.purchasePrice}
                                        onChange={handleStockChange}
                                        placeholder="e.g. 1000"
                                        required
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Invoice / Reference Number
                                </label>
                                <input
                                    name="reference"
                                    value={stockForm.reference}
                                    onChange={handleStockChange}
                                    placeholder="e.g. INV-1001"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Notes
                                </label>
                                <textarea
                                    name="notes"
                                    value={stockForm.notes}
                                    onChange={handleStockChange}
                                    placeholder="Any additional receiving details..."
                                    rows="3"
                                    className={inputClass}
                                />
                            </div>

                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 mt-7">
                            <button
                                type="button"
                                onClick={() => setSelectedProduct(null)}
                                className="flex-1 border border-gray-300 text-gray-700 rounded-lg py-3"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-[#172B3F] text-white rounded-lg py-3 font-semibold disabled:opacity-50"
                            >
                                {loading ? "Processing..." : "Confirm Stock In"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Stock History Modal */}
            {historyProduct && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-3xl p-6 shadow-xl max-h-[85vh] overflow-y-auto">

                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-[#172B3F]">
                                    Stock History
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {historyProduct.name} · {historyProduct.sku}
                                </p>
                            </div>

                            <button
                                onClick={() => setHistoryProduct(null)}
                                className="text-gray-400 text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px] text-left">
                                <thead className="bg-[#172B3F] text-white">
                                    <tr>
                                        <th className="p-3 text-sm">Date</th>
                                        <th className="p-3 text-sm">Supplier</th>
                                        <th className="p-3 text-sm">Received</th>
                                        <th className="p-3 text-sm">Previous</th>
                                        <th className="p-3 text-sm">New Stock</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {history.map((item) => (
                                        <tr key={item._id} className="border-b">
                                            <td className="p-3 text-sm">
                                                {new Date(item.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="p-3 text-sm">
                                                {item.supplierName}
                                            </td>
                                            <td className="p-3 text-sm text-green-700 font-semibold">
                                                +{item.quantity}
                                            </td>
                                            <td className="p-3 text-sm">
                                                {item.previousQuantity}
                                            </td>
                                            <td className="p-3 text-sm font-semibold">
                                                {item.newQuantity}
                                            </td>
                                        </tr>
                                    ))}

                                    {history.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="p-8 text-center text-gray-500">
                                                No stock receiving history available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}
