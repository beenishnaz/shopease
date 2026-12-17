
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const DEFAULT_SETTINGS = {
    defaultDateRange: "last7days",
    defaultView: "overview",
    showOverview: true,
    showKpiCards: true,
    showSales: true,
    showInventory: true,
    showEmployees: true,
    showFinance: true,
    showSuppliers: true,
    autoRefresh: "off",
    currency: "PKR",
    rowsPerPage: 10,
    tableDensity: "comfortable",
    exportFormat: "pdf",
    pdfOrientation: "landscape"
};

const formatCurrency = (amount = 0, currency = "PKR") => {
    return new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency,
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
};

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const getDateRange = (range) => {
    const today = new Date();
    const start = new Date(today);

    if (range === "last7days") {
        start.setDate(today.getDate() - 6);
    } else if (range === "last30days") {
        start.setDate(today.getDate() - 29);
    } else if (range === "thisMonth") {
        start.setDate(1);
    } else if (range === "thisYear") {
        start.setMonth(0, 1);
    }

    const format = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    return {
        from: format(start),
        to: format(today)
    };
};

function SummaryCard({ title, value, detail, icon }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{title}</p>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F1E9] text-xl">
                    {icon}
                </span>
            </div>

            <h3 className="mt-4 break-words text-2xl font-bold text-[#172B3F]">
                {value}
            </h3>

            <p className="mt-1 text-xs text-slate-500">{detail}</p>
        </div>
    );
}

function SectionTitle({ title, subtitle }) {
    return (
        <div className="mb-4">
            <h2 className="text-lg font-bold text-[#172B3F]">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
    );
}

function EmptyMessage({ children = "No records found." }) {
    return (
        <p className="py-6 text-center text-sm text-slate-400">
            {children}
        </p>
    );
}

function ReportTable({ columns, rows, emptyMessage = "No records found.", density = "comfortable" }) {
    const padding = density === "compact" ? "px-3 py-2" : "p-3";

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        {columns.map((column) => (
                            <th key={column.label} className={padding}>
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {rows.length > 0 ? rows.map((row, index) => (
                        <tr
                            key={row.id || row._id || index}
                            className="border-b border-slate-100"
                        >
                            {columns.map((column) => (
                                <td key={column.label} className={`${padding} ${column.className || "text-slate-600"}`}>
                                    {column.render
                                        ? column.render(row)
                                        : row[column.key] ?? "-"}
                                </td>
                            ))}
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan={columns.length}>
                                <EmptyMessage>{emptyMessage}</EmptyMessage>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default function ReportsPage() {
    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [draftSettings, setDraftSettings] = useState(DEFAULT_SETTINGS);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [settingsSaving, setSettingsSaving] = useState(false);
    const [settingsMessage, setSettingsMessage] = useState("");

    const defaultViewApplied = useRef(false);

    const money = (amount) => {
        return formatCurrency(amount, settings.currency);
    };

    const fetchReports = useCallback(async (startDate = "", endDate = "") => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(`${API_URL}/api/reports`, {
                params: {
                    ...(startDate ? { from: startDate } : {}),
                    ...(endDate ? { to: endDate } : {})
                }
            });

            if (response.data.success) {
                setReports(response.data);
            } else {
                setError(response.data.message || "Unable to load reports.");
            }
        } catch (err) {
            console.error("Reports API Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load reports. Please check the backend server and API URL."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // Load saved settings first, then load reports.
    useEffect(() => {
        let isMounted = true;

        const loadInitialData = async () => {
            let savedSettings = DEFAULT_SETTINGS;

            try {
                const settingsResponse = await axios.get(
                    `${API_URL}/api/report-settings`
                );

                if (
                    settingsResponse.data.success &&
                    settingsResponse.data.settings
                ) {
                    savedSettings = {
                        ...DEFAULT_SETTINGS,
                        ...settingsResponse.data.settings
                    };
                }
            } catch (err) {
                console.error("Settings Load Error:", err);
            }

            if (!isMounted) return;

            setSettings(savedSettings);
            setDraftSettings(savedSettings);

            const dateRange = getDateRange(
                savedSettings.defaultDateRange
            );

            setFrom(dateRange.from);
            setTo(dateRange.to);

            try {
                const response = await axios.get(`${API_URL}/api/reports`, {
                    params: {
                        from: dateRange.from,
                        to: dateRange.to
                    }
                });

                if (!isMounted) return;

                if (response.data.success) {
                    setReports(response.data);
                } else {
                    setError(
                        response.data.message || "Unable to load reports."
                    );
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load reports. Please check the backend server."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadInitialData();

        return () => {
            isMounted = false;
        };
    }, []);

    // Auto refresh reports when enabled in settings.
    useEffect(() => {
        if (settings.autoRefresh === "off") return;

        const interval = Number(settings.autoRefresh) * 60 * 1000;

        const timer = setInterval(() => {
            fetchReports(from, to);
        }, interval);

        return () => clearInterval(timer);
    }, [settings.autoRefresh, from, to, fetchReports]);

    // Navigate to the saved default report section once.
    useEffect(() => {
        if (!reports || defaultViewApplied.current) return;

        const sectionId = {
            overview: "report-overview",
            sales: "report-sales",
            inventory: "report-inventory",
            employees: "report-employees",
            finance: "report-finance",
            suppliers: "report-suppliers"
        }[settings.defaultView];

        if (sectionId) {
            document.getElementById(sectionId)?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }

        defaultViewApplied.current = true;
    }, [reports, settings.defaultView]);

    const updateDraftSetting = (key, value) => {
        setDraftSettings((previous) => ({
            ...previous,
            [key]: value
        }));
    };

    const saveReportSettings = async () => {
        try {
            setSettingsSaving(true);
            setSettingsMessage("");

            const response = await axios.put(
                `${API_URL}/api/report-settings`,
                draftSettings
            );

            if (response.data.success) {
                const saved = {
                    ...DEFAULT_SETTINGS,
                    ...(response.data.settings || draftSettings)
                };

                setSettings(saved);
                setDraftSettings(saved);
                setSettingsOpen(false);

                const dateRange = getDateRange(saved.defaultDateRange);

                setFrom(dateRange.from);
                setTo(dateRange.to);

                defaultViewApplied.current = false;

                await fetchReports(dateRange.from, dateRange.to);
            } else {
                setSettingsMessage(
                    response.data.message || "Unable to save settings."
                );
            }
        } catch (err) {
            console.error("Settings Save Error:", err);

            setSettingsMessage(
                err.response?.data?.message ||
                "Unable to save settings. Please try again."
            );
        } finally {
            setSettingsSaving(false);
        }
    };

    const handleFilter = (e) => {
        e.preventDefault();

        if (from && to && new Date(from) > new Date(to)) {
            setError("The From Date cannot be later than the To Date.");
            return;
        }

        fetchReports(from, to);
    };

    const handleReset = () => {
        setFrom("");
        setTo("");
        fetchReports("", "");
    };

    const handleQuickFilter = (range) => {
        const today = new Date();
        const start = new Date(today);

        if (range === "week") {
            start.setDate(today.getDate() - 6);
        } else if (range === "month") {
            start.setDate(1);
        } else if (range === "year") {
            start.setMonth(0, 1);
        }

        const format = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");
            return `${year}-${month}-${day}`;
        };

        const startDate = format(start);
        const endDate = format(today);

        setFrom(startDate);
        setTo(endDate);
        fetchReports(startDate, endDate);
    };

    const handlePrint = () => {
        window.print();
    };

    // Export report information as CSV.
    const handleExport = () => {
        if (settings.exportFormat === "pdf") {
            handlePrint();
            return;
        }

        if (!reports) return;

        const rows = [
            ["ShopEase ERP Reports"],
            ["From Date", from || "All Dates"],
            ["To Date", to || "All Dates"],
            [],
            ["Business Overview"],
            ["Total Sales", reports.sales?.totalSales || 0],
            ["Total Expenses", reports.finance?.totalExpenses || 0],
            ["Net Balance", reports.finance?.netBalance || 0],
            ["Total Orders", reports.sales?.totalOrders || 0],
            [],
            ["Sales - Top Products"],
            ["Product", "SKU", "Quantity Sold", "Revenue"],
            ...(reports.sales?.topProducts || []).map((item) => [
                item.name,
                item.sku,
                item.quantitySold,
                item.revenue
            ]),
            [],
            ["Sales - Recent Orders"],
            ["Order Number", "Customer", "Amount", "Payment", "Status", "Date"],
            ...(reports.sales?.recentOrders || []).map((item) => [
                item.orderNumber,
                item.customer?.name || "",
                item.totalAmount,
                item.paymentStatus,
                item.orderStatus,
                formatDate(item.createdAt)
            ]),
            [],
            ["Inventory - Low Stock"],
            ["Product", "SKU", "Available", "Low Stock Limit"],
            ...(reports.inventory?.lowStockProducts || []).map((item) => [
                item.name,
                item.sku,
                item.quantity,
                item.lowStockLimit
            ]),
            [],
            ["Employees"],
            ["Name", "Department", "Designation", "Salary", "Status"],
            ...(reports.employees?.employeeList || []).map((item) => [
                item.name,
                item.department,
                item.designation,
                item.salary,
                item.status
            ]),
            [],
            ["Finance Transactions"],
            ["Description", "Category", "Type", "Amount", "Payment Method", "Date"],
            ...(reports.finance?.transactions || []).map((item) => [
                item.description,
                item.category,
                item.type,
                item.amount,
                item.paymentMethod,
                formatDate(item.date)
            ]),
            [],
            ["Supplier Directory"],
            ["Supplier Code", "Company", "Contact Person", "Category", "City", "Status"],
            ...(reports.suppliers?.supplierList || []).map((item) => [
                item.supplierCode,
                item.companyName,
                item.contactPerson,
                item.category,
                item.city,
                item.status
            ])
        ];

        const csv = rows.map((row) =>
            row.map((value) => {
                const safeValue = String(value ?? "").replace(/"/g, '""');
                return `"${safeValue}"`;
            }).join(",")
        ).join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "ShopEase-Reports.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    if (loading && !reports) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#B18B4D]" />
                    <p className="mt-4 text-sm text-slate-500">
                        Loading reports...
                    </p>
                </div>
            </div>
        );
    }

    if (error && !reports) {
        return (
            <div className="m-4 rounded-2xl border border-red-200 bg-red-50 p-6">
                <h2 className="font-bold text-red-700">Reports Load Error</h2>
                <p className="mt-2 text-sm text-red-600">{error}</p>

                <button
                    onClick={() => fetchReports(from, to)}
                    className="mt-4 rounded-lg bg-[#172B3F] px-5 py-2 text-sm font-semibold text-white"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (!reports) return null;

    const sales = reports.sales || {};
    const inventory = reports.inventory || {};
    const employees = reports.employees || {};
    const finance = reports.finance || {};
    const suppliers = reports.suppliers || {};

    const orderStatuses = sales.orderStatusCounts || {};
    const limit = Number(settings.rowsPerPage) || 10;

    const settingsOptions = [
        {
            key: "defaultDateRange",
            label: "Default Date Range",
            options: [
                ["last7days", "Last 7 Days"],
                ["last30days", "Last 30 Days"],
                ["thisMonth", "This Month"],
                ["thisYear", "This Year"]
            ]
        },
        {
            key: "defaultView",
            label: "Default Report View",
            options: [
                ["overview", "Overview"],
                ["sales", "Sales"],
                ["inventory", "Inventory"],
                ["employees", "Employees"],
                ["finance", "Finance"],
                ["suppliers", "Suppliers"]
            ]
        },
        {
            key: "autoRefresh",
            label: "Auto Refresh",
            options: [
                ["off", "Off"],
                ["5", "Every 5 Minutes"],
                ["10", "Every 10 Minutes"],
                ["30", "Every 30 Minutes"]
            ]
        },
        {
            key: "currency",
            label: "Currency",
            options: [
                ["PKR", "PKR - Pakistani Rupee"],
                ["USD", "USD - US Dollar"]
            ]
        },
        {
            key: "rowsPerPage",
            label: "Rows Per Page",
            options: [
                [10, "10 Rows"],
                [25, "25 Rows"],
                [50, "50 Rows"]
            ]
        },
        {
            key: "tableDensity",
            label: "Table Density",
            options: [
                ["comfortable", "Comfortable"],
                ["compact", "Compact"]
            ]
        },
        {
            key: "exportFormat",
            label: "Export Format",
            options: [
                ["pdf", "PDF"],
                ["csv", "CSV"]
            ]
        },
        {
            key: "pdfOrientation",
            label: "PDF Orientation",
            options: [
                ["landscape", "Landscape"],
                ["portrait", "Portrait"]
            ]
        }
    ];

    const sectionOptions = [
        ["showOverview", "Business Overview"],
        ["showKpiCards", "KPI Cards"],
        ["showSales", "Sales Report"],
        ["showInventory", "Inventory Report"],
        ["showEmployees", "Employee Report"],
        ["showFinance", "Finance Report"],
        ["showSuppliers", "Supplier Report"]
    ];

    const tableDensity = settings.tableDensity;

    return (
        <main className={`min-h-screen bg-[#F8F9FB] p-4 sm:p-6 lg:p-8 ${tableDensity === "compact" ? "report-compact" : ""}`}>
            <div className="mx-auto max-w-7xl">

                {/* Page Header */}
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-widest text-[#B18B4D]">
                            ShopEase ERP
                        </p>

                        <h1 className="mt-1 text-3xl font-bold text-[#172B3F]">
                            Reports Management
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Business performance and operational reports.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3 print:hidden">
                        <button
                            onClick={() => {
                                setDraftSettings(settings);
                                setSettingsMessage("");
                                setSettingsOpen(true);
                            }}
                            className="rounded-xl border border-[#B18B4D] bg-white px-5 py-3 text-sm font-semibold text-[#172B3F] shadow-sm hover:bg-[#F5F1E9]"
                        >
                            ⚙ Settings
                        </button>

                        <button
                            onClick={handleExport}
                            className="rounded-xl bg-[#172B3F] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#263F58]"
                        >
                            {settings.exportFormat === "csv"
                                ? "⬇ Export CSV"
                                : "🖨 Print / Save PDF"}
                        </button>
                    </div>
                </div>

                {/* Date Filters */}
                <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print:hidden">
                    <div className="mb-4">
                        <h2 className="font-bold text-[#172B3F]">
                            Filter Reports
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Select a date range to filter reports.
                        </p>
                    </div>

                    <form
                        onSubmit={handleFilter}
                        className="grid grid-cols-1 gap-4 md:grid-cols-4"
                    >
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-600">
                                From Date
                            </label>
                            <input
                                type="date"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#B18B4D]"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-600">
                                To Date
                            </label>
                            <input
                                type="date"
                                value={to}
                                onChange={(e) => setTo(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#B18B4D]"
                            />
                        </div>

                        <div className="flex items-end">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-[#B18B4D] px-4 py-3 text-sm font-bold text-white hover:bg-[#98743E] disabled:opacity-60"
                            >
                                {loading ? "Loading..." : "Apply Filter"}
                            </button>
                        </div>

                        <div className="flex items-end">
                            <button
                                type="button"
                                onClick={handleReset}
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Reset Filter
                            </button>
                        </div>
                    </form>

                    <div className="mt-4 flex flex-wrap gap-2">
                        <button
                            onClick={() => handleQuickFilter("week")}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Last 7 Days
                        </button>

                        <button
                            onClick={() => handleQuickFilter("month")}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                            This Month
                        </button>

                        <button
                            onClick={() => handleQuickFilter("year")}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                            This Year
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Overall Summary */}
                <div id="report-overview" className={`mb-8 scroll-mt-6 ${settings.showOverview ? "" : "hidden"}`}>
                    <SectionTitle
                        title="Business Overview"
                        subtitle="Overall business performance for the selected date range."
                    />

                    {settings.showKpiCards && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <SummaryCard
                                title="Total Sales"
                                value={money(sales.totalSales)}
                                detail={`${sales.validOrders || 0} non-cancelled orders`}
                                icon="💰"
                            />

                            <SummaryCard
                                title="Total Expenses"
                                value={money(finance.totalExpenses)}
                                detail={`${finance.expenseCount || 0} expense transactions`}
                                icon="📉"
                            />

                            <SummaryCard
                                title="Net Finance Balance"
                                value={money(finance.netBalance)}
                                detail="Income minus expenses"
                                icon="💳"
                            />

                            <SummaryCard
                                title="Total Orders"
                                value={sales.totalOrders || 0}
                                detail={`${sales.cancelledOrders || 0} cancelled orders`}
                                icon="🛍️"
                            />
                        </div>
                    )}
                </div>

                {/* Sales Report */}
                <section
                    id="report-sales"
                    className={`mb-8 scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${settings.showSales ? "" : "hidden"}`}
                >
                    <SectionTitle
                        title="1. Sales & Orders Report"
                        subtitle="Orders, revenue, payment status and best-selling products."
                    />

                    {settings.showKpiCards && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <SummaryCard
                                title="Total Sales"
                                value={money(sales.totalSales)}
                                detail="Cancelled orders excluded"
                                icon="💵"
                            />

                            <SummaryCard
                                title="Paid Order Amount"
                                value={money(sales.paidAmount)}
                                detail="Fully paid orders only"
                                icon="✅"
                            />

                            <SummaryCard
                                title="Pending Orders"
                                value={orderStatuses.Pending || 0}
                                detail="Orders awaiting processing"
                                icon="⏳"
                            />
                        </div>
                    )}

                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div>
                            <h3 className="mb-3 font-semibold text-[#172B3F]">
                                Order Status
                            </h3>

                            <div className="space-y-3">
                                {Object.entries(orderStatuses).map(([status, count]) => (
                                    <div key={status}>
                                        <div className="mb-1 flex justify-between text-sm">
                                            <span className="text-slate-600">{status}</span>
                                            <span className="font-semibold text-[#172B3F]">{count}</span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-[#B18B4D]"
                                                style={{
                                                    width: `${sales.totalOrders
                                                        ? (count / sales.totalOrders) * 100
                                                        : 0}%`
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="mb-3 font-semibold text-[#172B3F]">
                                Top Selling Products
                            </h3>

                            <ReportTable
                                density={tableDensity}
                                columns={[
                                    {
                                        label: "Product",
                                        render: (item) => (
                                            <>
                                                <p className="font-semibold text-[#172B3F]">{item.name}</p>
                                                <p className="text-xs text-slate-400">{item.sku}</p>
                                            </>
                                        )
                                    },
                                    { label: "Qty Sold", key: "quantitySold" },
                                    {
                                        label: "Revenue",
                                        render: (item) => money(item.revenue)
                                    }
                                ]}
                                rows={(sales.topProducts || []).slice(0, limit)}
                                emptyMessage="No sales data available."
                            />
                        </div>
                    </div>

                    <div className="mt-6">
                        <h3 className="mb-3 font-semibold text-[#172B3F]">
                            Recent Orders
                        </h3>

                        <ReportTable
                            density={tableDensity}
                            columns={[
                                {
                                    label: "Order No.",
                                    render: (order) => (
                                        <span className="font-semibold text-[#172B3F]">
                                            {order.orderNumber || "-"}
                                        </span>
                                    )
                                },
                                {
                                    label: "Customer",
                                    render: (order) => order.customer?.name || "-"
                                },
                                {
                                    label: "Amount",
                                    render: (order) => money(order.totalAmount)
                                },
                                { label: "Payment", key: "paymentStatus" },
                                { label: "Status", key: "orderStatus" },
                                {
                                    label: "Date",
                                    render: (order) => formatDate(order.createdAt)
                                }
                            ]}
                            rows={(sales.recentOrders || []).slice(0, limit)}
                            emptyMessage="No orders found."
                        />
                    </div>
                </section>

                {/* Inventory Report */}
                <section
                    id="report-inventory"
                    className={`mb-8 scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${settings.showInventory ? "" : "hidden"}`}
                >
                    <SectionTitle
                        title="2. Inventory Report"
                        subtitle="Current stock, low-stock alerts and stock movements."
                    />

                    {settings.showKpiCards && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <SummaryCard
                                title="Total Products"
                                value={inventory.totalProducts || 0}
                                detail="Products in inventory"
                                icon="📦"
                            />

                            <SummaryCard
                                title="Stock Units"
                                value={inventory.totalStockUnits || 0}
                                detail="Total available quantity"
                                icon="🧮"
                            />

                            <SummaryCard
                                title="Low Stock"
                                value={inventory.lowStockCount || 0}
                                detail="At or below stock limit"
                                icon="⚠️"
                            />

                            <SummaryCard
                                title="Inventory Value"
                                value={money(inventory.inventoryValue)}
                                detail="Quantity × product selling price"
                                icon="🏷️"
                            />
                        </div>
                    )}

                    <div className="mt-6">
                        <h3 className="mb-3 font-semibold text-[#172B3F]">
                            Low Stock Products
                        </h3>

                        <ReportTable
                            density={tableDensity}
                            columns={[
                                { label: "Product", key: "name", className: "font-semibold text-[#172B3F]" },
                                { label: "SKU", key: "sku" },
                                { label: "Available", key: "quantity", className: "font-bold text-red-600" },
                                { label: "Low Stock Limit", key: "lowStockLimit" }
                            ]}
                            rows={(inventory.lowStockProducts || []).slice(0, limit)}
                            emptyMessage="No low-stock products. Great!"
                        />
                    </div>

                    <div className="mt-6">
                        <h3 className="mb-3 font-semibold text-[#172B3F]">
                            Recent Stock Movements
                        </h3>

                        <ReportTable
                            density={tableDensity}
                            columns={[
                                {
                                    label: "Product",
                                    render: (item) => item.product?.name || "Product unavailable"
                                },
                                { label: "Supplier", key: "supplierName" },
                                { label: "Quantity", key: "quantity" },
                                {
                                    label: "Purchase Price",
                                    render: (item) => money(item.purchasePrice)
                                },
                                {
                                    label: "Date",
                                    render: (item) => formatDate(item.createdAt)
                                }
                            ]}
                            rows={(inventory.stockMovements || []).slice(0, limit)}
                            emptyMessage="No stock movements found."
                        />
                    </div>
                </section>

                {/* Employee Report */}
                <section
                    id="report-employees"
                    className={`mb-8 scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${settings.showEmployees ? "" : "hidden"}`}
                >
                    <SectionTitle
                        title="3. Employee Report"
                        subtitle="Employee records, departments and monthly salary overview."
                    />

                    {settings.showKpiCards && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <SummaryCard
                                title="Total Employees"
                                value={employees.totalEmployees || 0}
                                detail="Employees in selected joining date range"
                                icon="👥"
                            />

                            <SummaryCard
                                title="Active Employees"
                                value={employees.activeEmployees || 0}
                                detail="Currently active records"
                                icon="✅"
                            />

                            <SummaryCard
                                title="Inactive Employees"
                                value={employees.inactiveEmployees || 0}
                                detail="Inactive records"
                                icon="⏸️"
                            />

                            <SummaryCard
                                title="Monthly Salary"
                                value={money(employees.totalMonthlySalary)}
                                detail="Active employees' salary total"
                                icon="💼"
                            />
                        </div>
                    )}

                    <div className="mt-6">
                        <h3 className="mb-3 font-semibold text-[#172B3F]">
                            Department Breakdown
                        </h3>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {(employees.departments || []).slice(0, limit).map((department) => (
                                <div
                                    key={department.name}
                                    className="flex items-center justify-between rounded-xl bg-[#F8F9FB] p-4"
                                >
                                    <span className="font-medium text-slate-700">
                                        {department.name}
                                    </span>

                                    <span className="rounded-lg bg-white px-3 py-1 font-bold text-[#B18B4D]">
                                        {department.count}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {(!employees.departments || employees.departments.length === 0) && (
                            <EmptyMessage>No employee records found.</EmptyMessage>
                        )}
                    </div>

                    <div className="mt-6">
                        <h3 className="mb-3 font-semibold text-[#172B3F]">
                            Employee List
                        </h3>

                        <ReportTable
                            density={tableDensity}
                            columns={[
                                { label: "Name", key: "name", className: "font-semibold text-[#172B3F]" },
                                { label: "Department", key: "department" },
                                { label: "Designation", key: "designation" },
                                {
                                    label: "Salary",
                                    render: (employee) => money(employee.salary)
                                },
                                {
                                    label: "Status",
                                    render: (employee) => (
                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            employee.status === "Active"
                                                ? "bg-green-50 text-green-700"
                                                : "bg-slate-100 text-slate-600"
                                        }`}>
                                            {employee.status}
                                        </span>
                                    )
                                }
                            ]}
                            rows={(employees.employeeList || []).slice(0, limit)}
                            emptyMessage="No employees found."
                        />
                    </div>
                </section>

                {/* Finance Report */}
                <section
                    id="report-finance"
                    className={`mb-8 scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${settings.showFinance ? "" : "hidden"}`}
                >
                    <SectionTitle
                        title="4. Finance Report"
                        subtitle="Income, expenses and net financial balance."
                    />

                    {settings.showKpiCards && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <SummaryCard
                                title="Total Income"
                                value={money(finance.totalIncome)}
                                detail={`${finance.incomeCount || 0} income entries`}
                                icon="📈"
                            />

                            <SummaryCard
                                title="Total Expenses"
                                value={money(finance.totalExpenses)}
                                detail={`${finance.expenseCount || 0} expense entries`}
                                icon="📉"
                            />

                            <SummaryCard
                                title="Net Balance"
                                value={money(finance.netBalance)}
                                detail="Income minus expenses"
                                icon="💰"
                            />
                        </div>
                    )}

                    <div className="mt-6">
                        <h3 className="mb-3 font-semibold text-[#172B3F]">
                            Recent Finance Transactions
                        </h3>

                        <ReportTable
                            density={tableDensity}
                            columns={[
                                { label: "Description", key: "description", className: "font-medium text-[#172B3F]" },
                                { label: "Category", key: "category" },
                                {
                                    label: "Type",
                                    render: (transaction) => (
                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            transaction.type === "Income"
                                                ? "bg-green-50 text-green-700"
                                                : "bg-red-50 text-red-700"
                                        }`}>
                                            {transaction.type}
                                        </span>
                                    )
                                },
                                {
                                    label: "Amount",
                                    render: (transaction) => money(transaction.amount)
                                },
                                { label: "Payment", key: "paymentMethod" },
                                {
                                    label: "Date",
                                    render: (transaction) => formatDate(transaction.date)
                                }
                            ]}
                            rows={(finance.transactions || []).slice(0, limit)}
                            emptyMessage="No finance transactions found."
                        />
                    </div>
                </section>

                {/* Supplier Report */}
                <section
                    id="report-suppliers"
                    className={`mb-8 scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${settings.showSuppliers ? "" : "hidden"}`}
                >
                    <SectionTitle
                        title="5. Suppliers Report"
                        subtitle="Supplier records and supplier purchases based on stock movements."
                    />

                    {settings.showKpiCards && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <SummaryCard
                                title="Total Suppliers"
                                value={suppliers.totalSuppliers || 0}
                                detail="Suppliers in selected date range"
                                icon="🏢"
                            />

                            <SummaryCard
                                title="Active Suppliers"
                                value={suppliers.activeSuppliers || 0}
                                detail="Active supplier records"
                                icon="✅"
                            />

                            <SummaryCard
                                title="Inactive Suppliers"
                                value={suppliers.inactiveSuppliers || 0}
                                detail="Inactive supplier records"
                                icon="⏸️"
                            />
                        </div>
                    )}

                    <div className="mt-6">
                        <h3 className="mb-3 font-semibold text-[#172B3F]">
                            Supplier Stock Summary
                        </h3>

                        <ReportTable
                            density={tableDensity}
                            columns={[
                                { label: "Supplier", key: "supplierName", className: "font-semibold text-[#172B3F]" },
                                { label: "Stock Entries", key: "stockEntries" },
                                { label: "Total Quantity", key: "totalQuantity" },
                                {
                                    label: "Purchase Value",
                                    render: (item) => money(item.totalPurchaseValue)
                                }
                            ]}
                            rows={(suppliers.supplierStockSummary || []).slice(0, limit)}
                            emptyMessage="No supplier stock movements found for this date range."
                        />
                    </div>

                    <div className="mt-6">
                        <h3 className="mb-3 font-semibold text-[#172B3F]">
                            Supplier Directory
                        </h3>

                        <ReportTable
                            density={tableDensity}
                            columns={[
                                { label: "Supplier Code", key: "supplierCode" },
                                { label: "Company", key: "companyName", className: "font-semibold text-[#172B3F]" },
                                { label: "Contact Person", key: "contactPerson" },
                                { label: "Category", key: "category" },
                                { label: "City", key: "city" },
                                {
                                    label: "Status",
                                    render: (supplier) => (
                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            supplier.status === "Active"
                                                ? "bg-green-50 text-green-700"
                                                : "bg-slate-100 text-slate-600"
                                        }`}>
                                            {supplier.status}
                                        </span>
                                    )
                                }
                            ]}
                            rows={(suppliers.supplierList || []).slice(0, limit)}
                            emptyMessage="No suppliers found."
                        />
                    </div>
                </section>

                <p className="pb-5 text-center text-xs text-slate-400">
                    ShopEase ERP Reports • Generated from database records
                </p>
            </div>

            {/* Settings Modal */}
            {settingsOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 print:hidden">
                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-[#172B3F]">
                                    Report Settings
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Customize your report preferences.
                                </p>
                            </div>

                            <button
                                onClick={() => setSettingsOpen(false)}
                                className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-7 p-6">

                            <section>
                                <h3 className="mb-4 font-bold text-[#172B3F]">
                                    General & Display Settings
                                </h3>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    {settingsOptions.map((item) => (
                                        <div key={item.key}>
                                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                                {item.label}
                                            </label>

                                            <select
                                                value={draftSettings[item.key]}
                                                onChange={(e) => {
                                                    const value =
                                                        item.key === "rowsPerPage"
                                                            ? Number(e.target.value)
                                                            : e.target.value;

                                                    updateDraftSetting(item.key, value);
                                                }}
                                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#B18B4D]"
                                            >
                                                {item.options.map(([value, label]) => (
                                                    <option key={value} value={value}>
                                                        {label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <div className="border-t" />

                            <section>
                                <h3 className="mb-4 font-bold text-[#172B3F]">
                                    Visible Report Sections
                                </h3>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {sectionOptions.map(([key, label]) => (
                                        <label
                                            key={key}
                                            className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 hover:bg-[#F8F9FB]"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={draftSettings[key]}
                                                onChange={(e) =>
                                                    updateDraftSetting(key, e.target.checked)
                                                }
                                                className="h-4 w-4 accent-[#B18B4D]"
                                            />

                                            <span className="text-sm font-medium text-slate-700">
                                                {label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </section>

                            {settingsMessage && (
                                <p className="text-sm text-red-600">
                                    {settingsMessage}
                                </p>
                            )}
                        </div>

                        <div className="sticky bottom-0 flex justify-end gap-3 border-t bg-white px-6 py-4">
                            <button
                                onClick={() => {
                                    setDraftSettings(settings);
                                    setSettingsMessage("");
                                    setSettingsOpen(false);
                                }}
                                className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={saveReportSettings}
                                disabled={settingsSaving}
                                className="rounded-xl bg-[#172B3F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#263F58] disabled:opacity-50"
                            >
                                {settingsSaving ? "Saving..." : "Save Settings"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx global>{`
                .report-compact td,
                .report-compact th {
                    padding: 6px !important;
                }

                @media print {
                    body {
                        background: white !important;
                    }

                    aside,
                    nav,
                    header,
                    button,
                    form,
                    .print\\:hidden {
                        display: none !important;
                    }

                    main {
                        padding: 0 !important;
                        background: white !important;
                    }

                    section,
                    .rounded-2xl {
                        break-inside: avoid;
                        box-shadow: none !important;
                    }

                    table {
                        font-size: 10px !important;
                    }

                    @page {
                        size: A4 ${settings.pdfOrientation};
                        margin: 10mm;
                    }
                }
            `}</style>
        </main>
    );
}
